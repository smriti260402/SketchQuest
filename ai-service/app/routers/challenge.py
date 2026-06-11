from fastapi import APIRouter

from app.schemas.challenge import (
    DifficultyRequest,
    DifficultyResponse,
    EvaluateDrawingRequest,
    EvaluateDrawingResponse,
    FeedbackRequest,
    FeedbackResponse,
    GenerateChallengeRequest,
    GenerateChallengeResponse,
)
from app.services.cache_service import cache_key, get, set
from app.services.challenge_generator import generate_challenge
from app.services.difficulty_engine import recommend_difficulty
from app.services.feedback_generator import generate_feedback
from app.services.mock_ai import evaluate_drawing

router = APIRouter(prefix="/api/challenge", tags=["challenge"])


@router.post("/generate", response_model=GenerateChallengeResponse)
async def generate_challenge_endpoint(body: GenerateChallengeRequest):
    key = None
    if body.userId and body.levelId:
        key = cache_key(body.userId, body.levelId)
        cached = get(key)
        if cached:
            return GenerateChallengeResponse(**cached)

    result = generate_challenge(
        player_level=body.playerLevel,
        difficulty=body.difficulty,
        player_history=body.playerHistory.model_dump(),
    )

    if key:
        set(key, result)

    return GenerateChallengeResponse(**result)


@router.post("/difficulty", response_model=DifficultyResponse)
async def difficulty_endpoint(body: DifficultyRequest):
    diff = recommend_difficulty(
        body.playerLevel,
        accuracy=body.accuracy,
        win_rate=body.winRate,
        hint_usage=body.hintUsage,
    )
    return DifficultyResponse(difficulty=diff)


@router.post("/feedback", response_model=FeedbackResponse)
async def feedback_endpoint(body: FeedbackRequest):
    result = generate_feedback(
        body.expectedWord, body.predictedWord, body.confidence
    )
    return FeedbackResponse(**result)


@router.post("/evaluate-drawing", response_model=EvaluateDrawingResponse)
async def evaluate_drawing_endpoint(body: EvaluateDrawingRequest):
    result = evaluate_drawing(body.word, body.image_data)
    return EvaluateDrawingResponse(**result)
