"""
SignalBridge AI — AI Gateway Router & Copilot Assistant API
Provides production-grade endpoints for Copilot chat completions, slash commands,
structured intent parsing, gesture translation, 3D avatar keyframes, and gesture explanations.
"""

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
import json
import re

from backend.ai_gateway import (
    get_ai_gateway,
    AIGatewayRequest,
    AIGatewayResponse,
    Message
)

router = APIRouter(tags=["ai"])


# ── Schemas ──────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    messages: List[Message] = Field(..., description="Conversation history")
    system_prompt: Optional[str] = Field(None, description="Optional custom system prompt")
    temperature: Optional[float] = Field(0.7, ge=0.0, le=2.0)
    max_tokens: Optional[int] = Field(1000, ge=1, le=8192)
    language: Optional[str] = Field("en", description="Language code: 'en', 'ta', 'hi'")
    provider_override: Optional[str] = Field(None, description="Force a specific AI provider")
    stream: Optional[bool] = Field(False, description="Set True for Server-Sent Events / streaming response")


class CopilotResponse(BaseModel):
    message: str = Field(..., description="Main AI response message")
    text: str = Field(..., description="AI response text")
    actions: List[str] = Field(default_factory=lambda: ["Play Avatar", "Speak", "Translate"], description="Recommended quick actions")
    gesture_sequence: List[str] = Field(default_factory=list, description="Extracted sign gesture sequence for 3D avatar animation")
    intent: str = Field("general", description="Detected intent: 'translate', 'learn', 'avatar', 'emergency', 'explain', 'history', 'general'")
    gestures: List[str] = Field(default_factory=list, description="Extracted sign gesture keyframe tokens")
    card_type: Optional[str] = Field(None, description="Rich card type: 'gesture', 'learning', 'emergency', 'avatar'")
    card_data: Dict[str, Any] = Field(default_factory=dict, description="Structured card payload")
    provider: str
    model: str
    latency_ms: float
    fallback_used: bool



class TranslateRequest(BaseModel):
    text: str = Field(..., description="Sentence or gesture text to translate")
    target_language: str = Field("en", description="Target language code: 'en', 'ta', 'hi'")


class AvatarRequest(BaseModel):
    text: str = Field(..., description="Text sentence to map to 3D avatar animation keyframes")


class ExplainRequest(BaseModel):
    gesture: str = Field(..., description="Sign language gesture name to explain")


# ── Helper Intent Classifier ─────────────────────────────────────────────────

def parse_copilot_intent(user_input: str) -> Dict[str, Any]:
    """Parses slash commands and natural language intents for structured Copilot rendering."""
    clean_input = user_input.strip()

    # 1. Slash Command Parsing
    if clean_input.startswith("/translate"):
        target_text = clean_input.replace("/translate", "").strip() or "Help me"
        return {"intent": "translate", "arg": target_text}
    if clean_input.startswith("/learn"):
        target_text = clean_input.replace("/learn", "").strip() or "Hello"
        return {"intent": "learn", "arg": target_text}
    if clean_input.startswith("/avatar"):
        target_text = clean_input.replace("/avatar", "").strip() or "Thank You"
        return {"intent": "avatar", "arg": target_text}
    if clean_input.startswith("/emergency"):
        target_text = clean_input.replace("/emergency", "").strip() or "Need Doctor"
        return {"intent": "emergency", "arg": target_text}
    if clean_input.startswith("/explain"):
        target_text = clean_input.replace("/explain", "").strip() or "A"
        return {"intent": "explain", "arg": target_text}

    # 2. Natural Language Intent Detection
    lower = clean_input.lower()
    if any(k in lower for k in ["teach me", "how to sign", "learn sign", "how do i sign"]):
        arg = re.sub(r"(teach me|how to sign|learn sign|how do i sign)", "", lower, flags=re.IGNORECASE).strip() or clean_input
        return {"intent": "learn", "arg": arg.title()}
    if any(k in lower for k in ["emergency", "doctor", "ambulance", "police", "help"]):
        return {"intent": "emergency", "arg": clean_input}
    if any(k in lower for k in ["translate", "meaning in tamil", "meaning in hindi"]):
        return {"intent": "translate", "arg": clean_input}

    return {"intent": "general", "arg": clean_input}


# ── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/chat")
@router.post("/ai/chat")
async def chat_completion(req: ChatRequest):
    """
    Copilot AI Assistant Endpoint.
    Supports both JSON payload and streaming (text/event-stream) completions.
    """
    gateway = get_ai_gateway()
    last_user_msg = req.messages[-1].content if req.messages else ""
    intent_meta = parse_copilot_intent(last_user_msg)

    copilot_system_prompt = (
        "You are SignalBridge Copilot, an elite AI Accessibility Assistant specialized in Sign Language (ISL/ASL), "
        "Deaf-Hearing Communication, Emergency Dispatch, and Multi-language Translation.\n"
        "Provide helpful, concise, empathetic responses in GitHub Copilot/Markdown format.\n"
        "When explaining sign gestures, specify the key hand shapes and movements clearly."
    )

    gw_request = AIGatewayRequest(
        messages=req.messages,
        system_prompt=req.system_prompt or copilot_system_prompt,
        temperature=req.temperature or 0.7,
        max_tokens=req.max_tokens or 1000,
        language=req.language or "en",
    )

    if req.stream:
        async def event_generator():
            async for chunk in gateway.generate_stream(gw_request, provider_override=req.provider_override):
                yield f"data: {json.dumps({'text': chunk})}\n\n"
            yield "data: [DONE]\n\n"

        return StreamingResponse(event_generator(), media_type="text/event-stream")

    try:
        gw_response = await gateway.generate(gw_request, provider_override=req.provider_override)


        # Extract gesture tokens from response/input (e.g. words matching gesture vocabulary)
        supported_tokens = [
            "HELLO", "THANK YOU", "HELP", "DOCTOR", "EMERGENCY", "WATER", "FOOD", "YES", "NO", "PLEASE",
            "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"
        ]
        
        extracted_gestures = []
        words = re.findall(r"\b[A-Za-z]+\b", last_user_msg.upper() + " " + gw_response.text.upper())
        for w in words:
            if w in supported_tokens and w not in extracted_gestures:
                extracted_gestures.append(w)

        # Build Rich Card Data based on intent
        card_type = None
        card_data = {}

        if intent_meta["intent"] == "learn":
            card_type = "learning"
            card_data = {
                "phrase": intent_meta["arg"],
                "difficulty": "Beginner",
                "gestures": extracted_gestures or [intent_meta["arg"].upper()],
                "steps": [
                    "Form the primary hand shape clearly in front of chest.",
                    "Execute fluid motion towards the observer.",
                    "Maintain pleasant facial expression for non-manual marker context."
                ]
            }
        elif intent_meta["intent"] == "emergency":
            card_type = "emergency"
            card_data = {
                "phrase": intent_meta["arg"],
                "severity": "CRITICAL",
                "action": "Immediate Medical Alert",
                "gestures": ["HELP", "EMERGENCY", "DOCTOR"]
            }
        elif intent_meta["intent"] == "translate":
            card_type = "gesture"
            card_data = {
                "source_text": intent_meta["arg"],
                "gestures": extracted_gestures or ["HELP"],
                "languages": {"en": intent_meta["arg"], "ta": "உதவி தேவை", "hi": "मदद चाहिए"}
            }

        # Log AI Request to SQLite Analytics
        from backend.database import log_analytics_event
        top_gesture = extracted_gestures[0] if extracted_gestures else intent_meta.get("arg", "HELLO")
        await log_analytics_event(event_type="ai_request", gesture_name=top_gesture, confidence=0.98, latency_ms=gw_response.latency_ms)

        return CopilotResponse(
            message=gw_response.text,
            text=gw_response.text,
            actions=["Play Avatar", "Speak", "Translate"],
            gesture_sequence=extracted_gestures or ["HELLO"],
            intent=intent_meta["intent"],
            gestures=extracted_gestures,
            card_type=card_type,
            card_data=card_data,
            provider=gw_response.provider,
            model=gw_response.model,
            latency_ms=gw_response.latency_ms,
            fallback_used=gw_response.fallback_used
        )


    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Copilot processing failed: {exc}")


@router.post("/translate")
@router.post("/api/translate")
async def translate_text(req: TranslateRequest):
    """Dedicated translation endpoint for speech & sign mapping."""
    gateway = get_ai_gateway()
    prompt = f"Translate the following text into target language '{req.target_language}': '{req.text}'. Return clear translation."
    gw_req = AIGatewayRequest(messages=[Message(role="user", content=prompt)], language=req.target_language)
    resp = await gateway.generate(gw_req)
    return {"original": req.text, "translated": resp.text, "language": req.target_language, "provider": resp.provider}


@router.post("/avatar")
@router.post("/api/avatar")
async def get_avatar_keyframes(req: AvatarRequest):
    """Generates keyframe sequence instructions for 3D avatar animation."""
    words = [w.upper() for w in re.findall(r"\b[A-Za-z]+\b", req.text)]
    return {
        "text": req.text,
        "sequence": words,
        "duration_sec": len(words) * 1.2,
        "status": "ready"
    }


@router.post("/explain")
@router.post("/api/explain")
async def explain_gesture(req: ExplainRequest):
    """Explains a sign language gesture, landmarks, and usage context."""
    gateway = get_ai_gateway()
    prompt = f"Explain the sign language gesture '{req.gesture}'. Describe hand shape, wrist orientation, motion curve, and practical usage."
    gw_req = AIGatewayRequest(messages=[Message(role="user", content=prompt)])
    resp = await gateway.generate(gw_req)
    return {"gesture": req.gesture, "explanation": resp.text, "provider": resp.provider}


@router.get("/ai/providers")
async def list_providers():
    """List all registered AI Gateway providers, configuration status, primary, and fallback chain settings."""
    gateway = get_ai_gateway()
    return {
        "primary_provider": gateway.primary_provider_name,
        "fallback_providers": gateway.fallback_provider_names,
        "max_retries": gateway.max_retries,
        "providers": gateway.list_providers()
    }
