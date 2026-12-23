import os
import uuid

import numpy as np
from PIL import Image, ImageChops, ImageEnhance

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile
)

from fastapi.responses import FileResponse
from starlette.concurrency import run_in_threadpool
from services.ml.skin_validator import validate_skin_image, InvalidImageError

from sqlalchemy.orm import Session

from database import SessionLocal
from api.auth import get_current_user
from models.user import User
from models.skin_image import SkinImage

from services.ml.predictor import (
    predict_image,
    generate_gradcam
)

from services.disease_info import (
    get_disease_information
)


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


# ============================================================
# UPLOAD + AI ANALYSIS + GRAD-CAM
# ============================================================

async def run_skin_validation(file_contents):
    try:
        return await run_in_threadpool(validate_skin_image, file_contents)
    except InvalidImageError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        print("Skin validation error:", error)
        raise HTTPException(
            status_code=503,
            detail="Skin validation service unavailable"
        ) from error


@router.post("/validate")
async def validate_uploaded_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed"
        )
    max_file_size = 10 * 1024 * 1024
    file_contents = await file.read(max_file_size + 1)
    if len(file_contents) > max_file_size:
        raise HTTPException(
            status_code=400,
            detail="Image size must be less than 10 MB"
        )
    return await run_skin_validation(file_contents)


@router.post("/upload")
async def upload_skin_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # ========================================================
    # CHECK FILE TYPE
    # ========================================================

    if file.content_type not in ALLOWED_CONTENT_TYPES:

        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed"
        )


    # ========================================================
    # CREATE UPLOAD DIRECTORY
    # ========================================================

    os.makedirs(
        UPLOAD_DIR,
        exist_ok=True
    )


    # ========================================================
    # GET FILE EXTENSION
    # ========================================================

    file_extension = os.path.splitext(
        file.filename
    )[1].lower()


    # ========================================================
    # GENERATE UNIQUE FILENAME
    # ========================================================

    unique_id = uuid.uuid4().hex

    filename = (
        f"user_{current_user.id}_"
        f"{unique_id}"
        f"{file_extension}"
    )


    # ========================================================
    # ORIGINAL IMAGE PATH
    # ========================================================

    file_path = os.path.join(
        UPLOAD_DIR,
        filename
    )


    # ========================================================
    # READ UPLOADED FILE
    # ========================================================

    file_contents = await file.read(10 * 1024 * 1024 + 1)


    # ========================================================
    # CHECK FILE SIZE
    # ========================================================

    max_file_size = 10 * 1024 * 1024

    if len(file_contents) > max_file_size:

        raise HTTPException(
            status_code=400,
            detail="Image size must be less than 10 MB"
        )


    # Validate before saving or running disease prediction.
    validation_result = await run_skin_validation(file_contents)
    if not validation_result["is_skin"]:
        raise HTTPException(
            status_code=422,
            detail=validation_result["message"]
        )

    # ========================================================
    # SAVE ORIGINAL IMAGE
    # ========================================================

    with open(
        file_path,
        "wb"
    ) as buffer:

        buffer.write(
            file_contents
        )


    # ========================================================
    # AI DISEASE PREDICTION
    # ========================================================

    try:

        prediction_result = predict_image(
            file_path
        )

        prediction = prediction_result[
            "disease"
        ]

        confidence = prediction_result[
            "confidence"
        ]

        disease_info = get_disease_information(
            prediction
        )

    except Exception as e:

        # Remove uploaded file if
        # prediction fails

        if os.path.exists(file_path):

            os.remove(
                file_path
            )

        raise HTTPException(
            status_code=500,
            detail=f"AI prediction failed: {str(e)}"
        )


    # ========================================================
    # GRAD-CAM
    # ========================================================

    gradcam_filename = (
        f"gradcam_{current_user.id}_"
        f"{unique_id}.jpg"
    )

    gradcam_path = os.path.join(
        UPLOAD_DIR,
        gradcam_filename
    )


    try:

        generate_gradcam(
            image_path=file_path,
            output_path=gradcam_path
        )

    except Exception as e:

        print(
            f"Grad-CAM generation failed: {e}"
        )

        # Prediction still works even if
        # Grad-CAM generation fails.

        gradcam_filename = None


    # ========================================================
    # SAVE IMAGE + PREDICTION
    # ========================================================

    image_record = SkinImage(
        user_id=current_user.id,
        filename=filename,
        file_path=file_path,
        prediction=prediction,
        confidence=confidence
    )


    db.add(
        image_record
    )

    db.commit()

    db.refresh(
        image_record
    )


    # ========================================================
    # API RESPONSE
    # ========================================================

    return {

        "message":
            "Image uploaded and analyzed successfully",

        "skin_validation": validation_result,

        "image_id":
            image_record.id,

        "filename":
            image_record.filename,

        "user_id":
            image_record.user_id,

        "prediction":
            image_record.prediction,

        "confidence":
            image_record.confidence,

        "disease_info":
            disease_info,

        "gradcam_filename":
            gradcam_filename
    }


