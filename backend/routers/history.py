"""
SignalBridge AI — History Router
GET /api/history — Retrieve paginated translation history.
GET /api/stats  — Retrieve dashboard statistics.
GET /api/settings — Get user settings.
PUT /api/settings — Update user settings.
"""

from fastapi import APIRouter, Query
from backend.models import (
    HistoryResponse, TranslationLog, StatsResponse,
    SettingsUpdate, SettingsResponse
)
from backend.database import (
    get_translation_history, get_stats,
    get_settings, update_settings
)

router = APIRouter(tags=["history"])


@router.get("/history", response_model=HistoryResponse)
async def translation_history(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0)
):
    """Get paginated translation history."""
    items, total = await get_translation_history(limit=limit, offset=offset)
    return HistoryResponse(
        items=[
            TranslationLog(
                id=item["id"],
                input_type=item["input_type"],
                input_text=item["input_text"],
                output_text=item["output_text"],
                confidence=item["confidence"],
                timestamp=str(item["timestamp"])
            )
            for item in items
        ],
        total=total,
        limit=limit,
        offset=offset
    )


@router.get("/stats", response_model=StatsResponse)
async def dashboard_stats():
    """Get dashboard statistics."""
    stats = await get_stats()
    return StatsResponse(**stats)


@router.get("/settings", response_model=SettingsResponse)
async def read_settings():
    """Get user settings."""
    settings = await get_settings()
    if settings:
        return SettingsResponse(
            language=settings.get("language", "en"),
            speech_language=settings.get("speech_language", "en-US"),
            avatar_style=settings.get("avatar_style", "realistic"),
            font_size=settings.get("font_size", 18),
            speech_rate=settings.get("speech_rate", 1.0),
            high_contrast=settings.get("high_contrast", 0),
            auto_speak=settings.get("auto_speak", 1)
        )
    return SettingsResponse(
        language="en", speech_language="en-US", avatar_style="realistic", 
        font_size=18, speech_rate=1.0, high_contrast=0, auto_speak=1
    )


@router.put("/settings", response_model=SettingsResponse)
async def save_settings(req: SettingsUpdate):
    """Update user settings."""
    update_data = req.model_dump(exclude_none=True)
    if update_data:
        await update_settings(**update_data)
    return await read_settings()
