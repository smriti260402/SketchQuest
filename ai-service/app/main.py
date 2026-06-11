from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import admin, challenge, health

load_dotenv()

app = FastAPI(
    title="SketchQuest Challenge AI Service",
    description="Dynamic AI challenge generation, difficulty engine, and feedback",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(challenge.router)
app.include_router(admin.router)