# ============================================================
# SERVE GRAD-CAM IMAGE
# ============================================================

@router.get("/gradcam/{filename}")
def get_gradcam(
    filename: str,
    current_user: User = Depends(
        get_current_user
    )
):

    # Security check:
    # only allow filenames generated
    # by our application

    if not filename.startswith(
        f"gradcam_{current_user.id}_"
    ):

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )


    file_path = os.path.join(
        UPLOAD_DIR,
        filename
    )


    if not os.path.exists(
        file_path
    ):

        raise HTTPException(
            status_code=404,
            detail="Grad-CAM image not found"
        )


    return FileResponse(
        file_path,
        media_type="image/jpeg"
    )


# ============================================================
# DISEASE INFORMATION
# ============================================================

@router.get("/disease-info/{disease_code}")
def get_disease_info(
    disease_code: str,
    current_user: User = Depends(
        get_current_user
    )
):
    return {
        "disease_code": disease_code,
        "disease_info": get_disease_information(
            disease_code
        )
    }


# ============================================================
# IMAGE HISTORY
# ============================================================

@router.get("/history")
def get_image_history(
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(
        get_db
    )
):

    images = (
        db.query(SkinImage)
        .filter(
            SkinImage.user_id
            == current_user.id
        )
        .order_by(
            SkinImage.created_at.desc()
        )
        .all()
    )


    return [

        {
            "image_id":
                image.id,

            "filename":
                image.filename,

            "prediction":
                image.prediction,

            "confidence":
                image.confidence,

            "created_at":
                image.created_at
        }

        for image in images
    ]


# ============================================================
# LONGITUDINAL SKIN MONITORING
# ============================================================

@router.get("/compare/{previous_id}/{current_id}")
def compare_skin_scans(
    previous_id: int,
    current_id: int,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(
        get_db
    )
):
    """
    Compare two scans belonging to the logged-in user.

    This performs a visual image comparison. The resulting
    similarity/change score is not a medical diagnosis.
    """

    if previous_id == current_id:
        raise HTTPException(
            status_code=400,
            detail="Please select two different scans"
        )

    # --------------------------------------------------------
    # Get both scans
    # --------------------------------------------------------

    previous_scan = (
        db.query(SkinImage)
        .filter(
            SkinImage.id == previous_id,
            SkinImage.user_id == current_user.id
        )
        .first()
    )

    current_scan = (
        db.query(SkinImage)
        .filter(
            SkinImage.id == current_id,
            SkinImage.user_id == current_user.id
        )
        .first()
    )

    if not previous_scan:
        raise HTTPException(
            status_code=404,
            detail="Previous scan not found"
        )

    if not current_scan:
        raise HTTPException(
            status_code=404,
            detail="Current scan not found"
        )

    # --------------------------------------------------------
    # Check image files
    # --------------------------------------------------------

    if not os.path.exists(previous_scan.file_path):
        raise HTTPException(
            status_code=404,
            detail="Previous scan image file not found"
        )

    if not os.path.exists(current_scan.file_path):
        raise HTTPException(
            status_code=404,
            detail="Current scan image file not found"
        )

    # --------------------------------------------------------
    # Load and normalize images
    # --------------------------------------------------------

    previous_image = Image.open(
        previous_scan.file_path
    ).convert("RGB").resize(
        (224, 224)
    )

    current_image = Image.open(
        current_scan.file_path
    ).convert("RGB").resize(
        (224, 224)
    )

    # --------------------------------------------------------
    # Calculate pixel difference
    # --------------------------------------------------------

    previous_array = np.asarray(
        previous_image
    ).astype(np.float32)

    current_array = np.asarray(
        current_image
    ).astype(np.float32)

    absolute_difference = np.abs(
        previous_array - current_array
    )

    mean_difference = float(
        absolute_difference.mean()
    )

    # Normalize to a 0-100 change score.
    change_score = min(
        100.0,
        (mean_difference / 255.0) * 100.0
    )

    similarity_score = max(
        0.0,
        100.0 - change_score
    )

    # --------------------------------------------------------
    # Detect meaningful visual difference
    # --------------------------------------------------------

    difference_gray = np.mean(
        absolute_difference,
        axis=2
    )

    changed_pixels = (
        difference_gray > 30
    )

    changed_pixel_percentage = float(
        changed_pixels.mean() * 100
    )

    # This is deliberately conservative and is only a
    # visual flag, not a medical conclusion.
    change_detected = (
        changed_pixel_percentage >= 15
        or change_score >= 18
    )

    if change_score < 8:
        change_level = "Minimal"
    elif change_score < 18:
        change_level = "Mild"
    elif change_score < 35:
        change_level = "Moderate"
    else:
        change_level = "High"

    # --------------------------------------------------------
    # Generate visual difference image
    # --------------------------------------------------------

    diff = ImageChops.difference(
        previous_image,
        current_image
    )

    diff = ImageEnhance.Contrast(
        diff
    ).enhance(2.5)

    comparison_filename = (
        f"comparison_{current_user.id}_"
        f"{previous_id}_{current_id}_"
        f"{uuid.uuid4().hex}.jpg"
    )

    comparison_path = os.path.join(
        UPLOAD_DIR,
        comparison_filename
    )

    diff.save(
        comparison_path,
        quality=92
    )

    # --------------------------------------------------------
    # Return comparison result
    # --------------------------------------------------------

    return {
        "message": "Skin scans compared successfully",

        "previous_scan": {
            "image_id": previous_scan.id,
            "filename": previous_scan.filename,
            "prediction": previous_scan.prediction,
            "confidence": previous_scan.confidence,
            "created_at": previous_scan.created_at
        },

        "current_scan": {
            "image_id": current_scan.id,
            "filename": current_scan.filename,
            "prediction": current_scan.prediction,
            "confidence": current_scan.confidence,
            "created_at": current_scan.created_at
        },

        "similarity_score": round(
            similarity_score,
            2
        ),

        "change_score": round(
            change_score,
            2
        ),

        "changed_pixel_percentage": round(
            changed_pixel_percentage,
            2
        ),

        "change_level": change_level,

        "change_detected": change_detected,

        "prediction_changed": (
            previous_scan.prediction
            != current_scan.prediction
        ),

        "comparison_filename":
            comparison_filename,

        "disclaimer":
            "This is a visual comparison score and "
            "does not diagnose disease progression."
    }


