# ============================================================
# MedAI Disease Information
# ============================================================

DISEASE_INFORMATION = {
    "akiec": {
        "name": "Actinic Keratosis / Intraepithelial Carcinoma",
        "short_description": (
            "A keratinizing lesion commonly associated with long-term "
            "sun exposure. The model class groups actinic keratosis and "
            "intraepithelial carcinoma patterns."
        ),
        "common_features": [
            "Often appears on chronically sun-exposed skin",
            "May look rough, scaly, or crust-like",
            "Can vary in color and appearance"
        ],
        "care_guidance": [
            "Protect the area from further UV exposure",
            "Use broad-spectrum sunscreen and protective clothing",
            "Avoid picking or repeatedly irritating the area"
        ],
        "professional_care": (
            "Arrange a qualified dermatology evaluation, especially if "
            "the lesion persists, changes, bleeds, or becomes painful."
        )
    },

    "bcc": {
        "name": "Basal Cell Carcinoma",
        "short_description": (
            "A common type of skin cancer. It often develops on "
            "sun-exposed skin and can have several different visual forms."
        ),
        "common_features": [
            "May appear as a pearly, shiny, or flesh-colored area",
            "Can develop a sore that does not heal normally",
            "Appearance can vary considerably between lesions"
        ],
        "care_guidance": [
            "Protect the skin from UV exposure",
            "Do not delay professional assessment of a persistent lesion",
            "Keep track of visible changes in the area"
        ],
        "professional_care": (
            "Prompt dermatology assessment is appropriate for a lesion "
            "that is persistent, changing, bleeding, or not healing."
        )
    },

    "bkl": {
        "name": "Benign Keratosis",
        "short_description": (
            "A group of benign skin lesions that can have different "
            "colors, textures, and surface appearances."
        ),
        "common_features": [
            "May appear raised or flat",
            "Can have a waxy, rough, or scaly surface",
            "Color can range from light to dark"
        ],
        "care_guidance": [
            "Avoid scratching or repeatedly irritating the area",
            "Monitor the lesion for visible changes",
            "Photographing it periodically can help with personal tracking"
        ],
        "professional_care": (
            "Seek professional evaluation if the lesion changes rapidly, "
            "bleeds, becomes painful, or is difficult to distinguish from "
            "another skin condition."
        )
    },

    "df": {
        "name": "Dermatofibroma",
        "short_description": (
            "A usually benign skin growth that commonly presents as a "
            "small, firm lesion."
        ),
        "common_features": [
            "Often small and firm",
            "May be brown, pink, or skin-colored",
            "Can remain stable for long periods"
        ],
        "care_guidance": [
            "Avoid unnecessary irritation",
            "Track changes in size, color, or symptoms",
            "Use consistent lighting when taking monitoring photographs"
        ],
        "professional_care": (
            "Have a dermatologist assess lesions that are changing, "
            "symptomatic, or uncertain in appearance."
        )
    },

    "mel": {
        "name": "Melanoma",
        "short_description": (
            "A potentially serious skin cancer arising from pigment-"
            "producing cells. Early professional assessment is important "
            "when melanoma is suspected."
        ),
        "common_features": [
            "Can show changes in size, shape, or color",
            "May have an irregular or asymmetric appearance",
            "A changing or unusual pigmented lesion deserves attention"
        ],
        "care_guidance": [
            "Do not rely on the AI result as a diagnosis",
            "Avoid delaying professional evaluation of a suspicious lesion",
            "Protect the skin from excessive UV exposure"
        ],
        "professional_care": (
            "Arrange prompt evaluation by a qualified dermatologist for "
            "a suspicious, changing, bleeding, or symptomatic lesion."
        )
    },

    "nv": {
        "name": "Melanocytic Nevus",
        "short_description": (
            "A common mole or melanocytic nevus. Most are benign, but "
            "changes in an existing mole should be assessed."
        ),
        "common_features": [
            "Often appears as a pigmented spot or mole",
            "Can be flat or raised",
            "Color and shape can vary between individuals"
        ],
        "care_guidance": [
            "Monitor for changes in size, shape, color, or symptoms",
            "Use consistent lighting for follow-up photographs",
            "Protect the skin from excessive UV exposure"
        ],
        "professional_care": (
            "Seek professional assessment if a mole changes, becomes "
            "symptomatic, bleeds, or develops an unusual appearance."
        )
    },

    "vasc": {
        "name": "Vascular Lesion",
        "short_description": (
            "A lesion involving blood vessels. The visual appearance of "
            "vascular lesions can vary across different conditions."
        ),
        "common_features": [
            "May appear red, purple, blue, or otherwise vascular in color",
            "Appearance can vary with the specific lesion",
            "Some vascular lesions can change with pressure or temperature"
        ],
        "care_guidance": [
            "Avoid unnecessary trauma to the area",
            "Monitor visible changes over time",
            "Keep photographs consistent when tracking the lesion"
        ],
        "professional_care": (
            "Seek professional evaluation if the lesion changes rapidly, "
            "bleeds, becomes painful, or causes other symptoms."
        )
    }
}


def get_disease_information(disease_code: str):
    """Return user-facing information for a model prediction."""
    return DISEASE_INFORMATION.get(
        disease_code.lower(),
        {
            "name": disease_code,
            "short_description": (
                "The model returned a class for which no additional "
                "information is currently configured."
            ),
            "common_features": [],
            "care_guidance": [],
            "professional_care": (
                "Consider discussing the result with a qualified "
                "healthcare professional."
            )
        }
    )