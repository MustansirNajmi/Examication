from datetime import datetime, timezone
from bson import ObjectId
from app.db.client import db_client
from app.auth.schemas import UserRole

class AdminService:
    @staticmethod
    async def get_pending_writer_requests():
        cursor = db_client.db.writer_requests.find({"status": "pending"})
        requests = await cursor.to_list(length=100)
        return requests

    @staticmethod
    async def approve_writer_request(request_id: str, admin_id: str):
        request = await db_client.db.writer_requests.find_one({"_id": ObjectId(request_id)})
        if not request:
            raise ValueError("Request not found")
        if request["status"] != "pending":
            raise ValueError("Request is not pending")

        # Create user
        user_dict = {
            "email": request["email"],
            "full_name": request["name"],
            "role": UserRole.writer.value,
            "hashed_password": request["password_hash"],
            "created_at": datetime.now(timezone.utc)
        }
        await db_client.db.users.insert_one(user_dict)

        # Update request
        await db_client.db.writer_requests.update_one(
            {"_id": ObjectId(request_id)},
            {"$set": {
                "status": "approved",
                "reviewed_at": datetime.now(timezone.utc),
                "reviewed_by": ObjectId(admin_id) if admin_id else None
            }}
        )
        return {"message": "Request approved and user created."}

    @staticmethod
    async def reject_writer_request(request_id: str, admin_id: str):
        request = await db_client.db.writer_requests.find_one({"_id": ObjectId(request_id)})
        if not request:
            raise ValueError("Request not found")
        if request["status"] != "pending":
            raise ValueError("Request is not pending")

        await db_client.db.writer_requests.update_one(
            {"_id": ObjectId(request_id)},
            {"$set": {
                "status": "rejected",
                "reviewed_at": datetime.now(timezone.utc),
                "reviewed_by": ObjectId(admin_id) if admin_id else None
            }}
        )
        return {"message": "Request rejected."}
