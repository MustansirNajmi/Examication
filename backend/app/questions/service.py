from datetime import datetime, timezone 
from bson import ObjectId
from typing import List, Optional, Dict
from .duplicate_check import check_local_duplicate
from .ai_analysis import analyze_question_with_gemini
from app.subjects.service import SubjectService 
from app.db.client import db_client
from app.utils.serializers import serialize_doc

class QuestionService:

    @staticmethod
    async def create_question_workflow(subject_id: str, question_text: str) -> Dict:
        if not ObjectId.is_valid(subject_id):
            raise ValueError("Invalid subject ID")

        subject_obj_id = ObjectId(subject_id)
        syllabus = await SubjectService.get_syllabus_context(subject_id)

        # Tier 1: Local Check
        # Optimization: Get list once to use for both Tier 1 and Tier 2
        existing_cursor = db_client.db.questions.find(
            {"subject_id": subject_obj_id},
            {
                "_id": 1,
                "question_text": 1,
                "unit_number": 1,
                "topic_id": 1
            }
        )
        all_existing = await existing_cursor.to_list(length=None)

        existing_lookup = {
            str(q["_id"]): q for q in all_existing
        }

        existing_structured = [
            {
                "_id": str(q["_id"]),
                "question_text": q["question_text"]
            }
            for q in all_existing
        ]

        local_match = await check_local_duplicate(subject_id, question_text)           

        if local_match:
            return {
                "is_duplicate": True,
                "duplicate_info": {
                    "question_text_uploaded": question_text,
                    "matched_question": serialize_doc(local_match),
                    "detection_source": "local"
                }
            }

        # Tier 2: AI Analysis
        # Just pass the text strings to Gemini
        questions_for_ai = [q["question_text"] for q in all_existing]
        
        ai_result = await analyze_question_with_gemini(
            question_text,
            syllabus,
            existing_structured
        )

        if not ai_result:
            return {"error": "AI Analysis failed", "status": "failed"}

        if ai_result.get("is_duplicate"):
            matched_id = ai_result.get("matched_question_id")

            if not matched_id:
                return {"is_duplicate": False}  # treat as non-duplicate if invalid

            matched_doc = existing_lookup.get(matched_id)

            if not matched_doc:
                return {"is_duplicate": False}  # guard against hallucination

            return {
                "is_duplicate": True,
                "duplicate_info": {
                    "question_text_uploaded": question_text,
                    "matched_question": serialize_doc(matched_doc),
                    "detection_source": "ai"
                }
            }
                

        # Topic Mapping (Option B: Linking to specific Topic ID)
        topic_id = None
        target_topic = ai_result["topic_name"].lower().strip()
        
        # print(f"DEBUG: Attempting to map '{target_topic}' in Unit {ai_result['unit_number']}")

        for unit in syllabus["units"]:
            if unit["unit_number"] == ai_result["unit_number"]:
                # print(f"DEBUG: Found Unit {unit['unit_number']}. Checking topics: {[t['name'] for t in unit['topics']]}")
                for topic in unit["topics"]:
                    # Clean up the names for comparison
                    current_topic_name = topic["name"].lower().strip()
                    
                    if target_topic == current_topic_name or target_topic in current_topic_name:
                        # Use the 'id' key we set in SubjectService
                        topic_id = topic.get("id") or topic.get("_id")
                        # print(f"✅ MATCH FOUND: {current_topic_name} -> {topic_id}")
                        break
        
        if not topic_id:
            # print(f"⚠️ Mapping failed for {ai_result['topic_name']}, saving with Unit only.")
            pass

        # Persistence
        doc = {
            "subject_id": subject_obj_id,
            "unit_number": ai_result["unit_number"],
            "topic_id": topic_id, # Linking to the specific topic
            "question_text": question_text,
            "ai_answer": ai_result["answer"],
            "created_at": datetime.now(timezone.utc)
        }

        result = await db_client.db.questions.insert_one(doc)
        doc["_id"] = str(result.inserted_id)

        return {
            "is_duplicate": False,
            "data": serialize_doc(doc)
        }

    @staticmethod
    async def get_questions_by_topic(subject_id: str, topic_id: str) -> List[dict]:
        cursor = db_client.db.questions.find({
            "subject_id": ObjectId(subject_id),
            "topic_id": topic_id
        })
        return [serialize_doc(doc) async for doc in cursor]

    @staticmethod
    async def get_questions_by_unit(subject_id: str, unit_number: int) -> List[dict]:
        cursor = db_client.db.questions.find({
            "subject_id": ObjectId(subject_id),
            "unit_number": unit_number
        })
        return [serialize_doc(doc) async for doc in cursor]

    @staticmethod
    async def delete_question(question_id: str) -> None:
        if not ObjectId.is_valid(question_id):
            raise ValueError("Invalid Question ID")

        try:
            result = await db_client.db.questions.delete_one(
                {"_id": ObjectId(question_id)}
            )

            if result.deleted_count == 0:
                raise LookupError("Question not found")

        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        except LookupError as e:
            raise HTTPException(status_code=404, detail=str(e))
        