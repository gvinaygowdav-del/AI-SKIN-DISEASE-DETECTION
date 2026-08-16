from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms


# ============================================================
# Configuration
# ============================================================

CLASS_NAMES = [
    "akiec",
    "bcc",
    "bkl",
    "df",
    "mel",
    "nv",
    "vasc",
]

NUM_CLASSES = len(CLASS_NAMES)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ============================================================
# Locate trained model
# ============================================================

# predictor.py
#     ↓
# backend/services/ml
#
# parents[0] = ml
# parents[1] = services
# parents[2] = backend
# parents[3] = MedAI

BASE_DIR = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    BASE_DIR
    / "ml"
    / "models"
    / "best_resnet50.pth"
)


# ============================================================
# Image preprocessing
# ============================================================

transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])


# ============================================================
# Load model
# ============================================================

def load_model():

    print("Loading MedAI ResNet50 model...")

    model = models.resnet50(
        weights=None
    )

    model.fc = nn.Linear(
        model.fc.in_features,
        NUM_CLASSES
    )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE
    )

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model = model.to(DEVICE)

    model.eval()

    print(
        f"MedAI model loaded successfully on {DEVICE}"
    )

    return model


model = load_model()


# ============================================================
# Predict disease
# ============================================================

def predict_image(image_path: str):

    image = Image.open(
        image_path
    ).convert("RGB")

    image_tensor = transform(
        image
    )

    image_tensor = image_tensor.unsqueeze(0)

    image_tensor = image_tensor.to(
        DEVICE
    )

    with torch.no_grad():

        outputs = model(
            image_tensor
        )

        probabilities = torch.softmax(
            outputs,
            dim=1
        )

        confidence, predicted_index = torch.max(
            probabilities,
            dim=1
        )

    disease = CLASS_NAMES[
        predicted_index.item()
    ]

    confidence_percentage = (
        confidence.item() * 100
    )

    return {
        "disease": disease,
        "confidence": round(
            confidence_percentage,
            2
        ),
    }


if __name__ == "__main__":

    print("Model test successful!")