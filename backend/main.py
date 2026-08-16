from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.auth import router as auth_router
from api.image import router as image_router
from api.patient import router as patient_router
from api.chatbot import router as chatbot_router


app = FastAPI(
    title="MedAI API",
    description="AI Based Skin Disease Detection and Patient Engagement System",
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# API ROUTES
# ============================================================

app.include_router(auth_router)
app.include_router(image_router)
app.include_router(patient_router)
app.include_router(chatbot_router)


# ============================================================
# ROOT
# ============================================================

@app.get("/")
def root():
    return {
        "message": "MedAI API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }