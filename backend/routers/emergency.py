"""
SignalBridge AI — Emergency Router
POST /api/emergency — Log emergency events.
GET  /api/emergency/history — Retrieve emergency history.
"""

from fastapi import APIRouter
from datetime import datetime
from typing import List
from backend.models import EmergencyRequest, EmergencyResponse, EmergencyEvent
from backend.database import log_emergency, get_emergency_history

router = APIRouter(tags=["emergency"])


@router.post("/emergency", response_model=EmergencyResponse)
async def create_emergency(req: EmergencyRequest):
    """Log an emergency event."""
    record_id = await log_emergency(
        phrase=req.phrase,
        severity=req.severity
    )

    return EmergencyResponse(
        id=record_id,
        phrase=req.phrase,
        severity=req.severity,
        timestamp=datetime.utcnow().isoformat(),
        message=f"🚨 Emergency alert logged: {req.phrase}"
    )


@router.get("/emergency/history", response_model=List[EmergencyEvent])
async def emergency_history(limit: int = 20):
    """Get recent emergency events."""
    events = await get_emergency_history(limit=limit)
    return [
        EmergencyEvent(
            id=e["id"],
            phrase=e["phrase"],
            severity=e["severity"],
            resolved=e["resolved"],
            timestamp=str(e["timestamp"])
        )
        for e in events
    ]
