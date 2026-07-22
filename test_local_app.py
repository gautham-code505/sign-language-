from fastapi.testclient import TestClient
from backend.main import app
import sys

client = TestClient(app)

endpoints = [
    ("GET", "/"),
    ("GET", "/api/health"),
    ("GET", "/api/history"),
    ("GET", "/api/stats"),
    ("GET", "/api/settings"),
    ("GET", "/api/emergency/history"),
    ("GET", "/api/studio/datasets"),
    ("GET", "/api/studio/models"),
    ("POST", "/api/predict-sign", {"gesture": "Hello", "confidence": 0.95}),
    ("POST", "/api/speech-to-text", {"text": "Hello world", "confidence": 0.9}),
    ("POST", "/api/emergency", {"phrase": "Help", "severity": "high"}),
]

print("--- IN-MEMORY FASTAPI ENDPOINT AUDIT ---")
all_passed = True
for item in endpoints:
    method = item[0]
    path = item[1]
    payload = item[2] if len(item) > 2 else None
    
    try:
        if method == "GET":
            response = client.get(path)
        else:
            response = client.post(path, json=payload)
        
        if response.status_code == 200:
            print(f"[PASS] {method} {path} => 200 OK (Content-Len: {len(response.content)})")
        else:
            print(f"[FAIL] {method} {path} => Status {response.status_code}: {response.text}")
            all_passed = False
    except Exception as e:
        print(f"[ERROR] {method} {path} => Exception: {e}")
        all_passed = False

if all_passed:
    print("\nALL BACKEND API ENDPOINTS PASSED SUCCESSFULLY! 100% HEALTHY.")
else:
    print("\nSOME ENDPOINTS FAILED. PLEASE REVIEW LOGS.")
