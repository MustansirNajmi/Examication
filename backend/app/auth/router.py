from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordRequestForm

from app.auth.schemas import UserCreate, UserOut, Token, WriterRequestCreate
from app.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/signup",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED
)
async def signup(user_data: UserCreate):
    """
    Public signup.
    Always creates a READER account.
    """
    try:
        return await AuthService.create_user(user_data)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends()
):
    """
    OAuth2 compatible login.
    Username = email
    """
    try:
        access_token = await AuthService.authenticate_user(
            email=form_data.username,
            password=form_data.password
        )
        return {
            "access_token": access_token,
            "token_type": "bearer"
        }
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )


@router.post(
    "/request-writer",
    status_code=status.HTTP_201_CREATED
)
async def request_writer(request_data: WriterRequestCreate):
    """
    Public endpoint to request writer access.
    """
    try:
        return await AuthService.create_writer_request(request_data)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )
