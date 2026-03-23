from pydantic import BaseModel, Field, ConfigDict, BeforeValidator
from typing import List, Optional
from datetime import datetime
from typing_extensions import Annotated

PyObjectId = Annotated[str, BeforeValidator(str)]

class TopicBase(BaseModel):
    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    name: str

class UnitBase(BaseModel):
    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    unit_number: int
    unit_title: str
    topics: List[TopicBase]

class SubjectBase(BaseModel):
    subject_name: str
    course_code: Optional[str] = None

class SubjectCreate(SubjectBase):
    units: List[UnitBase]

class SubjectOut(SubjectBase):
    id: PyObjectId = Field(alias="_id")
    is_deleted: Optional[bool] = False
    deleted_at: Optional[datetime] = None
    units: List[UnitBase]
    created_at: datetime
    
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
    )

class UnitCreateIn(BaseModel):
    unit_number: int
    unit_title: str

class TopicCreateIn(BaseModel):
    name: str

# ---------- UPDATE INPUTS ----------
class UnitUpdateIn(BaseModel):
    unit_title: Optional[str] = None
    unit_number: Optional[int] = None

class TopicUpdateIn(BaseModel):
    name: str

# ---------- REORDER ----------
class UnitReorderIn(BaseModel):
    ordered_unit_ids: List[PyObjectId]

# ---------- AI SYLLABUS PARSE ----------
class SyllabusParseIn(BaseModel):
    subject_name: str
    raw_text: str

class ParsedTopic(BaseModel):
    name: str

class ParsedUnit(BaseModel):
    unit_number: int
    unit_title: str
    topics: List[ParsedTopic]

class SyllabusParseOut(BaseModel):
    subject_name: str
    units: List[ParsedUnit]

