from fastapi import APIRouter, HTTPException

from app.schemas.predict import (
    EvaluateRequest,
    EvaluateResponse,
    PredictRequest,
    PredictResponse,
)
from app.services.evaluate_service import evaluate
from app.services.model_loader import is_model_loaded
from app.services.predict_service import predict
from app.utils.image_preprocess import has_drawable_content

router = APIRouter(prefix="/api", tags=["recognition"])


@router.post("/predict", response_model=PredictResponse)
async def predict_endpoint(body: PredictRequest):
    if not body.image:
        raise HTTPException(status_code=400, detail="image is required")
    try:
        if not has_drawable_content(body.image, min_ink_ratio=0.005):
            return PredictResponse(
                prediction="blank",
                confidence=0.0,
                topPredictions=[],
                source="empty",
                success=True,
            )
        result = predict(body.image, body.expectedWord)
        return PredictResponse(**result, success=True)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        return PredictResponse(
            prediction="unknown",
            confidence=0.0,
            topPredictions=[],
            source="error",
            success=False,
        )


@router.post("/evaluate", response_model=EvaluateResponse)
async def evaluate_endpoint(body: EvaluateRequest):
    if not body.image or not body.expectedWord:
        raise HTTPException(status_code=400, detail="image and expectedWord required")
    try:
        result = evaluate(body.image, body.expectedWord, body.difficulty)
        return EvaluateResponse(**result, success=True)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception:
        return EvaluateResponse(
            prediction="unknown",
            confidence=0.0,
            topPredictions=[],
            passed=False,
            score=0,
            threshold=0.75,
            wordMatch=False,
            source="error",
            success=False,
        )


@router.get("/model/status")
async def model_status():
    from app.services.predict_service import get_inference_stats

    return {
        "model_loaded": is_model_loaded(),
        **get_inference_stats(),
    }
