"""
SignalBridge AI — Google Gemini AI Provider
Direct integration with Google Generative AI REST API.
"""

import os
import time
import httpx
from typing import List, Dict, Any
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse


class GeminiProvider(BaseAIProvider):
    def __init__(self):
        default_model = os.environ.get("GEMINI_MODEL", "gemini-1.5-flash")
        super().__init__(name="gemini", default_model=default_model)
        self.api_key = os.environ.get("GEMINI_API_KEY", "").strip()

    def is_configured(self) -> bool:
        return bool(self.api_key)

    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        if not self.is_configured():
            raise ValueError("Gemini API key is not configured (GEMINI_API_KEY environment variable missing)")

        start_time = time.perf_counter()

        # Format prompt contents for Gemini REST API
        contents: List[Dict[str, Any]] = []
        
        # Build prompt from messages
        prompt_parts: List[str] = []
        if request.system_prompt:
            prompt_parts.append(f"System Instructions: {request.system_prompt}")

        for msg in request.messages:
            role_label = "User" if msg.role == "user" else "Assistant"
            prompt_parts.append(f"{role_label}: {msg.content}")

        combined_prompt = "\n\n".join(prompt_parts)
        contents.append({
            "parts": [{"text": combined_prompt}]
        })

        payload = {
            "contents": contents,
            "generationConfig": {
                "temperature": request.temperature,
                "maxOutputTokens": request.max_tokens,
            }
        }

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.default_model}:generateContent?key={self.api_key}"
        timeout = float(os.environ.get("AI_TIMEOUT_SECONDS", "10"))

        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.post(url, json=payload, headers={"Content-Type": "application/json"})
            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

            if resp.status_code != 200:
                raise RuntimeError(f"Gemini API returned HTTP {resp.status_code}: {resp.text}")

            data = resp.json()
            candidates = data.get("candidates", [])
            if not candidates:
                raise RuntimeError(f"Gemini API returned no candidates: {data}")

            parts = candidates[0].get("content", {}).get("parts", [])
            if not parts:
                raise RuntimeError(f"Gemini candidate content empty: {candidates[0]}")

            generated_text = parts[0].get("text", "").strip()
            usage = data.get("usageMetadata", {})

            return AIGatewayResponse(
                text=generated_text,
                provider=self.name,
                model=self.default_model,
                latency_ms=latency_ms,
                fallback_used=False,
                usage=usage,
            )
