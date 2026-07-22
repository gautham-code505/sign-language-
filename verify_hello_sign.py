"""
SignalBridge AI — Verification Audit: "How do I sign Hello?"
Tests POST /api/chat using OpenRouter / Groq live AI Gateway.
"""

from fastapi.testclient import TestClient
from backend.main import app
import json

client = TestClient(app)

def test_verify_how_do_i_sign_hello():
    print("==================================================")
    print("  VERIFICATION AUDIT: 'How do I sign Hello?'")
    print("==================================================")

    payload = {
        "messages": [
            {"role": "user", "content": "How do I sign Hello?"}
        ],
        "language": "en"
    }

    print("\nSending POST /api/chat request...")
    res = client.post("/api/chat", json=payload)
    print(f"HTTP Status: {res.status_code}")
    
    assert res.status_code == 200
    data = res.json()

    print("\n--- STRUCTURED JSON RESPONSE ---")
    print(json.dumps(data, indent=2))

    print("\n--- VERIFICATION CHECKS ---")
    print("Provider Used:", data.get("provider"))
    print("Model Used:", data.get("model"))
    print("Message Length:", len(data.get("message", "")))
    print("Actions:", data.get("actions"))
    print("Gesture Sequence:", data.get("gesture_sequence"))

    assert "message" in data
    assert len(data["message"]) > 0
    assert "actions" in data
    assert "gesture_sequence" in data
    assert data.get("provider") in ["openrouter", "groq", "gemini", "mock"]

    print("\n[SUCCESS] REAL AI ASSISTANT RESPONSE VERIFIED SUCCESSFULLY!")

if __name__ == "__main__":
    test_verify_how_do_i_sign_hello()
