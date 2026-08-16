from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.patient import PatientProfile
from schemas.patient import (
    PatientProfileCreate,
    PatientProfileResponse
)
from api.auth import get_current_user
from models.user import User


router = APIRouter(
    prefix="/patient",
    tags=["Patient Profile"]
)


# ============================================================
# DATABASE
# ============================================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ============================================================
# CREATE PATIENT PROFILE
# POST /patient/profile
# ============================================================

@router.post(
    "/profile",
    response_model=PatientProfileResponse
)
def create_patient_profile(
    profile_data: PatientProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    existing_profile = (
        db.query(PatientProfile)
        .filter(
            PatientProfile.user_id == current_user.id
        )
        .first()
    )

    if existing_profile:
        raise HTTPException(
            status_code=400,
            detail="Patient profile already exists"
        )

    profile = PatientProfile(
        user_id=current_user.id,
        age=profile_data.age,
        gender=profile_data.gender,
        phone=profile_data.phone,
        medical_history=profile_data.medical_history
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return profile


# ============================================================
# GET PATIENT PROFILE
# GET /patient/profile
# ============================================================

@router.get(
    "/profile",
    response_model=PatientProfileResponse
)
def get_patient_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = (
        db.query(PatientProfile)
        .filter(
            PatientProfile.user_id == current_user.id
        )
        .first()
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found"
        )

    return profile


# ============================================================
# UPDATE PATIENT PROFILE
# PUT /patient/profile
# ============================================================

@router.put(
    "/profile",
    response_model=PatientProfileResponse
)
def update_patient_profile(
    profile_data: PatientProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = (
        db.query(PatientProfile)
        .filter(
            PatientProfile.user_id == current_user.id
        )
        .first()
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found"
        )

    profile.age = profile_data.age
    profile.gender = profile_data.gender
    profile.phone = profile_data.phone
    profile.medical_history = profile_data.medical_history

    db.commit()
    db.refresh(profile)

    return profile


# ============================================================
# DELETE PATIENT PROFILE
# DELETE /patient/profile
# ============================================================

@router.delete(
    "/profile"
)
def delete_patient_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    profile = (
        db.query(PatientProfile)
        .filter(
            PatientProfile.user_id == current_user.id
        )
        .first()
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Patient profile not found"
        )

    db.delete(profile)
    db.commit()

    return {
        "message": "Patient profile deleted successfully"
    }