from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.questions.bulk_uploads import process_bulk_excel
from fastapi import UploadFile
import json
import base64
from io import BytesIO

router = APIRouter()

@router.websocket("/questions/upload-progress")
async def upload_ws(websocket: WebSocket):
    await websocket.accept()

    try:
        # receive init payload from frontend
        init = await websocket.receive_json()

        subject_id = init["subject_id"]
        if "subject_id" not in init:
            await websocket.send_json({"error": "missing subject_id"})
            await websocket.close()
            return

        dry_run = init.get("dry_run", False)

        # receive file as base64
        file_data = await websocket.receive_text()
        decoded = base64.b64decode(file_data)
        if len(decoded) > 10 * 1024 * 1024:
            await websocket.send_json({"error": "file too large"})
            await websocket.close()
            return


        fake_upload = UploadFile(
            filename="upload.xlsx",
            file=BytesIO(decoded)
        )

        async def send_progress(data):
            await websocket.send_json(data)

        report = await process_bulk_excel(
            fake_upload,
            subject_id,
            dry_run,
            progress_cb=send_progress
        )

        await websocket.send_json({
            "done": True,
            "report": report
        })

    except WebSocketDisconnect:
        print("Client disconnected")

    except Exception as e:
        await websocket.send_json({
            "error": str(e)
        })
        await websocket.close()
