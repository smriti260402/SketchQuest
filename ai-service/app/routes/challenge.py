from fastapi import APIRouter

from app.schemas.challenge import (
    EvaluateDrawingRequest,
    EvaluateDrawingResponse,
    GenerateChallengeRequest,
    GenerateChallengeResponse,
)
from app.services.mock_ai import evaluate_drawing, generate_challenge

router = APIRouter()


@router.post("/generate-challenge", response_model=GenerateChallengeResponse)
async def generate_challenge_endpoint(body: GenerateChallengeRequest):
    result = generate_challenge(body.difficulty, body.category)
    return GenerateChallengeResponse(**result)


@router.post("/evaluate-drawing", response_model=EvaluateDrawingResponse)
async def evaluate_drawing_endpoint(body: EvaluateDrawingRequest):
    result = evaluate_drawing(body.word, body.image_data)
    return EvaluateDrawingResponse(**result)
