from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class TranslationLogBase(BaseModel):
    input_type: str
    input_data: str
    output_text: str
    confidence_score: float

class TranslationLogCreate(TranslationLogBase):
    pass

class TranslationLog(TranslationLogBase):
    id: int
    timestamp: datetime
    user_id: Optional[int] = None

    class Config:
        from_attributes = True # updated for pydantic v2

class EmergencyEventBase(BaseModel):
    phrase: str

class EmergencyEventCreate(EmergencyEventBase):
    pass

class EmergencyEvent(EmergencyEventBase):
    id: int
    timestamp: datetime
    user_id: Optional[int] = None

    class Config:
        from_attributes = True

class PredictSignRequest(BaseModel):
    image: str # base64 encoded image string

class PredictSignResponse(BaseModel):
    text: str
    confidence: float
    
class SpeechToTextRequest(BaseModel):
    audio: str # base64 or text for fallback

class SpeechToTextResponse(BaseModel):
    text: str
