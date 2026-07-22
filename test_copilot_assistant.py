"""
SignalBridge AI — Copilot Assistant & Multi-Provider Verification Suite
Tests Groq, DeepSeek, OpenRouter, Ollama, Gemini, Mock providers, slash commands,
structured rich cards, and REST endpoints (/api/chat, /api/translate, /api/avatar, /api/explain).
"""

import sys
import asyncio
import os
from fastapi.testclient import TestClient

from backend.main import app
from backend.ai_gateway import (
    get_ai_gateway,
    AIGatewayRequest,
    Message,
)

client = TestClient(app)


def test_registered_providers():
    print("--- 1. Testing Registered Providers & Gateway ---")
    gateway = get_ai_gateway()
    providers = gateway.list_providers()
    provider_names = [p["name"] for p in providers]
    print(f"Registered Providers: {provider_names}")

    assert "groq" in provider_names
    assert "deepseek" in provider_names
    assert "openrouter" in provider_names
    assert "ollama" in provider_names
    assert "gemini" in provider_names
    assert "mock" in provider_names
    print("[PASS] All 6 AI providers registered in Gateway.")


def test_copilot_chat_slash_learn():
    print("\n--- 2. Testing POST /api/chat with /learn Command ---")
    payload = {
        "messages": [
            {"role": "user", "content": "/learn Hello"}
        ],
        "language": "en"
    }

    res = client.post("/api/chat", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Intent: {data.get('intent')}, Card Type: {data.get('card_type')}, Gestures: {data.get('gestures')}")

    assert res.status_code == 200
    assert data.get("intent") == "learn"
    assert data.get("card_type") == "learning"
    print("[PASS] Copilot slash command '/learn' generated structured Learning Card.")


def test_copilot_chat_slash_emergency():
    print("\n--- 3. Testing POST /api/chat with /emergency Command ---")
    payload = {
        "messages": [
            {"role": "user", "content": "/emergency Need Ambulance"}
        ],
        "language": "en"
    }

    res = client.post("/api/chat", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Intent: {data.get('intent')}, Card Type: {data.get('card_type')}")

    assert res.status_code == 200
    assert data.get("intent") == "emergency"
    assert data.get("card_type") == "emergency"
    print("[PASS] Copilot slash command '/emergency' generated structured Emergency Card.")


def test_dedicated_translate_endpoint():
    print("\n--- 4. Testing POST /api/translate Endpoint ---")
    payload = {
        "text": "I need help",
        "target_language": "ta"
    }

    res = client.post("/api/translate", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print("Original:", data.get("original"))
    print("Language:", data.get("language"))

    assert res.status_code == 200
    assert "translated" in data
    print("[PASS] /api/translate endpoint operational.")



def test_avatar_keyframes_endpoint():
    print("\n--- 5. Testing POST /api/avatar Keyframes Endpoint ---")
    payload = {
        "text": "Hello Need Doctor"
    }

    res = client.post("/api/avatar", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Sequence: {data.get('sequence')}, Duration: {data.get('duration_sec')}s")

    assert res.status_code == 200
    assert "sequence" in data
    assert "HELLO" in data.get("sequence")
    print("[PASS] /api/avatar endpoint returned 3D keyframe sequence.")


def test_explain_gesture_endpoint():
    print("\n--- 6. Testing POST /api/explain Gesture Endpoint ---")
    payload = {
        "gesture": "HELP"
    }

    res = client.post("/api/explain", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Gesture: {data.get('gesture')}, Provider: {data.get('provider')}")

    assert res.status_code == 200
    assert data.get("gesture") == "HELP"
    print("[PASS] /api/explain endpoint operational.")


if __name__ == "__main__":
    print("==================================================")
    print("  SIGNALBRIDGE COPILOT & GATEWAY AUDIT SUITE")
    print("==================================================")
    test_registered_providers()
    test_copilot_chat_slash_learn()
    test_copilot_chat_slash_emergency()
    test_dedicated_translate_endpoint()
    test_avatar_keyframes_endpoint()
    test_explain_gesture_endpoint()
    print("\n[SUCCESS] ALL COPILOT & MULTI-PROVIDER TESTS PASSED WITH 100% SUCCESS!")
