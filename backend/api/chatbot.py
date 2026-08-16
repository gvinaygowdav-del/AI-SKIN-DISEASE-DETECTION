from fastapi import APIRouter
from pydantic import BaseModel


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    prefix="/chat",
    tags=["AI Chatbot"]
)


# ============================================================
# REQUEST / RESPONSE MODELS
# ============================================================

class ChatRequest(BaseModel):
    message: str
    prediction: str | None = None
    confidence: float | None = None


class ChatResponse(BaseModel):
    response: str


# ============================================================
# DISEASE INFORMATION
# ============================================================

DISEASE_INFO = {

    "nv": {
        "name": "Melanocytic Nevus",
        "description":
            "A melanocytic nevus is commonly known as a mole. "
            "It is usually a benign skin lesion.",
        "advice":
            "Monitor it for changes in size, shape, color, "
            "or appearance."
    },

    "akiec": {
        "name": "Actinic Keratosis",
        "description":
            "Actinic keratosis is a rough, scaly skin lesion "
            "often caused by long-term sun exposure.",
        "advice":
            "Use sun protection and consider a dermatologist "
            "evaluation for persistent or changing lesions."
    },

    "bcc": {
        "name": "Basal Cell Carcinoma",
        "description":
            "Basal cell carcinoma is a common type of skin cancer "
            "that usually develops on sun-exposed skin.",
        "advice":
            "A dermatologist should evaluate the lesion for "
            "proper diagnosis and treatment."
    },

    "bkl": {
        "name": "Benign Keratosis",
        "description":
            "Benign keratosis refers to common non-cancerous "
            "skin growths.",
        "advice":
            "Monitor the lesion and consult a dermatologist "
            "if it changes or becomes concerning."
    },

    "df": {
        "name": "Dermatofibroma",
        "description":
            "A dermatofibroma is a common benign skin growth "
            "that often appears as a small firm bump.",
        "advice":
            "Usually it is harmless, but a dermatologist should "
            "evaluate lesions that change or become painful."
    },

    "mel": {
        "name": "Melanoma",
        "description":
            "Melanoma is a serious type of skin cancer involving "
            "pigment-producing cells.",
        "advice":
            "A suspected melanoma should be evaluated promptly "
            "by a qualified dermatologist or medical professional."
    },

    "vasc": {
        "name": "Vascular Lesion",
        "description":
            "A vascular lesion involves blood vessels in the skin.",
        "advice":
            "A dermatologist can determine the exact type "
            "and whether treatment is required."
    }
}


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def get_disease(prediction: str | None):

    if not prediction:
        return None

    prediction = prediction.lower().strip()

    return DISEASE_INFO.get(prediction)


def confidence_text(confidence: float | None):

    if confidence is None:
        return ""

    return f"{confidence:.2f}%"


# ============================================================
# CHATBOT
# ============================================================

