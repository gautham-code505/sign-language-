# SignalBridge AI — AI Gateway Architecture & Extension Guide

The **AI Gateway** provides a provider-agnostic abstraction layer between the SignalBridge frontend/REST endpoints and underlying AI completion providers.

---

## Supported Providers

| Provider ID | Provider Name | Default Model | Configuration Variables |
| :--- | :--- | :--- | :--- |
| `openrouter` | OpenRouter API | `google/gemini-2.0-flash-lite-001` | `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` |
| `ollama` | Ollama (Local/Remote) | `llama3` | `OLLAMA_BASE_URL`, `OLLAMA_MODEL` |
| `gemini` | Google Gemini API | `gemini-1.5-flash` | `GEMINI_API_KEY`, `GEMINI_MODEL` |
| `mock` | Local Offline Mock | `signalbridge-mock-v1` | None (Always Available) |

---

## Environment Variables Configuration

Set these environment variables in your `.env` or deployment platform (Render/Vercel):

```bash
# Gateway Selection & Chain Settings
AI_PRIMARY_PROVIDER=openrouter
AI_FALLBACK_PROVIDERS=gemini,ollama,mock
AI_MAX_RETRIES=2
AI_TIMEOUT_SECONDS=10

# Provider Credentials & Models
OPENROUTER_API_KEY=sk-or-v1-your-key-here
OPENROUTER_MODEL=google/gemini-2.0-flash-lite-001

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3

GEMINI_API_KEY=AIzaSyYourGeminiKeyHere
GEMINI_MODEL=gemini-1.5-flash
```

---

## Unified JSON Response Format

All AI Gateway completion requests return the exact same response schema regardless of provider:

```json
{
  "text": "Hello! How can I assist you with sign language mapping today?",
  "provider": "openrouter",
  "model": "google/gemini-2.0-flash-lite-001",
  "latency_ms": 342.15,
  "fallback_used": false,
  "usage": {
    "prompt_tokens": 12,
    "completion_tokens": 16,
    "total_tokens": 28
  },
  "error": null
}
```

---

## How to Add Future Providers

To add a new AI provider (e.g., Anthropic, Groq, Mistral API, DeepSeek):

### Step 1: Create Provider Class
Create a new file in `backend/ai_gateway/` (e.g., `groq_provider.py`) subclassing `BaseAIProvider`:

```python
import os
import time
import httpx
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse

class GroqProvider(BaseAIProvider):
    def __init__(self):
        default_model = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")
        super().__init__(name="groq", default_model=default_model)
        self.api_key = os.environ.get("GROQ_API_KEY", "").strip()

    def is_configured(self) -> bool:
        return bool(self.api_key)

    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        start_time = time.perf_counter()
        
        # Build API request payload for Groq...
        # ...
        
        return AIGatewayResponse(
            text="Response text from Groq",
            provider=self.name,
            model=self.default_model,
            latency_ms=round((time.perf_counter() - start_time) * 1000, 2),
            fallback_used=False
        )
```

### Step 2: Register in `AIGateway`
In `backend/ai_gateway/gateway.py`, register your provider in `_register_default_providers()`:

```python
from backend.ai_gateway.groq_provider import GroqProvider

def _register_default_providers(self):
    # ...
    self.register_provider(GroqProvider())
```

### Step 3: Configure `.env`
Add your new provider to `AI_PRIMARY_PROVIDER` or `AI_FALLBACK_PROVIDERS`:
```bash
AI_PRIMARY_PROVIDER=groq
GROQ_API_KEY=gsk_your_groq_key
```

No frontend modifications are ever required!
