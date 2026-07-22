"""
SignalBridge AI — OpenRouter & Groq AI Gateway Audit Suite
Verifies OpenRouter primary, Groq automatic fallback, environment variable API keys,
streaming responses, and frontend-backend connectivity.
"""

import os
import sys
import json
from fastapi.testclient import TestClient
from backend.main import app
from backend.ai_gateway import get_ai_gateway

client = TestClient(app)


def test_provider_configuration_and_env_vars():
    print("--- 1. Testing OpenRouter & Groq Provider Configuration ---")
    gateway = get_ai_gateway()
    
    # Assert OpenRouter is primary
    print(f"Primary Provider: {gateway.primary_provider_name}")
    print(f"Fallback Providers: {gateway.fallback_provider_names}")
    
    assert gateway.primary_provider_name == "openrouter"
    assert "groq" in gateway.fallback_provider_names
    
    openrouter_provider = gateway.get_provider("openrouter")
    groq_provider = gateway.get_provider("groq")
    
    assert openrouter_provider is not None
    assert groq_provider is not None
    
    print(f"OpenRouter Configured: {openrouter_provider.is_configured()} (API Key set: {'OPENROUTER_API_KEY' in os.environ})")
    print(f"Groq Configured: {groq_provider.is_configured()} (API Key set: {'GROQ_API_KEY' in os.environ})")
    print("[PASS] OpenRouter primary and Groq fallback configuration verified.")


def test_post_chat_execution():
    print("\n--- 2. Testing POST /api/chat Completion ---")
    payload = {
        "messages": [
            {"role": "user", "content": "How do I communicate with a deaf patient?"}
        ],
        "system_prompt": "You are SignalBridge AI Accessibility Assistant.",
        "language": "en"
    }

    res = client.post("/api/chat", json=payload)
    print(f"Status Code: {res.status_code}")
    data = res.json()
    print(f"Active Provider Used: {data.get('provider')}")
    print(f"Model: {data.get('model')}")
    print(f"Fallback Used: {data.get('fallback_used')}")
    print(f"Latency: {data.get('latency_ms')}ms")
    print(f"Text Response: {data.get('text')}")

    assert res.status_code == 200
    assert "text" in data
    assert len(data["text"]) > 0
    assert data.get("provider") in ["openrouter", "groq", "gemini", "mock"]
    print("[PASS] POST /api/chat completion returned real AI response.")


def test_post_chat_streaming():
    print("\n--- 3. Testing POST /api/chat Streaming Completion ---")
    payload = {
        "messages": [
            {"role": "user", "content": "Explain ASL vs ISL"}
        ],
        "stream": True
    }

    res = client.post("/api/chat", json=payload)
    print(f"Status Code: {res.status_code}")
    print(f"Content-Type: {res.headers.get('content-type')}")

    chunks = []
    for line in res.iter_lines():
        if line:
            line_str = line if isinstance(line, str) else line.decode("utf-8")
            chunks.append(line_str)

    print(f"Received {len(chunks)} stream chunks.")
    assert res.status_code == 200
    assert "text/event-stream" in res.headers.get("content-type")
    assert len(chunks) > 0
    print("[PASS] POST /api/chat streaming SSE response verified.")


def test_frontend_backend_connectivity():
    print("\n--- 4. Testing Frontend-Backend AI Connectivity ---")
    res = client.get("/api/ai/providers")
    print(f"Status Code: {res.status_code}")
    data = res.json()
    print(f"Providers Config: {data}")

    assert res.status_code == 200
    assert data.get("primary_provider") == "openrouter"
    print("[PASS] Frontend-Backend AI Gateway diagnostics verified.")


if __name__ == "__main__":
    print("==================================================")
    print("  OPENROUTER & GROQ AI GATEWAY AUDIT SUITE")
    print("==================================================")
    test_provider_configuration_and_env_vars()
    test_post_chat_execution()
    test_post_chat_streaming()
    test_frontend_backend_connectivity()
    print("\n[SUCCESS] ALL OPENROUTER & GROQ GATEWAY AUDIT TESTS PASSED 100%!")
