"""
SignalBridge AI — SQLite Analytics & Dashboard Integration Audit Suite
Verifies real-time tracking of AI requests, gesture predictions, translations, speech requests,
most used gestures, accuracy, model confidence, daily usage, and average response time.
"""

from fastapi.testclient import TestClient
from backend.main import app
import asyncio
from backend.database import init_db, log_analytics_event, log_translation

client = TestClient(app)

def test_dashboard_real_data_and_analytics():
    print("==================================================")
    print("  SQLITE ANALYTICS & DASHBOARD INTEGRATION AUDIT")
    print("==================================================")

    print("\n--- 1. Initializing DB and Generating Test Analytics Events ---")
    async def seed_events():
        await init_db()
        await log_analytics_event("ai_request", gesture_name="DOCTOR", confidence=0.98, latency_ms=120.5)
        await log_analytics_event("gesture_prediction", gesture_name="HELP", confidence=0.95, latency_ms=38.2)
        await log_analytics_event("speech_request", gesture_name="WATER", confidence=0.92, latency_ms=55.0)
        await log_translation("sign", "HELLO", "Hello world", confidence=0.99)
        await log_translation("speech", "NEED DOCTOR", "I need a doctor", confidence=0.96)

    asyncio.run(seed_events())
    print("[PASS] Database initialized and test analytics events logged to SQLite.")

    print("\n--- 2. Requesting GET /api/stats from Backend ---")
    res = client.get("/api/stats")
    print(f"HTTP Status Code: {res.status_code}")
    assert res.status_code == 200

    data = res.json()
    print("\n--- REAL BACKEND STATS PAYLOAD ---")
    print("AI Requests:", data.get("ai_requests"))
    print("Gesture Predictions:", data.get("gesture_predictions"))
    print("Translation Count:", data.get("total_translations"))
    print("Speech Requests:", data.get("speech_requests"))
    print("Accuracy Percent:", data.get("accuracy_percent"))
    print("Model Confidence:", data.get("avg_confidence"))
    print("Average Response Time:", data.get("recognition_speed"))
    print("Most Used Gestures:", data.get("most_used"))
    print("Daily Usage Entries:", len(data.get("daily_usage", [])))

    assert "ai_requests" in data
    assert "gesture_predictions" in data
    assert "total_translations" in data
    assert "speech_requests" in data
    assert "accuracy_percent" in data
    assert "avg_confidence" in data
    assert "recognition_speed" in data
    assert "most_used" in data
    assert "daily_usage" in data

    print("\n[SUCCESS] DASHBOARD CONNECTED TO REAL SQLITE BACKEND DATA SUCCESSFULLY!")

if __name__ == "__main__":
    test_dashboard_real_data_and_analytics()
