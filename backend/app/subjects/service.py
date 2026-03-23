from bson import ObjectId
from datetime import datetime, timezone
from typing import List, Optional
from .schemas import SubjectCreate
from app.db.client import db_client
from app.utils.syllabus_parser import parse_syllabus_text   # you will create this

class SubjectService:

    @staticmethod
    async def create_subject(subject_data: SubjectCreate) -> dict:
        existing = await db_client.db.subjects.find_one({
            "subject_name": {
                "$regex": f"^{subject_data.subject_name}$",
                "$options": "i"
            }
        })
        if existing:
            raise ValueError("Subject already exists")

        subject_dict = subject_data.model_dump()
        
        # Remove course_code if it is None to support sparse index
        if subject_dict.get("course_code") is None:
            subject_dict.pop("course_code", None)

        for unit in subject_dict.get("units", []):
            unit["_id"] = ObjectId()
            for topic in unit.get("topics", []):
                topic["_id"] = ObjectId()

        subject_dict["created_at"] = datetime.now(timezone.utc)

        result = await db_client.db.subjects.insert_one(subject_dict)
        return await db_client.db.subjects.find_one(
            {"_id": result.inserted_id}
        )

    @staticmethod
    async def get_all_subjects(limit: int = 50, skip: int = 0) -> List[dict]:
        return await (
            db_client.db.subjects
            .find({"is_deleted": {"$ne": True}})
            .skip(skip)
            .limit(limit)
            .to_list(length=limit)
        )

    @staticmethod
    async def get_subject_by_id(subject_id: str) -> dict:
        if not ObjectId.is_valid(subject_id):
            raise ValueError("Invalid Subject ID")

        subject = await db_client.db.subjects.find_one(
            {"_id": ObjectId(subject_id),
              "is_deleted": { "$ne": True }}
        )
        if not subject:
            raise LookupError("Subject not found")

        return subject

    @staticmethod
    async def delete_subject(subject_id: str) -> None:
        if not ObjectId.is_valid(subject_id):
            raise ValueError("Invalid Subject ID")
        
        subj_oid = ObjectId(subject_id)

        # Using a transaction for atomic cascade deletion if supported
        try:
            async with await db_client.client.start_session() as session:
                async with session.start_transaction():
                    
                    #soft delete subject
                    result = await db_client.db.subjects.update_one(
                        {"_id": subj_oid},
                        {"$set": {
                                "is_deleted": True,
                                "deleted_at": datetime.now(timezone.utc)
                            }
                        },
                        session=session
                    )
                   
