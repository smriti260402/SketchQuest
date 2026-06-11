from pydantic import BaseModel, Field


class PlayerHistory(BaseModel):
    completedWords: list[str] = Field(default_factory=list)
    failedWords: list[str] = Field(default_factory=list)
    excludeWords: list[str] = Field(default_factory=list)
    hintUsageRate: float = 0.3
    accuracy: float = 0.75
    winRate: float = 0.75


class GenerateChallengeRequest(BaseModel):
    playerLevel: int = 1
    difficulty: str | None = None
    playerHistory: PlayerHistory = Field(default_factory=PlayerHistory)
    userId: str | None = None
    levelId: str | None = None


class GenerateChallengeResponse(BaseModel):
    challengeId: str
    word: str
    clue: str
    hint1: str
    hint2: str
    hint3: str
    difficulty: str
    source: str = "ai"


class DifficultyRequest(BaseModel):
    playerLevel: int = 1
    accuracy: float = 0.75
    winRate: float = 0.75
    hintUsage: float = 0.3


class DifficultyResponse(BaseModel):
    difficulty: str


class FeedbackRequest(BaseModel):
    expectedWord: str
    predictedWord: str
    confidence: float = 0.5


class FeedbackResponse(BaseModel):
    feedback: str
    source: str = "ai"


class EvaluateDrawingRequest(BaseModel):
    word: str
    image_data: str | None = None


class EvaluateDrawingResponse(BaseModel):
    recognized: str
    confidence: float
    correct: bool
    feedback: str
