"""
SignalBridge AI — Speech Router
POST /api/speech-to-text — Log speech transcription events.
"""

from fastapi import APIRouter
from datetime import datetime
from backend.models import SpeechToTextRequest, SpeechToTextResponse
from backend.database import log_translation

router = APIRouter(tags=["speech"])


@router.post("/speech-to-text", response_model=SpeechToTextResponse)
async def speech_to_text(req: SpeechToTextRequest):
    """
    Logs a speech-to-text transcription event.
    The actual speech recognition happens client-side via Web Speech API.
    """
    record_id = await log_translation(
        input_type="speech",
        input_text=req.text,
        output_text=req.text,
        confidence=req.confidence
    )

    return SpeechToTextResponse(
        id=record_id,
        text=req.text,
        confidence=req.confidence,
        timestamp=datetime.utcnow().isoformat()
    )
