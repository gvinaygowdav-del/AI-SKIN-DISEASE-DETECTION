import torch
import torch.nn as nn
from torchvision import models


# --------------------------------------------------
# Number of disease classes
# --------------------------------------------------

NUM_CLASSES = 7


# --------------------------------------------------
# Create ResNet50 model
# --------------------------------------------------

def create_model():

    print("Creating ResNet50 model...")

    # Load pretrained ResNet50
    model = models.resnet50(
        weights=models.ResNet50_Weights.DEFAULT
    )

    # Get number of inputs to the final layer
    input_features = model.fc.in_features

    # Replace ImageNet classifier with our 7-class classifier
    model.fc = nn.Linear(
        input_features,
        NUM_CLASSES
    )

    return model


# --------------------------------------------------
# Test model
# --------------------------------------------------

if __name__ == "__main__":

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    print("Device:", device)

    model = create_model()

    model = model.to(device)

    print("\nModel created successfully!")

    # Create a fake image
    test_image = torch.randn(
        1,
        3,
        224,
        224
    ).to(device)

    # Run image through model
    output = model(test_image)

    print("\nInput shape:")
    print(test_image.shape)

    print("\nOutput shape:")
    print(output.shape)

    print("\nModel test successful!")