from fastapi import APIRouter

from app.services.model_loader import is_model_loaded

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "drawing-recognition-service",
        "model_loaded": is_model_loaded(),
    }
