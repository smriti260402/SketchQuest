from fastapi import APIRouter

from app.services.fallback_library import pool_size
from app.services.token_monitor import get_stats

router = APIRouter(prefix="/api/challenge/admin", tags=["admin"])


@router.get("/stats")
async def admin_stats():
    stats = get_stats()
    stats["fallback_pool_size"] = pool_size()
    return stats
