from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split


# --------------------------------------------------
# Paths
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"
RAW_DIR = DATA_DIR / "raw"
PROCESSED_DIR = DATA_DIR / "processed"

METADATA_FILE = RAW_DIR / "HAM10000_metadata.csv"


# --------------------------------------------------
# Load metadata
# --------------------------------------------------

print("Loading HAM10000 metadata...")

df = pd.read_csv(METADATA_FILE)

print(f"Total images: {len(df)}")

print("\nOriginal class distribution:")
print(df["dx"].value_counts())


# --------------------------------------------------
# Create image filename
# --------------------------------------------------

df["image_filename"] = df["image_id"] + ".jpg"


# --------------------------------------------------
# Find image location
# --------------------------------------------------

part_1 = RAW_DIR / "HAM10000_images_part_1"
part_2 = RAW_DIR / "HAM10000_images_part_2"


def find_image(image_filename):

    path_1 = part_1 / image_filename

    if path_1.exists():
        return str(path_1)

    path_2 = part_2 / image_filename

    if path_2.exists():
        return str(path_2)

    return None


print("\nFinding images...")

df["image_path"] = df["image_filename"].apply(find_image)


# --------------------------------------------------
# Check missing images
# --------------------------------------------------

missing = df["image_path"].isna().sum()

print(f"Missing images: {missing}")

if missing > 0:
    print("\nRemoving records with missing images...")
    df = df.dropna(subset=["image_path"])


# --------------------------------------------------
# Create train / validation / test split
# --------------------------------------------------

print("\nCreating dataset splits...")

train_df, temp_df = train_test_split(
    df,
    test_size=0.20,
    stratify=df["dx"],
    random_state=42
)

val_df, test_df = train_test_split(
    temp_df,
    test_size=0.50,
    stratify=temp_df["dx"],
    random_state=42
)


# --------------------------------------------------
# Save CSV files
# --------------------------------------------------

PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

train_file = PROCESSED_DIR / "train.csv"
val_file = PROCESSED_DIR / "val.csv"
test_file = PROCESSED_DIR / "test.csv"

train_df.to_csv(train_file, index=False)
val_df.to_csv(val_file, index=False)
test_df.to_csv(test_file, index=False)


# --------------------------------------------------
# Print results
# --------------------------------------------------

print("\nDataset preparation complete!")

print(f"\nTraining images:   {len(train_df)}")
print(f"Validation images: {len(val_df)}")
print(f"Test images:       {len(test_df)}")

print("\nTraining distribution:")
print(train_df["dx"].value_counts())

print("\nValidation distribution:")
print(val_df["dx"].value_counts())

print("\nTest distribution:")
print(test_df["dx"].value_counts())

print("\nFiles created:")

print(train_file)
print(val_file)
print(test_file)