import json
import asyncio
from google import genai
from app.core.config import settings

client = genai.Client(
    api_key=settings.GEMINI_API_KEY.get_secret_value()
)

SYSTEM_PROMPT = """
You are a university syllabus parser.

Convert raw syllabus text into structured units and topics.

Rules:
- Extract ALL units in order
- Each unit must have:
  - unit_number (integer)
  - unit_title (short clean title)
  - topics (list of topic names)
- Do NOT invent units
- Do NOT merge units
- Do NOT drop topics
- Topics must be short phrases, not paragraphs
- Output STRICT JSON only
"""

RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "subject_name": {"type": "string"},
        "units": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "unit_number": {"type": "integer"},
                    "unit_title": {"type": "string"},
                    "topics": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "name": {"type": "string"}
                            },
                            "required": ["name"]
                        }
                    }
                },
                "required": ["unit_number", "unit_title", "topics"]
            }
        }
    },
    "required": ["subject_name", "units"]
}


async def parse_syllabus_text(subject_name: str, raw_text: str):

    prompt = f"""
{SYSTEM_PROMPT}

SUBJECT NAME: {subject_name}

SYLLABUS TEXT:
{raw_text}
"""

    try:
        resp = await asyncio.to_thread(
            client.models.generate_content,
            model="gemini-2.5-flash",
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": RESPONSE_SCHEMA,
                "temperature": 0.1
            }
        )

        data = json.loads(resp.text)

        # ---------- HARD VALIDATION ----------
        if not data.get("units"):
            raise ValueError("AI returned empty units")

        for u in data["units"]:
            if not u["topics"]:
                raise ValueError(f"Unit {u['unit_number']} has no topics")

        return data

    except Exception as e:
        raise RuntimeError(f"AI syllabus parsing failed: {e}")
