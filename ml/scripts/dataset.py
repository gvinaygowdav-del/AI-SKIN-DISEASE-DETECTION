from pathlib import Path

import pandas as pd
from PIL import Image

import torch
from torch.utils.data import Dataset
from torchvision import transforms


# --------------------------------------------------
# Class labels
# --------------------------------------------------

CLASS_NAMES = [
    "akiec",
    "bcc",
    "bkl",
    "df",
    "mel",
    "nv",
    "vasc",
]

CLASS_TO_INDEX = {
    name: index
    for index, name in enumerate(CLASS_NAMES)
}


# --------------------------------------------------
# Image transformations
# --------------------------------------------------

train_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomVerticalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(
        brightness=0.2,
        contrast=0.2,
        saturation=0.2
    ),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])


val_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    ),
])


# --------------------------------------------------
# Dataset class
# --------------------------------------------------

class SkinDiseaseDataset(Dataset):

    def __init__(self, csv_file, transform=None):

        self.data = pd.read_csv(csv_file)
        self.transform = transform

        print(f"Loaded {len(self.data)} images from:")
        print(csv_file)

    def __len__(self):
        return len(self.data)

    def __getitem__(self, index):

        row = self.data.iloc[index]

        image_path = row["image_path"]
        label_name = row["dx"]

        # Open image
        image = Image.open(image_path).convert("RGB")

        # Apply transformation
        if self.transform:
            image = self.transform(image)

        # Convert disease name to number
        label = CLASS_TO_INDEX[label_name]

        return image, label


# --------------------------------------------------
# Test the dataset
# --------------------------------------------------

if __name__ == "__main__":

    BASE_DIR = Path(__file__).resolve().parent.parent

    TRAIN_FILE = BASE_DIR / "data" / "processed" / "train.csv"

    print("\nLoading training dataset...")

    dataset = SkinDiseaseDataset(
        TRAIN_FILE,
        transform=train_transform
    )

    print("\nDataset size:")
    print(len(dataset))

    # Load first image
    image, label = dataset[0]

    print("\nFirst image:")
    print("Tensor shape:", image.shape)
    print("Label number:", label)
    print("Disease:", CLASS_NAMES[label])

    print("\nDataset test successful!")