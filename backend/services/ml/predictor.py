from pathlib import Path

import numpy as np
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


# ============================================================
# GRAD-CAM
# ============================================================

def generate_gradcam(
    image_path: str,
    output_path: str
):
    """
    Generate a Grad-CAM heatmap for the predicted class.

    The heatmap shows which regions of the image
    contributed most to the ResNet50 prediction.
    """

    # --------------------------------------------------------
    # Load image
    # --------------------------------------------------------

    original_image = Image.open(
        image_path
    ).convert("RGB")

    # Keep a 224x224 version for the model
    display_image = original_image.resize(
        (224, 224)
    )

    image_tensor = transform(
        original_image
    )

    image_tensor = image_tensor.unsqueeze(0)

    image_tensor = image_tensor.to(
        DEVICE
    )

    # Gradients are required for Grad-CAM
    image_tensor.requires_grad_(True)

    # --------------------------------------------------------
    # Store activations
    # --------------------------------------------------------

    activations = []
    gradients = []

    target_layer = model.layer4[-1]

    def forward_hook(module, input_data, output):
        activations.append(
            output.detach()
        )

        # Capture gradients flowing through
        # the activation tensor.
        output.register_hook(
            lambda grad: gradients.append(
                grad.detach()
            )
        )

    hook = target_layer.register_forward_hook(
        forward_hook
    )

    try:

        # ----------------------------------------------------
        # Forward pass
        # ----------------------------------------------------

        model.zero_grad()

        outputs = model(
            image_tensor
        )

        probabilities = torch.softmax(
            outputs,
            dim=1
        )

        predicted_index = torch.argmax(
            probabilities,
            dim=1
        ).item()

        confidence = probabilities[
            0,
            predicted_index
        ].item()

        disease = CLASS_NAMES[
            predicted_index
        ]

        # ----------------------------------------------------
        # Backward pass
        # ----------------------------------------------------

        target_score = outputs[
            0,
            predicted_index
        ]

        target_score.backward()

        # ----------------------------------------------------
        # Get activation and gradient
        # ----------------------------------------------------

        activation = activations[0]

        gradient = gradients[0]

        # ----------------------------------------------------
        # Global average pooling of gradients
        # ----------------------------------------------------

        weights = gradient.mean(
            dim=(2, 3),
            keepdim=True
        )

        # ----------------------------------------------------
        # Weighted feature maps
        # ----------------------------------------------------

        cam = (
            weights * activation
        ).sum(
            dim=1,
            keepdim=True
        )

        # Remove negative influence
        cam = torch.relu(cam)

        # ----------------------------------------------------
        # Normalize CAM
        # ----------------------------------------------------

        cam = cam.squeeze()

        cam -= cam.min()

        cam_max = cam.max()

        if cam_max > 0:
            cam /= cam_max

        cam = cam.cpu().numpy()

        # ----------------------------------------------------
        # Convert heatmap to 0-255
        # ----------------------------------------------------

        heatmap = (
            cam * 255
        ).astype(
            np.uint8
        )

        heatmap_image = Image.fromarray(
            heatmap
        )

        heatmap_image = heatmap_image.resize(
            (224, 224),
            Image.Resampling.BILINEAR
        )

        # ----------------------------------------------------
        # Create a simple blue → red heatmap
        # ----------------------------------------------------

        heatmap_array = np.array(
            heatmap_image
        )

        # Red increases with activation
        red = heatmap_array

        # Blue decreases with activation
        blue = 255 - heatmap_array

        # Green peaks around the middle
        green = (
            255
            - np.abs(
                heatmap_array.astype(float)
                - 127
            ) * 2
        )

        green = np.clip(
            green,
            0,
            255
        ).astype(
            np.uint8
        )

        heatmap_rgb = np.stack(
            [
                red,
                green,
                blue
            ],
            axis=2
        )

        heatmap_rgb = Image.fromarray(
            heatmap_rgb.astype(
                np.uint8
            )
        )

        # ----------------------------------------------------
        # Overlay heatmap on original image
        # ----------------------------------------------------

        base_image = display_image.convert(
            "RGBA"
        )

        heatmap_rgba = heatmap_rgb.convert(
            "RGBA"
        )

        overlay = Image.blend(
            base_image,
            heatmap_rgba,
            alpha=0.45
        )

        # ----------------------------------------------------
        # Save result
        # ----------------------------------------------------

        output_file = Path(
            output_path
        )

        output_file.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        overlay.convert(
            "RGB"
        ).save(
            output_file,
            quality=95
        )

        print(
            f"Grad-CAM saved to: {output_file}"
        )

        return {
            "disease": disease,
            "confidence": round(
                confidence * 100,
                2
            ),
            "gradcam_path": str(
                output_file
            ),
        }

    finally:

        # Always remove the hook
        hook.remove()


# ============================================================
# Test
# ============================================================

if __name__ == "__main__":

    print(
        "MedAI ResNet50 predictor loaded successfully."
    )

    print(
        f"Device: {DEVICE}"
    )

    print(
        f"Model: {MODEL_PATH}"
    )

    print(
        "Grad-CAM support: ENABLED"
    )