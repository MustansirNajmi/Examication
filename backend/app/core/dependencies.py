from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from app.core.config import settings
from app.auth.service import AuthService
from app.auth.schemas import UserRole
 
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = await AuthService.get_user_by_email(email)
    if user is None:
        raise credentials_exception
    return user

# --- NEW: ROLE-SPECIFIC DEPENDENCIES ---

def require_role(allowed_roles: list[UserRole]):
    """
    A factory function to create role-specific gatekeepers.
    """
    async def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have the necessary permissions to perform this action"
            )
        return current_user
    return role_checker

# Helper aliases for your routes

# ----this two were giving error so i commented them out----
# get_current_writer = Depends(require_role([UserRole.writer, UserRole.admin]))
# get_current_admin = Depends(require_role([UserRole.admin]))

get_current_writer = require_role([UserRole.writer, UserRole.admin])
get_current_admin = require_role([UserRole.admin])