# SignalBridge Copilot AI Assistant & Multi-Provider AI Gateway — Architecture Documentation

**Author:** SignalBridge Engineering Team  
**Platform Version:** 1.0.0 Production Release  
**Target Server:** [http://127.0.0.1:8000](http://127.0.0.1:8000)  

---

## 1. Overview & Architecture

SignalBridge AI features a **Copilot-style AI Assistant** and a **Provider-Independent AI Gateway**. 

The Assistant serves as the intelligent accessibility center of the platform, combining real-time camera sign detection, Web Speech API audio processing, synchronized 3D avatar animation keyframes, and multi-provider LLM completions.

```mermaid
graph TD
    subgraph Frontend Client [Browser SPA]
        UI[CopilotChatPanel Component] --> API[frontend/js/services/api.js]
        Cam[WebcamFeed MediaPipe] --> UI
        Mic[SpeechToText Web Speech] --> UI
        UI --> Av[Avatar3D Three.js Keyframe Player]
    end

    subgraph FastAPI Backend Gateway [Python 3.13]
        API --> Router[backend/routers/ai.py]
        Router --> Intent[Intent & Slash Command Parser]
        Intent --> GW[backend/ai_gateway/gateway.py]
    end

    subgraph Multi-Provider AI Stack
        GW --> Groq[Groq API - LLaMA 3.3]
        GW --> DeepSeek[DeepSeek API - DeepSeek Chat]
        GW --> OpenRouter[OpenRouter Proxy]
        GW --> Ollama[Ollama Local/Remote LLM]
        GW --> Gemini[Google Gemini REST API]
        GW --> Mock[Offline Safety Fallback Engine]
    end
```

---

## 2. Multi-Provider AI Gateway (`backend/ai_gateway/`)

The backend AI Gateway abstracts all LLM completion calls behind a single interface (`BaseAIProvider`). Providers can be swapped seamlessly via environment variables without modifying any frontend code.

### Supported Providers:

| Provider ID | Implementation Class | Default Model | Key Features |
| :--- | :--- | :--- | :--- |
| `groq` | `GroqProvider` | `llama-3.3-70b-versatile` | Ultra-fast LLaMA 3.3 inference (sub-200ms) |
| `deepseek` | `DeepSeekProvider` | `deepseek-chat` | High-reasoning DeepSeek V3/R1 completions |
| `openrouter`| `OpenRouterProvider` | `google/gemini-2.0-flash-lite-001` | Unified proxy to 100+ global models |
| `ollama` | `OllamaProvider` | `llama3` | On-device / local network zero-cloud inference |
| `gemini` | `GeminiProvider` | `gemini-1.5-flash` | Direct Google Generative AI REST completion |
| `mock` | `MockProvider` | `signalbridge-mock-v1` | Guaranteed local offline fallback engine |

---

## 3. Slash Command System & Intent Engine

Users can invoke dedicated accessibility shortcuts in the Copilot Chat box using slash commands:

* **`/translate <text>`**: Translates English sentences into Sign Language gesture keyframes, Tamil, and Hindi.
* **`/learn <gesture>`**: Generates step-by-step ISL/ASL gesture learning guides.
* **`/avatar <phrase>`**: Generates 3D Avatar animation keyframe sequences.
* **`/emergency <details>`**: Dispatches high-priority medical/emergency alert cards.
* **`/explain <sign>`**: Explains physical hand landmarks, wrist orientation, and motion curves.
* **`/history`**: Audits past conversations.

---

## 4. API Documentation (`backend/routers/ai.py`)

### 4.1 POST `/api/chat` (or `/chat`)
Primary Copilot completion & intent parsing endpoint.

**Request Payload:**
```json
{
  "messages": [
    {"role": "user", "content": "/learn Hello"}
  ],
  "system_prompt": "Optional custom system prompt",
  "language": "en"
}
```

**Response Schema:**
```json
{
  "text": "Here is how to sign 'Hello' in Indian Sign Language...",
  "intent": "learn",
  "gestures": ["HELLO"],
  "card_type": "learning",
  "card_data": {
    "phrase": "Hello",
    "difficulty": "Beginner",
    "gestures": ["HELLO"],
    "steps": [
      "Form the primary hand shape clearly in front of chest.",
      "Execute fluid motion towards the observer."
    ]
  },
  "provider": "groq",
  "model": "llama-3.3-70b-versatile",
  "latency_ms": 184.2,
  "fallback_used": false
}
```

### 4.2 POST `/api/translate` (or `/translate`)
Dedicated translation endpoint.

### 4.3 POST `/api/avatar` (or `/avatar`)
Returns animated 3D keyframe sequence data for Three.js avatar rendering.

### 4.4 POST `/api/explain` (or `/explain`)
Returns structural landmark breakdown for a given sign gesture.

---

## 5. Running & Verifying

Start the FastAPI production dev server:
```bash
python -m uvicorn backend.main:app --reload --port 8000
```
Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in Chrome/Edge to interact with the SignalBridge Copilot platform!
