from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import models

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

TEST_FILE = BASE_DIR / "data" / "processed" / "test.csv"

MODEL_FILE = BASE_DIR / "models" / "best_resnet50.pth"


# --------------------------------------------------
# Load test dataset
# --------------------------------------------------

print("=" * 60)
print("MedAI Model Evaluation")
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
print(f"Test batches: {len(test_loader)}")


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
# Load trained weights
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

print(
    f"Loaded model from epoch "
    f"{checkpoint['epoch']}"
)

print(
    f"Best validation accuracy: "
    f"{checkpoint['val_accuracy']:.2f}%"
)


# --------------------------------------------------
# Evaluate
# --------------------------------------------------

correct = 0
total = 0

class_correct = [0] * NUM_CLASSES
class_total = [0] * NUM_CLASSES


with torch.no_grad():

    for images, labels in test_loader:

        images = images.to(
            DEVICE,
            non_blocking=True
        )

        labels = labels.to(
            DEVICE,
            non_blocking=True
        )

        outputs = model(images)

        predictions = outputs.argmax(
            dim=1
        )

        total += labels.size(0)

        correct += (
            predictions == labels
        ).sum().item()

        for label, prediction in zip(
            labels,
            predictions
        ):

            label_index = label.item()
            prediction_index = prediction.item()

            class_total[label_index] += 1

            if label_index == prediction_index:
                class_correct[label_index] += 1


# --------------------------------------------------
# Overall accuracy
# --------------------------------------------------

test_accuracy = (
    100.0 * correct / total
)

print("\n" + "=" * 60)
print("TEST RESULTS")
print("=" * 60)

print(
    f"Test Accuracy: {test_accuracy:.2f}%"
)


# --------------------------------------------------
# Per-class accuracy
# --------------------------------------------------

print("\nPer-class accuracy:")

for index, class_name in enumerate(CLASS_NAMES):

    if class_total[index] > 0:

        accuracy = (
            100.0
            * class_correct[index]
            / class_total[index]
        )

        print(
            f"{class_name:5s}: "
            f"{accuracy:.2f}% "
            f"({class_correct[index]}/{class_total[index]})"
        )


print("\nEvaluation complete!")