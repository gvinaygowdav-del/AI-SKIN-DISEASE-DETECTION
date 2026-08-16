from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import models

import matplotlib.pyplot as plt
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

from dataset import SkinDiseaseDataset, val_transform, CLASS_NAMES


# --------------------------------------------------
# Configuration
# --------------------------------------------------

BATCH_SIZE = 32
NUM_CLASSES = 7

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

TEST_FILE = (
    BASE_DIR
    / "data"
    / "processed"
    / "test.csv"
)

MODEL_FILE = (
    BASE_DIR
    / "models"
    / "best_resnet50.pth"
)

OUTPUT_FILE = (
    BASE_DIR
    / "confusion_matrix.png"
)


# --------------------------------------------------
# Load test dataset
# --------------------------------------------------

print("=" * 60)
print("MedAI Confusion Matrix")
print("=" * 60)

print(f"Device: {DEVICE}")

print("\nLoading test dataset...")

test_dataset = SkinDiseaseDataset(
    TEST_FILE,
    transform=val_transform
)

test_loader = DataLoader(
    test_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0,
    pin_memory=True
)

print(f"Test samples: {len(test_dataset)}")


# --------------------------------------------------
# Create model
# --------------------------------------------------

print("\nCreating ResNet50...")

model = models.resnet50(
    weights=None
)

model.fc = nn.Linear(
    model.fc.in_features,
    NUM_CLASSES
)


# --------------------------------------------------
# Load trained model
# --------------------------------------------------

print("Loading trained model...")

checkpoint = torch.load(
    MODEL_FILE,
    map_location=DEVICE
)

model.load_state_dict(
    checkpoint["model_state_dict"]
)

model = model.to(DEVICE)

model.eval()

print("Model loaded successfully!")


# --------------------------------------------------
# Get predictions
# --------------------------------------------------

all_labels = []
all_predictions = []

print("\nRunning predictions...")

with torch.no_grad():

    for images, labels in test_loader:

        images = images.to(
            DEVICE,
            non_blocking=True
        )

        outputs = model(images)

        predictions = outputs.argmax(
            dim=1
        )

        all_labels.extend(
            labels.cpu().numpy()
        )

        all_predictions.extend(
            predictions.cpu().numpy()
        )


# --------------------------------------------------
# Create confusion matrix
# --------------------------------------------------

cm = confusion_matrix(
    all_labels,
    all_predictions,
    labels=range(NUM_CLASSES)
)


print("\nConfusion Matrix:")
print(cm)


# --------------------------------------------------
# Display confusion matrix
# --------------------------------------------------

display = ConfusionMatrixDisplay(
    confusion_matrix=cm,
    display_labels=CLASS_NAMES
)

fig, ax = plt.subplots(
    figsize=(10, 8)
)

display.plot(
    ax=ax,
    cmap="Blues",
    xticks_rotation=45
)

ax.set_title(
    "MedAI - HAM10000 Skin Disease Classification"
)

ax.set_xlabel(
    "Predicted Disease"
)

ax.set_ylabel(
    "Actual Disease"
)

plt.tight_layout()

plt.savefig(
    OUTPUT_FILE,
    dpi=300,
    bbox_inches="tight"
)

print(
    f"\nConfusion matrix saved to:"
)

print(OUTPUT_FILE)

plt.show()