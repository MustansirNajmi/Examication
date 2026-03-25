from datetime import datetime, timezone
from jose import JWTError
from app.db.client import db_client
from app.auth.schemas import UserCreate, WriterRequestCreate
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token
)

class AuthService:

    @staticmethod
    async def get_user_by_email(email: str):
        return await db_client.db.users.find_one({"email": email})

    @staticmethod
    async def get_writer_request_by_email(email: str):
        return await db_client.db.writer_requests.find_one({"email": email})

    @staticmethod
    async def create_user(user_data: UserCreate):
        # Prevent duplicate accounts
        existing = await AuthService.get_user_by_email(user_data.email)
        if existing:
            raise ValueError("Email already registered")

        user_dict = user_data.model_dump()
        # Force-safe role assignment
        # Writer/Admin must be approved later
        user_dict["role"] = "reader"

        user_dict["hashed_password"] = get_password_hash(user_data.password)
        user_dict.pop("password", None)

        user_dict["created_at"] = datetime.now(timezone.utc)

        result = await db_client.db.users.insert_one(user_dict)

        return await db_client.db.users.find_one(
            {"_id": result.inserted_id}
        )

    @staticmethod
    async def create_writer_request(request_data: WriterRequestCreate):
        # Prevent duplicate in users and writer_requests
        existing_user = await AuthService.get_user_by_email(request_data.email)
        if existing_user:
            raise ValueError("Email already registered as a user")

        existing_req = await AuthService.get_writer_request_by_email(request_data.email)
        if existing_req and existing_req["status"] in ["pending"]:
            raise ValueError("A pending request already exists for this email")

        request_dict = request_data.model_dump()
        request_dict["password_hash"] = get_password_hash(request_data.password)
        request_dict.pop("password", None)
        request_dict["status"] = "pending"
        request_dict["created_at"] = datetime.now(timezone.utc)

        result = await db_client.db.writer_requests.insert_one(request_dict)
        return {"message": "Request submitted successfully"}

    @staticmethod
    async def authenticate_user(email: str, password: str) -> str:
        user = await AuthService.get_user_by_email(email)
        if not user:
            raise ValueError("Invalid email or password")

        if not verify_password(password, user["hashed_password"]):
            raise ValueError("Invalid email or password")

        # Issue JWT
        token = create_access_token(
            email=user["email"],
            role=user["role"]
        )

        return token
