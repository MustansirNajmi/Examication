from pydantic import BaseModel, EmailStr, Field, ConfigDict # Added ConfigDict
from typing import Optional
from datetime import datetime, timezone # Added timezone
from enum import Enum
from pydantic import BeforeValidator
from typing_extensions import Annotated

PyObjectId = Annotated[str, BeforeValidator(str)]

class UserRole(str, Enum):
    reader = "reader"
    writer = "writer"
    admin = "admin"

class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.reader

class WriterRequestCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    qualification: str
    reason: str

class WriterRequestOut(BaseModel):
    id: PyObjectId = Field(alias="_id")
    name: str
    email: EmailStr
    qualification: str
    reason: str
    status: str
    created_at: datetime
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[PyObjectId] = None

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class WriterRequestCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    qualification: str
    reason: str

class WriterRequestOut(BaseModel):
    id: PyObjectId = Field(alias="_id")
    name: str
    email: EmailStr
    qualification: str
    reason: str
    status: str
    created_at: datetime
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[PyObjectId] = None

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class UserOut(UserBase):
    id: PyObjectId = Field(alias="_id")
    role: UserRole
    # Updated to 2026 UTC standard
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    # Including 'role' here is key! It allows you to check permissions 
    # directly from the JWT without a database lookup every time.
    email: Optional[str] = None
    role: Optional[UserRole] = None