# if result.deleted_count == 0:
                    if result.matched_count == 0:
                        # Abort transaction implicitly by raising exception
                        raise LookupError("Subject not found")
                    
                    # hard Delete all related questions
                    await db_client.db.questions.delete_many(
                        {"subject_id": subj_oid},
                        session=session
                    )
                        
        except Exception as e:
            # Fallback for standalone MongoDB (no transactions)
            if "Transaction numbers are only allowed on a replica set" in str(e):
                # Manual Cascade
                await db_client.db.questions.delete_many({"subject_id": subj_oid})
                result = await db_client.db.subjects.update_one(
                    {"_id": subj_oid},
                    {"$set": {"is_deleted": True, "deleted_at": datetime.now(timezone.utc)}})
                if result.matched_count == 0:
                    raise LookupError("Subject not found")
            else:
                raise e

    @staticmethod
    async def get_syllabus_context(subject_id: str) -> dict:
        subject = await SubjectService.get_subject_by_id(subject_id)

        return {
            "subject_name": subject["subject_name"],
            "units": [
                {
                    "unit_number": unit["unit_number"],
                    "unit_title": unit["unit_title"],
                    "topics": [
                        {"id": str(t.get("_id") or t.get("topic_id")), "name": t["name"]}
                        for t in unit.get("topics", [])
                    ]
                }
                for unit in subject.get("units", [])
            ]
        }

    @staticmethod
    async def add_unit(subject_id: str, payload) -> dict:
        if not ObjectId.is_valid(subject_id):
            raise ValueError("Invalid Subject ID")

        unit_doc = {
            "_id": ObjectId(),
            "unit_number": payload.unit_number,
            "unit_title": payload.unit_title,
            "topics": []
        }

        result = await db_client.db.subjects.update_one(
            {"_id": ObjectId(subject_id),
             "is_deleted": {"$ne": True}},
            {"$push": {"units": unit_doc}}
        )

        if result.matched_count == 0:
            raise LookupError("Subject not found")

        unit_doc["_id"] = str(unit_doc["_id"])
        return unit_doc

    @staticmethod
    async def add_topic(subject_id: str, unit_id: str, payload) -> dict:
        if not ObjectId.is_valid(subject_id) or not ObjectId.is_valid(unit_id):
            raise ValueError("Invalid ID")

        topic_doc = {
            "_id": ObjectId(),
            "name": payload.name
        }

        result = await db_client.db.subjects.update_one(
            {
                "_id": ObjectId(subject_id),
                "is_deleted": {"$ne": True},
                "units._id": ObjectId(unit_id)
            },
            {
                "$push": {
                    "units.$.topics": topic_doc
                }
            }
        )

        if result.matched_count == 0:
            raise LookupError("Unit not found")

        topic_doc["_id"] = str(topic_doc["_id"])
        return topic_doc

    @staticmethod
    async def delete_unit(subject_id: str, unit_id: str) -> None:
        if not ObjectId.is_valid(subject_id) or not ObjectId.is_valid(unit_id):
            raise ValueError("Invalid Unit ID")

        subj_oid = ObjectId(subject_id)
        unit_oid = ObjectId(unit_id)

        try:
            async with await db_client.client.start_session() as session:
                async with session.start_transaction():

                    # find unit_number first (needed for question cascade)
                    subject = await db_client.db.subjects.find_one({
                        "_id": subj_oid,
                        "is_deleted": {"$ne": True}},
                        {"units": 1,},
                        session=session
                    )

                    if not subject:
                        raise LookupError("Subject not found")

                    unit_number = None
                    for u in subject["units"]:
                        if u["_id"] == unit_oid:
                            unit_number = u["unit_number"]
                            break

                    if unit_number is None:
                        raise LookupError("Unit not found")

                    # cascade delete questions
                    await db_client.db.questions.delete_many({
                        "subject_id": subj_oid,
                        "unit_id": unit_oid,
                        "is_deleted": {"$ne": True}},
                        session=session
                    )

                    result = await db_client.db.subjects.update_one(
                        {"is_deleted": {"$ne": True},
                        "_id": subj_oid},
                        {"$pull": {"units": {"_id": unit_oid}}},
                        session=session
                    )

                    if result.matched_count == 0:
                        raise LookupError("Subject or Unit not found")

        except Exception as e:
            if "Transaction numbers are only allowed on a replica set" in str(e):
                await db_client.db.questions.delete_many({
                        "subject_id": subj_oid,
                        "unit_id": unit_oid,
                        "is_deleted": {"$ne": True}},
                    )
                result = await db_client.db.subjects.update_one(
                    {
                    "is_deleted": {"$ne": True},
                    "_id": subj_oid
                    },
                    {"$pull": {"units": {"_id": unit_oid}}},
                )
                if result.matched_count == 0:
                    raise LookupError("Subject or Unit not found")
            else:    
                raise RuntimeError("Delete Unit failed") from e

    @staticmethod
    async def delete_topic(subject_id: str, unit_id: str, topic_id: str) -> None:
        if not all(map(ObjectId.is_valid, [subject_id, unit_id, topic_id])):
            raise ValueError("Invalid ID")

        subj_oid = ObjectId(subject_id)
        unit_oid = ObjectId(unit_id)
        topic_oid = ObjectId(topic_id)
        try:
            async with await db_client.client.start_session() as session:
                async with session.start_transaction():

                    # cascade delete questions
                    await db_client.db.questions.delete_many({
                        "subject_id": subj_oid,
                        "topic_id": str(topic_oid),
                        "is_deleted": {"$ne": True}},
                        session=session
                    )
                    await db_client.db.subjects.update_one(
                        {"is_deleted": {"$ne": True},
                            "_id": subj_oid,
                            "units._id": unit_oid
                        },
                        {
                            "$pull": {
                                "units.$.topics": {"_id": topic_oid}
                            }
                        },
                        session=session
                    )
        except Exception as e:
            if "Transaction numbers are only allowed on a replica set" in str(e):
                await db_client.db.subjects.update_one(
                        {"is_deleted": {"$ne": True},
                            "_id": subj_oid,
                            "units._id": unit_oid
                        },
                        {
                            "$pull": {
                                "units.$.topics": {"_id": topic_oid}
                            }
                        }
                    )
                await db_client.db.questions.delete_many({
                        "subject_id": subj_oid,
                        "topic_id": str(topic_oid),
                        "is_deleted": {"$ne": True}},
                    )
            else:
                raise RuntimeError("Delete topic failed") from e

    # ---------- UPDATE UNIT ----------
    @staticmethod
    async def update_unit(subject_id: str, unit_id: str, payload) -> dict:
        if not ObjectId.is_valid(subject_id) or not ObjectId.is_valid(unit_id):
            raise ValueError("Invalid ID")

        update_fields = {}
        if payload.unit_title is not None:
            update_fields["units.$.unit_title"] = payload.unit_title
        if payload.unit_number is not None:
            update_fields["units.$.unit_number"] = payload.unit_number

        if not update_fields:
            raise ValueError("No fields to update")

        result = await db_client.db.subjects.update_one(
            {
                "_id": ObjectId(subject_id),
                "is_deleted": {"$ne": True},
                "units._id": ObjectId(unit_id)
            },
            {"$set": update_fields}
        )

        if result.matched_count == 0:
            raise LookupError("Unit not found")

        return {"ok": True}

    # ---------- UPDATE TOPIC ----------
    @staticmethod
    async def update_topic(subject_id: str, unit_id: str, topic_id: str, payload) -> dict:
        if not all(map(ObjectId.is_valid, [subject_id, unit_id, topic_id])):
            raise ValueError("Invalid ID")

        result = await db_client.db.subjects.update_one(
            {
                "_id": ObjectId(subject_id),
                "is_deleted": {"$ne": True},
                "units._id": ObjectId(unit_id),
                "units.topics._id": ObjectId(topic_id)
            },
            {
                "$set": {
                    "units.$[u].topics.$[t].name": payload.name
                }
            },
            array_filters=[
                {"u._id": ObjectId(unit_id)},
                {"t._id": ObjectId(topic_id)}
            ]
        )

        if result.matched_count == 0:
            raise LookupError("Topic not found")

        return {"ok": True}

    # ---------- REORDER UNITS ----------
    @staticmethod
    async def reorder_units(subject_id: str, ordered_unit_ids: list[str]) -> dict:
        if not ObjectId.is_valid(subject_id):
            raise ValueError("Invalid Subject ID")

        subj = await SubjectService.get_subject_by_id(subject_id)

        unit_map = {str(u["_id"]): u for u in subj["units"]}

        new_units = []
        for idx, uid in enumerate(ordered_unit_ids, start=1):
            if uid not in unit_map:
                raise ValueError("Invalid unit id in reorder list")

            u = unit_map[uid]
            u["unit_number"] = idx
            new_units.append(u)

        await db_client.db.subjects.update_one(
            {"_id": ObjectId(subject_id)},
            {"$set": {"units": new_units}}
        )

        return {"ok": True}

    @staticmethod
    async def parse_syllabus_with_ai(subject_name: str, raw_text: str):
        parsed = await parse_syllabus_text(subject_name, raw_text)
        return parsed