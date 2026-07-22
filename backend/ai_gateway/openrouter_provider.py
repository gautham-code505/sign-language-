"""
SignalBridge AI — OpenRouter AI Provider
Integration with OpenRouter API (https://openrouter.ai).
Never hardcodes API keys; uses OPENROUTER_API_KEY environment variable.
"""

import os
import time
import json
import httpx
from typing import List, Dict, Any
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse


class OpenRouterProvider(BaseAIProvider):
    def __init__(self):
        default_model = os.environ.get("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct")
        super().__init__(name="openrouter", default_model=default_model)
        self.api_key = os.environ.get("OPENROUTER_API_KEY", "").strip()
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"


    def is_configured(self) -> bool:
        return bool(self.api_key)

    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        if not self.is_configured():
            raise ValueError("OpenRouter API key is not configured (OPENROUTER_API_KEY environment variable missing)")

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
            "HTTP-Referer": "https://github.com/gautham-code505/sign-language-",
            "X-Title": "SignalBridge AI Accessibility",
            "Content-Type": "application/json",
        }

        timeout = float(os.environ.get("AI_TIMEOUT_SECONDS", "15"))

        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.post(self.base_url, json=payload, headers=headers)
            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

            if resp.status_code != 200:
                raise RuntimeError(f"OpenRouter API returned HTTP {resp.status_code}: {resp.text}")

            data = resp.json()
            choices = data.get("choices", [])
            if not choices:
                raise RuntimeError(f"OpenRouter response contained no choices: {data}")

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

    async def generate_stream(self, request: AIGatewayRequest):
        if not self.is_configured():
            async for chunk in super().generate_stream(request):
                yield chunk
            return

        formatted_messages: List[Dict[str, str]] = []
        if request.system_prompt:
            formatted_messages.append({"role": "system", "content": request.system_prompt})
        for msg in request.messages:
            formatted_messages.append({"role": msg.role, "content": msg.content})

        payload = {
            "model": self.default_model,
            "messages": formatted_messages,
            "temperature": request.temperature,
            "max_tokens": request.max_tokens,
            "stream": True,
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "https://github.com/gautham-code505/sign-language-",
            "X-Title": "SignalBridge AI Accessibility",
            "Content-Type": "application/json",
        }

        timeout = float(os.environ.get("AI_TIMEOUT_SECONDS", "15"))

        async with httpx.AsyncClient(timeout=timeout) as client:
            async with client.stream("POST", self.base_url, json=payload, headers=headers) as resp:
                if resp.status_code != 200:
                    raise RuntimeError(f"OpenRouter stream failed with HTTP {resp.status_code}")
                async for line in resp.aiter_lines():
                    if line.startswith("data: "):
                        data_str = line[6:].strip()
                        if data_str == "[DONE]":
                            break
                        try:
                            json_obj = json.loads(data_str)
                            delta = json_obj.get("choices", [{}])[0].get("delta", {}).get("content", "")
                            if delta:
                                yield delta
                        except Exception:
                            pass
