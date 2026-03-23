from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone
from pydantic import BeforeValidator
from typing_extensions import Annotated

PyObjectId = Annotated[str, BeforeValidator(str)]

class QuestionCreate(BaseModel):
    subject_id: PyObjectId
    question_text: str
 

class QuestionOut(BaseModel):
    id: PyObjectId = Field(alias="_id")
    subject_id: PyObjectId
    unit_id: Optional[PyObjectId] = None
    unit_number: Optional[int] = None
    topic_id: Optional[PyObjectId] = None
    question_text: str
    ai_answer: Optional[str] = None
    created_by: Optional[PyObjectId] = None
    created_at: Optional[datetime] = None
    timestamp: Optional[datetime] = Field(default=None) # kept for compatibility if needed

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
    )
 

class AIAnalysisResult(BaseModel):
    is_duplicate: bool
    matched_question_id: Optional[PyObjectId] = None
    unit_id: Optional[PyObjectId] = None
    topic_ids: PyObjectId
    suggested_answer: Optional[str] = None
