from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas, database, ai_service

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="SignalBridge AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/predict-sign", response_model=schemas.PredictSignResponse)
def predict_sign(request: schemas.PredictSignRequest, db: Session = Depends(database.get_db)):
    result = ai_service.predict_sign_from_image(request.image)
    
    # Log the translation
    log = models.TranslationLog(
        input_type="sign",
        input_data="[base64 image hidden]",
        output_text=result["text"],
        confidence_score=result["confidence"]
    )
    db.add(log)
    db.commit()
    
    return result

@app.post("/speech-to-text", response_model=schemas.SpeechToTextResponse)
def process_speech(request: schemas.SpeechToTextRequest, db: Session = Depends(database.get_db)):
    text = ai_service.process_speech(request.audio)
    
    log = models.TranslationLog(
        input_type="speech",
        input_data="[audio data hidden]",
        output_text=text,
        confidence_score=1.0
    )
    db.add(log)
    db.commit()
    
    return {"text": text}

@app.post("/emergency", response_model=schemas.EmergencyEvent)
def trigger_emergency(request: schemas.EmergencyEventCreate, db: Session = Depends(database.get_db)):
    event = models.EmergencyEvent(phrase=request.phrase)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

@app.get("/history", response_model=List[schemas.TranslationLog])
def get_history(limit: int = 50, db: Session = Depends(database.get_db)):
    logs = db.query(models.TranslationLog).order_by(models.TranslationLog.timestamp.desc()).limit(limit).all()
    return logs
    
@app.get("/emergencies", response_model=List[schemas.EmergencyEvent])
def get_emergencies(limit: int = 50, db: Session = Depends(database.get_db)):
    events = db.query(models.EmergencyEvent).order_by(models.EmergencyEvent.timestamp.desc()).limit(limit).all()
    return events
