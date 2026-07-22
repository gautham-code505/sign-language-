import urllib.request
import json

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

print("--- TESTING BACKEND ENDPOINTS ---")
for item in endpoints:
    method = item[0]
    path = item[1]
    payload = item[2] if len(item) > 2 else None
    url = f"http://127.0.0.1:8000{path}"
    
    try:
        data_bytes = json.dumps(payload).encode('utf-8') if payload else None
        headers = {'Content-Type': 'application/json'} if payload else {}
        req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode('utf-8')
            print(f"[SUCCESS] {method} {path} => {resp.status} (len: {len(body)})")
    except Exception as e:
        print(f"[FAILED] {method} {path} => ERROR: {e}")
