"""
SignalBridge AI — DeepSeek AI Provider
Integration with DeepSeek API (https://api.deepseek.com/chat/completions).
"""

import os
import time
import httpx
from typing import List, Dict, Any
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse


class DeepSeekProvider(BaseAIProvider):
    def __init__(self):
        default_model = os.environ.get("DEEPSEEK_MODEL", "deepseek-chat")
        super().__init__(name="deepseek", default_model=default_model)
        self.api_key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
        self.base_url = "https://api.deepseek.com/chat/completions"

    def is_configured(self) -> bool:
        return bool(self.api_key)

    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        if not self.is_configured():
            raise ValueError("DeepSeek API key is not configured (DEEPSEEK_API_KEY environment variable missing)")

        start_time = time.perf_counter()

        formatted_messages: List[Dict[str, str]] = []
        if request.system_prompt:
            formatted_messages.append({"role": "system", "content": request.system_prompt})

        for msg in request.messages:
            formatted_messages.append({"role": msg.role, "content": msg.content})

        payload: Dict[str, Any] = {
            "model": self.default_model,
            "messages": formatted_messages,
            "temperature": request.temperature,
            "max_tokens": request.max_tokens,
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        timeout = float(os.environ.get("AI_TIMEOUT_SECONDS", "10"))

        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.post(self.base_url, json=payload, headers=headers)
            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

            if resp.status_code != 200:
                raise RuntimeError(f"DeepSeek API returned HTTP {resp.status_code}: {resp.text}")

            data = resp.json()
            choices = data.get("choices", [])
            if not choices:
                raise RuntimeError(f"DeepSeek response contained no choices: {data}")

            message_content = choices[0].get("message", {}).get("content", "").strip()
            usage = data.get("usage", {})

            return AIGatewayResponse(
                text=message_content,
                provider=self.name,
                model=self.default_model,
                latency_ms=latency_ms,
                fallback_used=False,
                usage=usage,
            )
