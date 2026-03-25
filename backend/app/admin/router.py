from fastapi import APIRouter, HTTPException, status, Depends
from typing import List
from app.core.dependencies import get_current_admin
from app.auth.schemas import WriterRequestOut
from app.admin.service import AdminService

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/writer-requests", response_model=List[WriterRequestOut])
async def get_writer_requests(current_admin: dict = Depends(get_current_admin)):
    return await AdminService.get_pending_writer_requests()

@router.post("/writer-requests/{request_id}/approve", status_code=status.HTTP_200_OK)
async def approve_writer_request(request_id: str, current_admin: dict = Depends(get_current_admin)):
    try:
        admin_id = str(current_admin["_id"])
        return await AdminService.approve_writer_request(request_id, admin_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/writer-requests/{request_id}/reject", status_code=status.HTTP_200_OK)
async def reject_writer_request(request_id: str, current_admin: dict = Depends(get_current_admin)):
    try:
        admin_id = str(current_admin["_id"])
        return await AdminService.reject_writer_request(request_id, admin_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
