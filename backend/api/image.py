import os
import uuid

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile
)

from sqlalchemy.orm import Session

from database import SessionLocal
from api.auth import get_current_user
from models.user import User
from models.skin_image import SkinImage
from services.ml.predictor import predict_image


router = APIRouter(
    prefix="/images",
    tags=["Skin Images"]
)


UPLOAD_DIR = "uploads"

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png"
}


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/upload")
async def upload_skin_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Check file type
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed"
        )

    # Create uploads directory
    os.makedirs(
        UPLOAD_DIR,
        exist_ok=True
    )

    # Get file extension
    file_extension = os.path.splitext(
        file.filename
    )[1].lower()

    # Generate unique filename
    filename = (
        f"user_{current_user.id}_"
        f"{uuid.uuid4().hex}"
        f"{file_extension}"
    )

    # Create file path
    file_path = os.path.join(
        UPLOAD_DIR,
        filename
    )

    # Read uploaded file
    file_contents = await file.read()

    # Check file size
    max_file_size = 10 * 1024 * 1024

    if len(file_contents) > max_file_size:
        raise HTTPException(
            status_code=400,
            detail="Image size must be less than 10 MB"
        )

    # Save image
    with open(
        file_path,
        "wb"
    ) as buffer:
        buffer.write(file_contents)

    # ==========================================
    # AI DISEASE PREDICTION
    # ==========================================

    prediction_result = predict_image(file_path)

    prediction = prediction_result["disease"]
    confidence = prediction_result["confidence"]

    # ==========================================
    # SAVE IMAGE + PREDICTION TO DATABASE
    # ==========================================

    image_record = SkinImage(
        user_id=current_user.id,
        filename=filename,
        file_path=file_path,
        prediction=prediction,
        confidence=confidence
    )

    db.add(image_record)
    db.commit()
    db.refresh(image_record)

    # ==========================================
    # API RESPONSE
    # ==========================================

    return {
        "message": "Image uploaded and analyzed successfully",
        "image_id": image_record.id,
        "filename": image_record.filename,
        "user_id": image_record.user_id,
        "prediction": image_record.prediction,
        "confidence": image_record.confidence
    }

@router.get("/history")
def get_image_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    images = (
        db.query(SkinImage)
        .filter(
            SkinImage.user_id == current_user.id
        )
        .order_by(
            SkinImage.created_at.desc()
        )
        .all()
    )

    return [
        {
            "image_id": image.id,
            "filename": image.filename,
            "prediction": image.prediction,
            "confidence": image.confidence,
            "created_at": image.created_at
        }
        for image in images
    ]

@router.delete("/{image_id}")
def delete_image(
    image_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    image = (
        db.query(SkinImage)
        .filter(
            SkinImage.id == image_id,
            SkinImage.user_id == current_user.id
        )
        .first()
    )

    if not image:
        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )

    if os.path.exists(image.file_path):
        os.remove(image.file_path)

    db.delete(image)
    db.commit()

    return {
        "message": "Image deleted successfully",
        "image_id": image_id
    }

@router.get("/{image_id}")
def get_image(
    image_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    image = (
        db.query(SkinImage)
        .filter(
            SkinImage.id == image_id,
            SkinImage.user_id == current_user.id
        )
        .first()
    )

    if not image:
        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )

    return {
        "image_id": image.id,
        "filename": image.filename,
        "prediction": image.prediction,
        "confidence": image.confidence,
        "created_at": image.created_at
    }