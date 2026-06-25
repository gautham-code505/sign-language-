"""
SignalBridge AI — Predictions Router
POST /api/predict-sign — Log sign language detection results.
"""

from fastapi import APIRouter
from datetime import datetime
from backend.models import PredictSignRequest, PredictSignResponse
from backend.database import log_translation

router = APIRouter(tags=["predictions"])


@router.post("/predict-sign", response_model=PredictSignResponse)
async def predict_sign(req: PredictSignRequest):
    """
    Receives a detected gesture from the client-side MediaPipe model,
    logs the translation, and returns the result.
    """
    output_text = req.gesture  # The gesture name IS the output text
    
    record_id = await log_translation(
        input_type="sign",
        input_text=f"Sign gesture: {req.gesture}",
        output_text=output_text,
        confidence=req.confidence
    )

    return PredictSignResponse(
        id=record_id,
        gesture=req.gesture,
        text=output_text,
        confidence=req.confidence,
        timestamp=datetime.utcnow().isoformat()
    )
