import json
import asyncio
from google import genai
from typing import Optional, Dict, List
from app.core.config import settings

# 1. Configuration using System Instructions
SYSTEM_PROMPT = """You are an Academic Expert and Syllabus Mapper.
Your goal is to organize exam questions. 
EXISTING QUESTIONS is a list of objects. Each object has _id and question_text. If duplicate, you MUST return the _id from that list exactly as provided.
- You MUST check if a new question is a semantic duplicate of existing ones.
- You MUST map questions to the correct Syllabus Unit and Topic.
- If it is NOT a duplicate, provide a structured exam answer (points, clear headings) in about 500-600 words.
- If it IS a duplicate, set 'answer' to None.
- If duplicate, you MUST return the exact _id of the matched question from EXISTING QUESTIONS as matched_question_id.
Return the answer in markdown format with headings and numbered lists, and in clean study-note format with proper paragraphs and line breaks.
Rules:
- Add a newline after headings
- Add a blank line between paragraphs
- Put each numbered point on a new line
- Do NOT compress everything into one paragraph
- Use readable formatting suitable for students"""

client = genai.Client(
    api_key=settings.GEMINI_API_KEY.get_secret_value()
)

async def analyze_question_with_gemini(
    new_question: str,
    syllabus: Dict,
    existing_questions: List[Dict]
) -> Optional[Dict]:

    # Define the schema to force the AI to return correct JSON keys
    response_schema = {
        "type": "object",
        "properties": {
            "is_duplicate": {"type": "boolean"},
            "matched_question_id": {"type": "string"},
            "unit_number": {"type": "integer"},
            "topic_name": {"type": "string"},
            "answer": {"type": "string"}
        },
        "required": ["is_duplicate"]
    }

    user_input = f"""
    {SYSTEM_PROMPT}
    SYLLABUS: {json.dumps(syllabus)}
    EXISTING QUESTIONS: {json.dumps(existing_questions)}
    NEW QUESTION: "{new_question}"
    """

    try:
        response = await asyncio.to_thread(
            client.models.generate_content,
            model="gemini-2.5-flash",
            contents=user_input,
            config={
                "response_mime_type": "application/json",
                "response_schema": response_schema,
                "temperature": 0.2 # Lower temperature = more consistent mapping
            }
        )
        return json.loads(response.text)

    except Exception as e:
        # print(f"AI Analysis Error: {e}")
        return None

