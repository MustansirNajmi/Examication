from datetime import datetime, timedelta, timezone # Added timezone
from typing import Optional
from jose import jwt
import hashlib
from passlib.context import CryptContext
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    digest = hashlib.sha256(password.encode()).hexdigest()
    if len(password.encode("utf-8")) > 72:
        raise ValueError("Password too long for bcrypt (max 72 bytes)")
    return pwd_context.hash(digest)



def verify_password(plain, hashed):
    digest = hashlib.sha256(plain.encode()).hexdigest()
    return pwd_context.verify(digest, hashed)


def create_access_token(
    *,
    email: str,
    role: str,
    expires_delta: Optional[timedelta] = None
) -> str:
    """
    Create JWT with identity + role
    """
    if expires_delta:
        # Using modern UTC standard
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    to_encode = {
        "sub": email,  # Subject (the user's identity)
        "role": role,  # Our custom claim for RBAC
        "exp": expire
    }



    return jwt.encode(
        to_encode,
        settings.secret_key,
        algorithm=settings.ALGORITHM
    )