# ============================================================
# SERVE COMPARISON IMAGE
# ============================================================

@router.get("/comparison/{filename}")
def get_comparison_image(
    filename: str,
    current_user: User = Depends(
        get_current_user
    )
):

    if not filename.startswith(
        f"comparison_{current_user.id}_"
    ):
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    file_path = os.path.join(
        UPLOAD_DIR,
        filename
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Comparison image not found"
        )

    return FileResponse(
        file_path,
        media_type="image/jpeg"
    )


# ============================================================
# DELETE IMAGE
# ============================================================

@router.delete("/{image_id}")
def delete_image(
    image_id: int,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(
        get_db
    )
):

    image = (
        db.query(SkinImage)
        .filter(
            SkinImage.id == image_id,
            SkinImage.user_id
            == current_user.id
        )
        .first()
    )


    if not image:

        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )


    # Remove original image

    if os.path.exists(
        image.file_path
    ):

        os.remove(
            image.file_path
        )


    # Try to remove associated
    # Grad-CAM image.

    gradcam_prefix = (
        f"gradcam_{current_user.id}_"
    )

    try:

        original_name = os.path.basename(
            image.file_path
        )

        unique_part = os.path.splitext(
            original_name
        )[0].replace(
            f"user_{current_user.id}_",
            ""
        )

        gradcam_filename = (
            f"{gradcam_prefix}"
            f"{unique_part}.jpg"
        )

        gradcam_path = os.path.join(
            UPLOAD_DIR,
            gradcam_filename
        )

        if os.path.exists(
            gradcam_path
        ):

            os.remove(
                gradcam_path
            )

    except Exception:

        pass


    db.delete(
        image
    )

    db.commit()


    return {

        "message":
            "Image deleted successfully",

        "image_id":
            image_id
    }


# ============================================================
# GET IMAGE DETAILS
# ============================================================

@router.get("/{image_id}")
def get_image(
    image_id: int,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(
        get_db
    )
):

    image = (
        db.query(SkinImage)
        .filter(
            SkinImage.id == image_id,
            SkinImage.user_id
            == current_user.id
        )
        .first()
    )


    if not image:

        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )


    original_name = os.path.basename(
        image.file_path
    )


    unique_part = os.path.splitext(
        original_name
    )[0].replace(
        f"user_{current_user.id}_",
        ""
    )


    gradcam_filename = (
        f"gradcam_{current_user.id}_"
        f"{unique_part}.jpg"
    )


    gradcam_path = os.path.join(
        UPLOAD_DIR,
        gradcam_filename
    )


    if os.path.exists(
        gradcam_path
    ):

        gradcam_available = True

    else:

        gradcam_available = False


    return {

        "image_id":
            image.id,

        "filename":
            image.filename,

        "prediction":
            image.prediction,

        "confidence":
            image.confidence,

        "created_at":
            image.created_at,

        "gradcam_filename":
            (
                gradcam_filename
                if gradcam_available
                else None
            )
    }