import asyncio
from datetime import datetime, timezone

from app.db.client import db_client, connect_to_mongo
from app.core.security import get_password_hash

# =========================
# CONFIG
# =========================
ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "StrongPassword123"
ADMIN_NAME = "Super Admin"


async def create_admin():
    # 🔥 Initialize DB correctly
    await connect_to_mongo()

    users_collection = db_client.db.users

    existing = await users_collection.find_one({"email": ADMIN_EMAIL})

    if existing:
        print("❌ Admin already exists.")
        return

    admin_doc = {
        "email": ADMIN_EMAIL,
        "full_name": ADMIN_NAME,
        "role": "admin",
        "hashed_password": get_password_hash(ADMIN_PASSWORD),
        "created_at": datetime.now(timezone.utc)
    }

    result = await users_collection.insert_one(admin_doc)

    print("✅ Admin created successfully!")
    print(f"ID: {result.inserted_id}")



if __name__ == "__main__":
    asyncio.run(create_admin())