@router.post(
    "/",
    response_model=ChatResponse
)
async def chatbot(request: ChatRequest):

    message = request.message.lower().strip()

    # --------------------------------------------------------
    # Empty message
    # --------------------------------------------------------

    if not message:
        return {
            "response": "Please enter a question."
        }


    # --------------------------------------------------------
    # Current prediction
    # --------------------------------------------------------

    prediction = (
        request.prediction.lower().strip()
        if request.prediction
        else None
    )

    confidence = request.confidence

    disease = get_disease(prediction)


    # --------------------------------------------------------
    # Greeting
    # --------------------------------------------------------

    greeting_words = {
        "hello",
        "hi",
        "hey",
        "hii",
        "hiii"
    }

    if any(
        word in message.split()
        for word in greeting_words
    ):

        response = (
            "Hello! I'm MedAI Assistant. "
            "I can help you understand your skin scan, "
            "prediction, confidence score, common skin conditions, "
            "and general skin-care information."
        )


    # --------------------------------------------------------
    # What does my prediction mean?
    # --------------------------------------------------------

    elif (
        "what does my prediction mean" in message
        or "what is my prediction" in message
        or "explain my prediction" in message
        or "explain my result" in message
        or "what is my result" in message
        or "my scan result" in message
    ):

        if disease:

            confidence_part = ""

            if confidence is not None:
                confidence_part = (
                    f" The model confidence score is "
                    f"{confidence:.2f}%."
                )

            response = (
                f"Your MedAI prediction is "
                f"{disease['name']}.{confidence_part} "
                f"{disease['description']} "
                f"{disease['advice']} "
                "Remember that an AI prediction does not "
                "replace a professional medical diagnosis."
            )

        else:

            response = (
                "I don't have a current skin prediction. "
                "Please upload and analyze a skin image first."
            )


    # --------------------------------------------------------
    # Confidence
    # --------------------------------------------------------

    elif any(
        word in message
        for word in [
            "confidence",
            "confidence score",
            "accuracy",
            "certain",
            "sure"
        ]
    ):

        if (
            disease is not None
            and confidence is not None
        ):

            response = (
                f"MedAI predicted {disease['name']} "
                f"with a confidence score of "
                f"{confidence:.2f}%. "
                "This score indicates the model's confidence "
                "in its prediction. It does not guarantee "
                "a medical diagnosis."
            )

        else:

            response = (
                "I don't have a current prediction and "
                "confidence score. Upload and analyze a "
                "skin image first."
            )


    # --------------------------------------------------------
    # Disease / condition
    # --------------------------------------------------------

    elif any(
        phrase in message
        for phrase in [
            "what disease",
            "which disease",
            "what condition",
            "which condition",
            "what did i get",
            "what is detected",
            "what was detected"
        ]
    ):

        if disease:

            confidence_part = ""

            if confidence is not None:
                confidence_part = (
                    f" The confidence score is "
                    f"{confidence:.2f}%."
                )

            response = (
                f"The current MedAI prediction is "
                f"{disease['name']}.{confidence_part} "
                f"{disease['description']}"
            )

        else:

            response = (
                "There is no current skin prediction. "
                "Please upload and analyze an image first."
            )


    # --------------------------------------------------------
    # Skin care
    # --------------------------------------------------------

    elif (
        "skin care" in message
        or "skincare" in message
        or (
            "skin" in message
            and "care" in message
        )
    ):

        response = (
            "For general skin care, keep your skin clean, "
            "use sunscreen during the day, avoid picking "
            "or irritating skin lesions, and maintain a "
            "consistent gentle skin-care routine."
        )


    # --------------------------------------------------------
    # Acne
    # --------------------------------------------------------

    elif any(
        word in message
        for word in [
            "acne",
            "pimple",
            "pimples"
        ]
    ):

        response = (
            "Acne can be influenced by oil production, "
            "blocked pores, bacteria, and hormonal changes. "
            "Avoid squeezing pimples and keep your skin-care "
            "routine gentle."
        )


    # --------------------------------------------------------
    # Mole / Nevus
    # --------------------------------------------------------

    elif any(
        word in message
        for word in [
            "mole",
            "nevus"
        ]
    ):

        response = (
            "A melanocytic nevus is commonly known as a mole. "
            "It is usually benign. Monitor it for changes "
            "in size, shape, color, or appearance."
        )


    # --------------------------------------------------------
    # Cancer / dangerous
    # --------------------------------------------------------

    elif any(
        word in message
        for word in [
            "dangerous",
            "cancer",
            "serious",
            "malignant"
        ]
    ):

        response = (
            "An AI prediction cannot confirm whether a skin "
            "lesion is cancerous or dangerous. If a lesion "
            "changes rapidly, bleeds, itches persistently, "
            "becomes painful, or looks unusual, consult a "
            "qualified medical professional."
        )


    # --------------------------------------------------------
    # Doctor / dermatologist
    # --------------------------------------------------------

    elif any(
        word in message
        for word in [
            "doctor",
            "dermatologist",
            "specialist"
        ]
    ):

        response = (
            "A dermatologist specializes in diagnosing and "
            "treating skin conditions. Consider consulting "
            "one if you have a persistent, changing, painful, "
            "bleeding, or concerning skin lesion."
        )


    # --------------------------------------------------------
    # Current prediction / result
    # --------------------------------------------------------

    elif (
        "prediction" in message
        or "result" in message
        or "scan" in message
    ):

        if disease:

            response = (
                f"Your current MedAI prediction is "
                f"{disease['name']}."
            )

            if confidence is not None:

                response += (
                    f" The model confidence score is "
                    f"{confidence:.2f}%."
                )

            response += (
                " This result is for informational purposes "
                "and does not replace professional medical "
                "diagnosis."
            )

        else:

            response = (
                "You don't have a current prediction available. "
                "Upload and analyze a skin image first."
            )


    # --------------------------------------------------------
    # Default
    # --------------------------------------------------------

    else:

        response = (
            "I can help you understand your current skin "
            "prediction, confidence score, common skin "
            "conditions, general skin care, and when you "
            "should consider consulting a dermatologist."
        )


    return {
        "response": response
    }