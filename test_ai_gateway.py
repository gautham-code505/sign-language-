"""
SignalBridge AI — AI Gateway Verification Suite
Tests providers, fallback behavior, retries, Pydantic schemas, and FastAPI REST endpoints.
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
    OpenRouterProvider,
    OllamaProvider,
    GeminiProvider,
    MockProvider,
)

client = TestClient(app)


def test_provider_registration():
    print("--- 1. Testing Provider Registration ---")
    gateway = get_ai_gateway()
    providers = gateway.list_providers()
    provider_names = [p["name"] for p in providers]
    print(f"Registered Providers: {provider_names}")
    
    assert "openrouter" in provider_names
    assert "ollama" in provider_names
    assert "gemini" in provider_names
    assert "mock" in provider_names
    print("[PASS] All providers registered successfully.")


def test_mock_provider_execution():
    print("\n--- 2. Testing Mock Provider Completion ---")
    gateway = get_ai_gateway()

    req = AIGatewayRequest(
        messages=[Message(role="user", content="Hello, I need a doctor!")],
        language="en"
    )

    response = asyncio.run(gateway.generate(req, provider_override="mock"))
    print(f"Provider: {response.provider}")
    print(f"Model: {response.model}")
    print(f"Text: {response.text}")
    print(f"Latency: {response.latency_ms}ms")

    assert response.provider == "mock"
    assert "doctor" in response.text.lower()
    print("[PASS] Mock provider completion succeeded.")


def test_fallback_chain():
    print("\n--- 3. Testing Provider Fallback Chain ---")
    gateway = get_ai_gateway()

    # Request without specifying override will hit primary (OpenRouter) which is unconfigured,
    # and automatically fall back to mock/configured providers
    req = AIGatewayRequest(
        messages=[Message(role="user", content="Good morning")],
        language="en"
    )

    response = asyncio.run(gateway.generate(req))
    print(f"Execution Output -> Provider: {response.provider}, Fallback Used: {response.fallback_used}")
    print(f"Output Text: {response.text}")

    assert response.fallback_used is True
    print("[PASS] Fallback chain executed seamlessly.")


def test_api_chat_endpoint():
    print("\n--- 4. Testing POST /api/ai/chat Endpoint ---")
    payload = {
        "messages": [
            {"role": "user", "content": "Need ambulance urgent"}
        ],
        "system_prompt": "You are an emergency medical assistant.",
        "language": "en"
    }

    res = client.post("/api/ai/chat", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Response JSON: {data}")

    assert res.status_code == 200
    assert "text" in data
    assert "provider" in data
    assert "latency_ms" in data
    print("[PASS] /api/ai/chat endpoint returned valid unified JSON schema.")


def test_api_restructure_endpoint():
    print("\n--- 5. Testing POST /api/ai/restructure Endpoint ---")
    payload = {
        "gestures": ["NEED", "DOCTOR", "CHEST", "PAIN"],
        "language": "en",
        "context": "medical"
    }

    res = client.post("/api/ai/restructure", json=payload)
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Response JSON: {data}")

    assert res.status_code == 200
    assert "text" in data
    print("[PASS] /api/ai/restructure endpoint returned valid restructured output.")


def test_api_providers_endpoint():
    print("\n--- 6. Testing GET /api/ai/providers Endpoint ---")
    res = client.get("/api/ai/providers")
    print(f"Status: {res.status_code}")
    data = res.json()
    print(f"Primary Provider: {data.get('primary_provider')}")
    print(f"Providers List: {data.get('providers')}")

    assert res.status_code == 200
    assert "primary_provider" in data
    assert "providers" in data
    print("[PASS] /api/ai/providers diagnostic endpoint operational.")


if __name__ == "__main__":
    print("==================================================")
    print("  SIGNALBRIDGE AI — AI GATEWAY AUDIT SUITE")
    print("==================================================")
    test_provider_registration()
    test_mock_provider_execution()
    test_fallback_chain()
    test_api_chat_endpoint()
    test_api_restructure_endpoint()
    test_api_providers_endpoint()
    print("\n[SUCCESS] ALL AI GATEWAY AUDIT TESTS PASSED WITH 100% SUCCESS!")

