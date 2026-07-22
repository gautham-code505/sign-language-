"""
Diagnostic script to test exact API responses from OpenRouter, Groq, and Ollama.
"""

import asyncio
import os
import sys
import pathlib

ROOT_DIR = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT_DIR))

# Load .env
env_file = ROOT_DIR / ".env"
if env_file.exists():
    with open(env_file, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ[k.strip()] = v.strip()

from backend.ai_gateway import (
    OpenRouterProvider,
    GroqProvider,
    OllamaProvider,
    AIGatewayRequest,
    Message
)

async def test_all():
    print("==================================================")
    print("  AI PROVIDER DIAGNOSTIC AUDIT")
    print("==================================================")

    req = AIGatewayRequest(
        messages=[Message(role="user", content="Hello, say test passed")],
        temperature=0.7,
        max_tokens=50
    )

    # 1. OpenRouter
    openrouter = OpenRouterProvider()
    print(f"\n1. OpenRouter (Model: {openrouter.default_model})")
    print(f"   API Key present: {bool(openrouter.api_key)}")
    if openrouter.is_configured():
        try:
            res = await openrouter.generate_response(req)
            print(f"   [SUCCESS] Status: OK | Latency: {res.latency_ms}ms")
            print(f"   Response: {res.text[:100]}...")
        except Exception as e:
            print(f"   [FAILED] Error: {e}")
    else:
        print("   [SKIPPED] OPENROUTER_API_KEY not found in environment.")

    # 2. Groq
    groq = GroqProvider()
    print(f"\n2. Groq (Model: {groq.default_model})")
    print(f"   API Key present: {bool(groq.api_key)}")
    if groq.is_configured():
        try:
            res = await groq.generate_response(req)
            print(f"   [SUCCESS] Status: OK | Latency: {res.latency_ms}ms")
            print(f"   Response: {res.text[:100]}...")
        except Exception as e:
            print(f"   [FAILED] Error: {e}")
    else:
        print("   [SKIPPED] GROQ_API_KEY not found in environment.")

    # 3. Ollama
    ollama = OllamaProvider()
    print(f"\n3. Ollama (Model: {ollama.default_model})")
    print(f"   Endpoint: {ollama.base_url}")
    try:
        res = await ollama.generate_response(req)
        print(f"   [SUCCESS] Status: OK | Latency: {res.latency_ms}ms")
        print(f"   Response: {res.text[:100]}...")
    except Exception as e:
        print(f"   [EXPECTED UNLESS LOCAL OLLAMA RUNNING] Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_all())
