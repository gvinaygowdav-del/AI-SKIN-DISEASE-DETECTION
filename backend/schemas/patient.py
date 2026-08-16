from typing import Optional

from pydantic import BaseModel, Field


class PatientProfileCreate(BaseModel):
    age: Optional[int] = Field(
        default=None,
        ge=0,
        le=150
    )

    gender: Optional[str] = None

    phone: Optional[str] = None

    medical_history: Optional[str] = None


class PatientProfileResponse(BaseModel):
    id: int
    user_id: int
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    medical_history: Optional[str] = None

    class Config:
        from_attributes = True