from fastapi import APIRouter, HTTPException, status, Body, Depends, UploadFile, File, Form
from bson import ObjectId
from typing import List, Optional, Any
from .schemas import QuestionCreate, QuestionOut
from .service import QuestionService
from .bulk_uploads import process_bulk_excel
from app.core.dependencies import get_current_user, require_role 
from app.auth.schemas import UserRole
from pydantic import BaseModel

router = APIRouter(
    prefix="/questions",
    tags=["questions"]
)
 
# Define the Writer gatekeeper for this router
get_current_writer = Depends(require_role([UserRole.writer, UserRole.admin]))

class QuestionResponse(BaseModel):
    is_duplicate: bool
    data: Optional[dict] = None

@router.post("/", status_code=status.HTTP_201_CREATED, response_model=QuestionResponse)
async def submit_question(
    payload: QuestionCreate, 
    # Now only Writers/Admins can hit this endpoint
    current_user: dict = get_current_writer 
    ):

    if not ObjectId.is_valid(payload.subject_id):
        raise HTTPException(status_code=400, detail="Invalid Subject ID")

    try:
        # Pass current_user if you want to log who created the question
        result = await QuestionService.create_question_workflow(
            subject_id=payload.subject_id,
            question_text=payload.question_text
        )
        
# Check if the service actually found a duplicate
        if result.get("status") == "duplicate":
            return {
                "is_duplicate": True,
                "data": {
                    "question_text_uploaded": payload.question_text,
                    "matched_question": result.get("data"),
                    "detection_source": result.get("source", "ai")
                }
            }

        # If it wasn't a duplicate, it's a new success!
        return {
            "is_duplicate": False,
            "data": result.get("data")
        }


    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        # print(f"Submission Error: {e}") # Removed debug print
        raise HTTPException(status_code=500, detail="Internal server error")

# GET routes remain accessible to everyone (Readers)
@router.get("/subject/{subject_id}/topic/{topic_id}", response_model=List[QuestionOut])
async def get_questions_by_topic(subject_id: str, topic_id: str):
    if not ObjectId.is_valid(subject_id) or not ObjectId.is_valid(topic_id):
        raise HTTPException(status_code=400, detail="Invalid ID")
    return await QuestionService.get_questions_by_topic(
        subject_id=subject_id,
        topic_id=topic_id
    )

@router.get("/subject/{subject_id}/unit/{unit_number}", response_model=List[QuestionOut])
async def get_questions_by_unit(subject_id: str, unit_number: int):
    if not ObjectId.is_valid(subject_id):
        raise HTTPException(status_code=400, detail="Invalid Subject ID")
    return await QuestionService.get_questions_by_unit(subject_id, unit_number)

@router.delete("/{question_id}", status_code=204)
async def delete_question(
    question_id: str,
    current_user: dict = get_current_writer
):
    await QuestionService.delete_question(question_id)

@router.post("/bulk-upload")
async def bulk_upload_questions(
    subject_id: str = Form(...),
    dry_run: bool = Form(False),
    file: UploadFile = File(...),
    current_user: dict = get_current_writer
    ):
    try:
        report = await process_bulk_excel(file, subject_id, dry_run)
        return report

    except ValueError as e:
        raise HTTPException(400, str(e))
