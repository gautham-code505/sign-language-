"""
SignalBridge AI — Pydantic Models
Request/Response schemas for all API endpoints.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ── Translation ──────────────────────────────────────────

class PredictSignRequest(BaseModel):
    gesture: str = Field(..., description="Detected gesture name")
    confidence: float = Field(0.0, ge=0.0, le=1.0, description="Detection confidence score")
    landmarks: Optional[list] = Field(None, description="Hand landmark data")


class PredictSignResponse(BaseModel):
    id: int
    gesture: str
    text: str
    confidence: float
    timestamp: str


class SpeechToTextRequest(BaseModel):
    text: str = Field(..., description="Transcribed speech text")
    confidence: float = Field(0.0, ge=0.0, le=1.0)


class SpeechToTextResponse(BaseModel):
    id: int
    text: str
    confidence: float
    timestamp: str


# ── Emergency ────────────────────────────────────────────

class EmergencyRequest(BaseModel):
    phrase: str = Field(..., description="Emergency phrase")
    severity: str = Field("high", description="Severity level: low, medium, high, critical")


class EmergencyResponse(BaseModel):
    id: int
    phrase: str
    severity: str
    timestamp: str
    message: str


class EmergencyEvent(BaseModel):
    id: int
    phrase: str
    severity: str
    resolved: int
    timestamp: str


# ── History ──────────────────────────────────────────────

class TranslationLog(BaseModel):
    id: int
    input_type: str
    input_text: str
    output_text: str
    confidence: float
    timestamp: str


class HistoryResponse(BaseModel):
    items: List[TranslationLog]
    total: int
    limit: int
    offset: int


# ── Dashboard ────────────────────────────────────────────

class StatsResponse(BaseModel):
    total_translations: int
    total_emergencies: int
    avg_confidence: float
    total_sessions: int
    breakdown: dict
    recent: list
    ai_requests: Optional[int] = 0
    gesture_predictions: Optional[int] = 0
    speech_requests: Optional[int] = 0
    accuracy_percent: Optional[str] = "95%"
    recognition_speed: Optional[str] = "42ms"
    avg_latency_ms: Optional[float] = 42.0
    most_used: Optional[list] = Field(default_factory=list)
    daily_usage: Optional[list] = Field(default_factory=list)
    confidence_distribution: Optional[list] = Field(default_factory=list)



# ── Settings ─────────────────────────────────────────────

class SettingsUpdate(BaseModel):
    language: Optional[str] = None
    speech_language: Optional[str] = None
    avatar_style: Optional[str] = None
    font_size: Optional[int] = Field(None, ge=12, le=48)
    speech_rate: Optional[float] = Field(None, ge=0.5, le=3.0)
    high_contrast: Optional[int] = Field(None, ge=0, le=1)
    auto_speak: Optional[int] = Field(None, ge=0, le=1)


class SettingsResponse(BaseModel):
    language: str
    speech_language: str
    avatar_style: str
    font_size: int
    speech_rate: float
    high_contrast: int
    auto_speak: int

# ── Studio ───────────────────────────────────────────────

class SaveDatasetRequest(BaseModel):
    name: str
    data: str

class DatasetResponse(BaseModel):
    name: str
    created_at: str

class DatasetDataResponse(BaseModel):
    data: str


# ── Health ───────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    version: str
    database: str
