import asyncio
from openpyxl import load_workbook
from bson import ObjectId
from datetime import datetime, timezone

from app.db.client import db_client
from app.subjects.service import SubjectService
from app.questions.duplicate_check import check_local_duplicate_from_list
from app.questions.ai_analysis import analyze_question_with_gemini


THROTTLE_SECONDS = 1   # avoid Gemini TPM burst


async def process_bulk_excel(file, subject_id: str, dry_run: bool = False, progress_cb=None):

    if not ObjectId.is_valid(subject_id):
        raise ValueError("Invalid subject id")

    subject_oid = ObjectId(subject_id)

    # ---------- Load Excel ----------
    wb = load_workbook(file.file)
    ws = wb.active

    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        raise ValueError("Empty Excel file")

# header = [str(c).strip().lower() for c in rows[0]]
# if "question_text" not in header:
#     raise ValueError("Excel must contain 'question_text' column")

# q_index = header.index("question_text")

    header = [str(c).strip().lower() for c in rows[0]]
    aliases = ["question_text", "question", "questions", "question text"]
    q_index = None
    for name in aliases:
        if name in header:
            q_index = header.index(name)
            break
    if q_index is None:
        raise ValueError("Excel must contain a question column (question_text / question)")


    questions = [
        str(r[q_index]).strip()
        for r in rows[1:]
        if r[q_index]
    ]

    # ---------- Preload once ----------
    syllabus = await SubjectService.get_syllabus_context(subject_id)

    existing_cursor = db_client.db.questions.find(
        {"subject_id": subject_oid},
        {
            "question_text": 1,
            "_id": 1,
            "unit_number": 1,
            "topic_ids": 1
        }
    )
    existing_list = await existing_cursor.to_list(length=None)

    existing_structured = [
        {
            "_id": str(q["_id"]),
            "question_text": q["question_text"]
        }
        for q in existing_list
    ]

    report = {
        "total": len(questions),
        "added": 0,
        "dup_local": 0,
        "dup_ai": 0,
        "failed": 0,
        "duplicate_questions": []
    }

    inserted_docs = []

    # ---------- Loop ----------
    total = len(questions)

    for idx, qtext in enumerate(questions, start=1):

        # 🔹 send progress BEFORE processing each question
        if progress_cb:
            await progress_cb({
                "current": idx,
                "total": total,
                "question": qtext[:80],
                "added": report["added"],
                "dup_local": report["dup_local"],
                "dup_ai": report["dup_ai"],
                "failed": report["failed"]
            })

        # Tier 1 — local
        local_hit = check_local_duplicate_from_list(qtext, existing_list)

        if local_hit:
            report["dup_local"] += 1

            report["duplicate_questions"].append({
                "question_text_uploaded": qtext,
                "matched_question": {
                    "_id": str(local_hit.get("_id")),
                    "question_text": local_hit.get("question_text"),
                    "unit_number": local_hit.get("unit_number"),
                    "topic_ids": local_hit.get("topic_ids")
                },
                "detection_source": "local"
            })

            continue

        # Tier 2 — AI
        ai = await analyze_question_with_gemini(
            qtext,
            syllabus,
            existing_structured
        )

        if not ai:
            report["failed"] += 1
            continue

        if ai["is_duplicate"]:
            matched_id = ai.get("matched_question_id")

            existing_lookup = { str(q["_id"]): q for q in existing_list }
            matched_doc = existing_lookup.get(matched_id)

            if matched_doc:
                report["dup_ai"] += 1
                # append duplicate
            else:
                report["failed"] += 1

            matched_id = ai.get("matched_question_id")

            # Validate AI did not hallucinate
            matched_doc = next(
                (q for q in existing_list if str(q["_id"]) == matched_id),
                None
            )

            if matched_doc:
                report["duplicate_questions"].append({
                    "question_text_uploaded": qtext,
                    "matched_question": {
                        "_id": str(matched_doc["_id"]),
                        "question_text": matched_doc["question_text"],
                        "unit_number": matched_doc.get("unit_number"),
                        "topic_ids": matched_doc.get("topic_ids")
                    },
                    "detection_source": "ai"
                })
            else:
                # AI lied or mismatch
                report["failed"] += 1

            continue

        # ---------- Topic mapping (reuse your logic) ----------
        topic_id = None
        target_topic = ai["topic_name"].lower().strip()

        for unit in syllabus["units"]:
            if unit["unit_number"] == ai["unit_number"]:
                for topic in unit["topics"]:
                    name = topic["name"].lower().strip()
                    if target_topic == name or target_topic in name:
                        topic_id = topic["id"]
                        break

        doc = {
            "subject_id": subject_oid,
            "unit_number": ai["unit_number"],
            "topic_id": topic_id,
            "question_text": qtext,
            "ai_answer": ai["answer"],
            "created_at": datetime.now(timezone.utc)
        }

        if not dry_run:
            inserted_docs.append(doc)

            new_fake_id = str(ObjectId())

            existing_list.append({
                "_id": ObjectId(new_fake_id),
                "question_text": qtext,
                "unit_number": ai["unit_number"],
                "topic_ids": [topic_id] if topic_id else []
            })

            existing_structured.append({
                "_id": new_fake_id,
                "question_text": qtext
            })

        report["added"] += 1

        await asyncio.sleep(THROTTLE_SECONDS)

    # ---------- Batch insert ----------
    if inserted_docs:
        await db_client.db.questions.insert_many(inserted_docs)

    return report
