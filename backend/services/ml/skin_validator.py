
from pathlib import Path
from io import BytesIO
from functools import lru_cache
import math

import torch
import torch.nn as nn

from torchvision import models, transforms
from PIL import Image, ImageOps, UnidentifiedImageError


# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    BASE_DIR
    / "ml"
    / "models"
    / "skin_binary_classifier.pth"
)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

IMAGE_SIZE = 224
SKIN_THRESHOLD = 0.80
NON_SKIN_THRESHOLD = 0.80
MAX_PIXELS = 25_000_000


# ============================================================
# CUSTOM EXCEPTION
# ============================================================

class InvalidImageError(ValueError):
    pass


# ============================================================
# IMAGE PREPROCESSING
# ============================================================

transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ============================================================
# LOAD TRAINED RESNET18 MODEL
# ============================================================

@lru_cache(maxsize=1)
def load_skin_classifier():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found: {MODEL_PATH}"
        )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location="cpu",
        weights_only=True
    )

    classes = list(checkpoint["classes"])

    if len(classes) != 2 or set(classes) != {
        "skin", "non_skin"
    }:
        raise RuntimeError(
            f"Unexpected model classes: {classes}"
        )

    model = models.resnet18(weights=None)

    model.fc = nn.Linear(
        model.fc.in_features,
        len(classes)
    )

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model = model.to(DEVICE)

    model.eval()

    print("Skin classifier loaded successfully")
    print("Classes:", classes)
    print("Device:", DEVICE)

    return model, classes


# ============================================================
# PREPROCESS UPLOADED IMAGE
# ============================================================

def preprocess_image(image_bytes):

    if not image_bytes:
        raise InvalidImageError(
            "Empty image file"
        )

    try:

        with Image.open(BytesIO(image_bytes)) as source:

            if source.format not in {"JPEG", "PNG"}:

                raise InvalidImageError(
                    "Only JPG and PNG images are allowed"
                )

            if source.width * source.height > MAX_PIXELS:

                raise InvalidImageError(
                    "Image dimensions are too large"
                )

            image = ImageOps.exif_transpose(
                source
            ).convert("RGB")

    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError
    ) as error:

        raise InvalidImageError(
            "Invalid or unreadable image"
        ) from error

    return transform(image).unsqueeze(0).to(DEVICE)


# ============================================================
# SKIN VS NON-SKIN CLASSIFICATION
# ============================================================

def validate_skin_image(image_bytes):

    input_tensor = preprocess_image(image_bytes)

    model, classes = load_skin_classifier()

    with torch.inference_mode():

        outputs = model(input_tensor)

        probabilities = torch.softmax(
            outputs,
            dim=1
        )[0]

    skin_index = classes.index("skin")

    non_skin_index = classes.index("non_skin")

    skin_probability = float(
        probabilities[skin_index].item()
    )

    non_skin_probability = float(
        probabilities[non_skin_index].item()
    )

    if not all(map(math.isfinite, [
        skin_probability,
        non_skin_probability
    ])):

        raise RuntimeError(
            "Invalid classifier output"
        )

    if skin_probability >= SKIN_THRESHOLD:

        status = "skin"

        message = (
            "Skin image detected successfully. "
            "You can proceed with disease analysis."
        )

    elif non_skin_probability >= NON_SKIN_THRESHOLD:

        status = "non_skin"

        message = (
            "Invalid image! Please upload "
            "a clear image of human skin."
        )

    else:

        status = "uncertain"

        message = (
            "Unable to confirm a skin image. "
            "Please upload a clearer photograph."
        )

    return {

        "is_skin": status == "skin",

        "status": status,

        "skin_probability": round(
            skin_probability * 100, 2
        ),

        "non_skin_probability": round(
            non_skin_probability * 100, 2
        ),

        "message": message

    }
