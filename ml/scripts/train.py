from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import models

from dataset import (
    SkinDiseaseDataset,
    train_transform,
    val_transform,
)


# --------------------------------------------------
# Configuration
# --------------------------------------------------

BATCH_SIZE = 32
NUM_EPOCHS = 10
LEARNING_RATE = 0.0001

NUM_CLASSES = 7

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

TRAIN_FILE = BASE_DIR / "data" / "processed" / "train.csv"
VAL_FILE = BASE_DIR / "data" / "processed" / "val.csv"

MODEL_DIR = BASE_DIR / "models"

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# --------------------------------------------------
# Print configuration
# --------------------------------------------------

print("=" * 60)
print("MedAI Skin Disease Training")
print("=" * 60)

print(f"Device: {DEVICE}")
print(f"Batch size: {BATCH_SIZE}")
print(f"Epochs: {NUM_EPOCHS}")
print(f"Learning rate: {LEARNING_RATE}")


# --------------------------------------------------
# Load datasets
# --------------------------------------------------

print("\nLoading datasets...")

train_dataset = SkinDiseaseDataset(
    TRAIN_FILE,
    transform=train_transform
)

val_dataset = SkinDiseaseDataset(
    VAL_FILE,
    transform=val_transform
)


# --------------------------------------------------
# Create DataLoaders
# --------------------------------------------------

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0,
    pin_memory=True
)

val_loader = DataLoader(
    val_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0,
    pin_memory=True
)


print(f"\nTraining samples: {len(train_dataset)}")
print(f"Validation samples: {len(val_dataset)}")

print(f"Training batches: {len(train_loader)}")
print(f"Validation batches: {len(val_loader)}")


# --------------------------------------------------
# Create ResNet50
# --------------------------------------------------

print("\nCreating ResNet50...")

model = models.resnet50(
    weights=models.ResNet50_Weights.DEFAULT
)

# Replace the original ImageNet classifier
model.fc = nn.Linear(
    model.fc.in_features,
    NUM_CLASSES
)

model = model.to(DEVICE)

print("ResNet50 ready.")


# --------------------------------------------------
# Loss function
# --------------------------------------------------

criterion = nn.CrossEntropyLoss()


# --------------------------------------------------
# Optimizer
# --------------------------------------------------

optimizer = torch.optim.AdamW(
    model.parameters(),
    lr=LEARNING_RATE,
    weight_decay=0.01
)


# --------------------------------------------------
# Training
# --------------------------------------------------

best_val_accuracy = 0.0

for epoch in range(NUM_EPOCHS):

    print("\n" + "=" * 60)
    print(
        f"Epoch {epoch + 1}/{NUM_EPOCHS}"
    )
    print("=" * 60)

    # ----------------------------------------------
    # Training mode
    # ----------------------------------------------

    model.train()

    running_loss = 0.0
    correct = 0
    total = 0

    for batch_index, (images, labels) in enumerate(train_loader):

        images = images.to(
            DEVICE,
            non_blocking=True
        )

        labels = labels.to(
            DEVICE,
            non_blocking=True
        )

        # Clear previous gradients
        optimizer.zero_grad()

        # Forward pass
        outputs = model(images)

        # Calculate loss
        loss = criterion(
            outputs,
            labels
        )

        # Backpropagation
        loss.backward()

        # Update weights
        optimizer.step()

        # Statistics
        running_loss += loss.item()

        predictions = outputs.argmax(
            dim=1
        )

        total += labels.size(0)

        correct += (
            predictions == labels
        ).sum().item()

        # Print progress
        if (batch_index + 1) % 50 == 0:

            current_accuracy = (
                100.0 * correct / total
            )

            print(
                f"Batch {batch_index + 1}/{len(train_loader)} "
                f"Loss: {loss.item():.4f} "
                f"Accuracy: {current_accuracy:.2f}%"
            )

    train_loss = (
        running_loss / len(train_loader)
    )

    train_accuracy = (
        100.0 * correct / total
    )


    # ----------------------------------------------
    # Validation mode
    # ----------------------------------------------

    model.eval()

    val_loss = 0.0
    val_correct = 0
    val_total = 0

    with torch.no_grad():

        for images, labels in val_loader:

            images = images.to(
                DEVICE,
                non_blocking=True
            )

            labels = labels.to(
                DEVICE,
                non_blocking=True
            )

            outputs = model(images)

            loss = criterion(
                outputs,
                labels
            )

            val_loss += loss.item()

            predictions = outputs.argmax(
                dim=1
            )

            val_total += labels.size(0)

            val_correct += (
                predictions == labels
            ).sum().item()


    val_loss = (
        val_loss / len(val_loader)
    )

    val_accuracy = (
        100.0 * val_correct / val_total
    )


    # ----------------------------------------------
    # Print epoch results
    # ----------------------------------------------

    print("\nEpoch results:")

    print(
        f"Training Loss: {train_loss:.4f}"
    )

    print(
        f"Training Accuracy: {train_accuracy:.2f}%"
    )

    print(
        f"Validation Loss: {val_loss:.4f}"
    )

    print(
        f"Validation Accuracy: {val_accuracy:.2f}%"
    )


    # ----------------------------------------------
    # Save best model
    # ----------------------------------------------

    if val_accuracy > best_val_accuracy:

        best_val_accuracy = val_accuracy

        best_model_path = (
            MODEL_DIR / "best_resnet50.pth"
        )

        torch.save(
            {
                "model_state_dict": model.state_dict(),
                "val_accuracy": val_accuracy,
                "epoch": epoch + 1,
            },
            best_model_path
        )

        print(
            f"\n✓ Best model saved!"
        )

        print(
            f"Path: {best_model_path}"
        )


# --------------------------------------------------
# Training complete
# --------------------------------------------------

print("\n" + "=" * 60)
print("Training complete!")
print("=" * 60)

print(
    f"Best validation accuracy: "
    f"{best_val_accuracy:.2f}%"
)