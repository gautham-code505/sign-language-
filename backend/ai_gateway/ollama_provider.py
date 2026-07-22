"""
SignalBridge AI — Ollama Local/Remote AI Provider
Integration with Ollama instance (http://localhost:11434).
"""

import os
import time
import httpx
from typing import List, Dict, Any
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse


class OllamaProvider(BaseAIProvider):
    def __init__(self):
        default_model = os.environ.get("OLLAMA_MODEL", "llama3")
        super().__init__(name="ollama", default_model=default_model)
        self.base_url = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")

    def is_configured(self) -> bool:
        """Dynamic socket check to verify if Ollama local server is active on port 11434."""
        import socket
        try:
            from urllib.parse import urlparse
            parsed = urlparse(self.base_url)
            host = parsed.hostname or "localhost"
            port = parsed.port or 11434
            with socket.create_connection((host, port), timeout=0.05):
                return True
        except Exception:
            return False


    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        start_time = time.perf_counter()
        
        # Build message payload for Ollama /api/chat
        formatted_messages: List[Dict[str, str]] = []
        if request.system_prompt:
            formatted_messages.append({"role": "system", "content": request.system_prompt})

        for msg in request.messages:
            formatted_messages.append({"role": msg.role, "content": msg.content})

        payload: Dict[str, Any] = {
            "model": self.default_model,
            "messages": formatted_messages,
            "stream": False,
            "options": {
                "temperature": request.temperature,
                "num_predict": request.max_tokens,
            }
        }

        endpoint = f"{self.base_url}/api/chat"
        timeout = float(os.environ.get("AI_TIMEOUT_SECONDS", "10"))

        async with httpx.AsyncClient(timeout=timeout) as client:
            try:
                resp = await client.post(endpoint, json=payload)
            except Exception as exc:
                raise RuntimeError(f"Ollama connection failed at {endpoint}: {exc}")

            latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

            if resp.status_code != 200:
                raise RuntimeError(f"Ollama API returned HTTP {resp.status_code}: {resp.text}")

            data = resp.json()
            message_obj = data.get("message", {})
            message_content = message_obj.get("content", "").strip()

            eval_count = data.get("eval_count", 0)
            prompt_eval_count = data.get("prompt_eval_count", 0)

            return AIGatewayResponse(
                text=message_content,
                provider=self.name,
                model=self.default_model,
                latency_ms=latency_ms,
                fallback_used=False,
                usage={"prompt_tokens": prompt_eval_count, "completion_tokens": eval_count, "total_tokens": prompt_eval_count + eval_count},
            )
