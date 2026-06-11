from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import health, predict
from app.services.model_loader import get_model

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    model, labels = get_model()
    if model is not None:
        print(f"Loaded CNN model with {len(labels)} classes")
    else:
        print("No checkpoint found — using fallback inference until model is trained")
    yield


app = FastAPI(
    title="SketchQuest Drawing Recognition Service",
    description="CNN-based QuickDraw sketch recognition",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(predict.router)
