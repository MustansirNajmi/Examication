from fastapi import APIRouter, HTTPException, status, Body, Depends
from typing import List
from app.core.dependencies import require_role
from app.auth.schemas import UserRole
from .schemas import SubjectCreate, SubjectOut, UnitCreateIn, TopicCreateIn, UnitBase, TopicBase, UnitUpdateIn, TopicUpdateIn, UnitReorderIn, SyllabusParseIn, SyllabusParseOut
from .service import SubjectService

router = APIRouter(prefix="/subjects", tags=["subjects"])
get_current_writer = Depends(require_role([UserRole.writer, UserRole.admin]))

@router.post("/", response_model=SubjectOut, status_code=status.HTTP_201_CREATED)
async def create_subject(subject: SubjectCreate = Body(...), current_user: dict = get_current_writer):
    try:
        return await SubjectService.create_subject(subject)
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))


@router.get("/", response_model=List[SubjectOut])
async def get_all_subjects(limit: int = 50, skip: int = 0):
    return await SubjectService.get_all_subjects(limit, skip)


@router.get("/{subject_id}", response_model=SubjectOut)
async def get_subject_by_id(subject_id: str):
    try:
        return await SubjectService.get_subject_by_id(subject_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Subject ID")
    except LookupError:
        raise HTTPException(status_code=404, detail="Subject not found")

@router.post("/{subject_id}/units", response_model=UnitBase, status_code=201)
async def add_unit(
    subject_id: str,
    payload: UnitCreateIn,
    current_user: dict = get_current_writer
):
    return await SubjectService.add_unit(subject_id, payload)

@router.post("/{subject_id}/units/{unit_id}/topics", response_model=TopicBase, status_code=201)
async def add_topic(
    subject_id: str,
    unit_id: str,
    payload: TopicCreateIn,
    current_user: dict = get_current_writer
):
    return await SubjectService.add_topic(subject_id, unit_id, payload)

@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_subject(subject_id: str, current_user: dict = get_current_writer):
    try:
        await SubjectService.delete_subject(subject_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Subject ID")
    except LookupError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{subject_id}/units/{unit_id}", status_code=204)
async def delete_unit(
    subject_id: str,
    unit_id: str,
    current_user: dict = get_current_writer
):
    await SubjectService.delete_unit(subject_id, unit_id)

@router.delete("/{subject_id}/units/{unit_id}/topics/{topic_id}", status_code=204)
async def delete_topic(
    subject_id: str,
    unit_id: str,
    topic_id: str,
    current_user: dict = get_current_writer
):
    await SubjectService.delete_topic(subject_id, unit_id, topic_id)

# ---------- REORDER UNITS ----------
@router.patch("/{subject_id}/units/reorder")
async def reorder_units(
    subject_id: str,
    payload: UnitReorderIn,
    current_user: dict = get_current_writer
):
    return await SubjectService.reorder_units(subject_id, payload.ordered_unit_ids)


# ---------- UPDATE UNIT ----------
@router.patch("/{subject_id}/units/{unit_id}")
async def update_unit(
    subject_id: str,
    unit_id: str,
    payload: UnitUpdateIn,
    current_user: dict = get_current_writer
):
    return await SubjectService.update_unit(subject_id, unit_id, payload)

# ---------AI Syllbus writer/parser---------
@router.post("/ai-parse", response_model=SyllabusParseOut)
async def ai_parse_syllabus(
    payload: SyllabusParseIn,
    current_user: dict = get_current_writer
):
    try:
        return await SubjectService.parse_syllabus_with_ai(
            payload.subject_name,
            payload.raw_text
        )
    except ValueError as e:
        raise HTTPException(400, str(e))
    except RuntimeError as e:
        raise HTTPException(503, str(e))