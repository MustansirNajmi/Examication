from typing import Optional, Dict
from bson import ObjectId
from app.db.client import db_client
from app.utils.text_similarity import find_potential_duplicate

async def check_local_duplicate(subject_id: str, new_question_text: str) -> Optional[Dict]:
    
    # We only need the question_text and the id to check for similarity
    existing_questions_cursor = db_client.db.questions.find(
        {"subject_id": ObjectId(subject_id)},
        {"question_text": 1, "_id": 1, "unit_number": 1, "topic_ids": 1}
    )
    
    # Convert cursor to list
    existing_questions = await existing_questions_cursor.to_list(length=None)
    
    if not existing_questions:
        return None

    # We use a 0.8 threshold as defined in your prompt logic
    duplicate = find_potential_duplicate(
        new_question=new_question_text,
        existing_questions=existing_questions,
        threshold=0.8
    )    
    return duplicate

def check_local_duplicate_from_list(new_text: str, existing_questions: list):
    return find_potential_duplicate(
        new_question=new_text,
        existing_questions=existing_questions,
        threshold=0.8
    )
