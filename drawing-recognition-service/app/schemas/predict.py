from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    image: str
    expectedWord: str | None = None


class PredictionItem(BaseModel):
    label: str
    confidence: float


class PredictResponse(BaseModel):
    prediction: str
    confidence: float
    topPredictions: list[PredictionItem]
    source: str = "cnn"
    success: bool = True


class EvaluateRequest(BaseModel):
    expectedWord: str
    image: str
    difficulty: str = "medium"


class EvaluateResponse(BaseModel):
    prediction: str
    confidence: float
    topPredictions: list[PredictionItem]
    passed: bool
    score: int
    threshold: float
    wordMatch: bool
    source: str
    success: bool = True
