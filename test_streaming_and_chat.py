"""
SignalBridge AI — POST /api/chat & Streaming Test Suite
Empirically verifies POST /api/chat non-streaming and streaming (SSE) endpoints.
"""

from fastapi.testclient import TestClient
from backend.main import app
import json

client = TestClient(app)

def test_non_streaming_chat():
    print("--- 1. Testing POST /api/chat (Non-Streaming) ---")
    payload = {
        "messages": [
            {"role": "user", "content": "Hello, how can you help me with sign language?"}
        ],
        "stream": False
    }

    res = client.post("/api/chat", json=payload)
    print(f"Status Code: {res.status_code}")
    data = res.json()
    print(f"Provider: {data.get('provider')}")
    print(f"Text: {data.get('text')}")
    
    assert res.status_code == 200
    assert "text" in data
    print("[PASS] Non-streaming chat completion verified.")


def test_streaming_chat():
    print("\n--- 2. Testing POST /api/chat (Streaming SSE) ---")
    payload = {
        "messages": [
            {"role": "user", "content": "Teach me how to sign Water"}
        ],
        "stream": True
    }

    res = client.post("/api/chat", json=payload)
    print(f"Status Code: {res.status_code}")
    print(f"Content-Type: {res.headers.get('content-type')}")
    
    chunks = []
    for line in res.iter_lines():
        if line:
            line_str = line if isinstance(line, str) else line.decode('utf-8')
            print(f"Stream Line: {line_str}")
            chunks.append(line_str)

    assert res.status_code == 200
    assert "text/event-stream" in res.headers.get("content-type")
    assert len(chunks) > 0
    print("[PASS] Streaming SSE chat completion verified.")


if __name__ == "__main__":
    print("==================================================")
    print("  SIGNALBRIDGE AI — CHAT & STREAMING AUDIT")
    print("==================================================")
    test_non_streaming_chat()
    test_streaming_chat()
    print("\n[SUCCESS] ALL CHAT AND STREAMING TESTS PASSED 100%!")
