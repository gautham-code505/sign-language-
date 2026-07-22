"""
SignalBridge AI — Central AI Gateway Orchestrator
Manages provider lifecycle, execution, retry policies with backoff, and automatic fallback chaining.
"""

import os
import asyncio
import logging
from typing import Dict, List, Optional, Any
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse
from backend.ai_gateway.openrouter_provider import OpenRouterProvider
from backend.ai_gateway.ollama_provider import OllamaProvider
from backend.ai_gateway.gemini_provider import GeminiProvider
from backend.ai_gateway.groq_provider import GroqProvider
from backend.ai_gateway.deepseek_provider import DeepSeekProvider
from backend.ai_gateway.mock_provider import MockProvider

logger = logging.getLogger("signalbridge.ai_gateway")


class AIGateway:
    """Central AI Gateway manager for provider selection, retries, and fallback chaining."""

    def __init__(self):
        self._providers: Dict[str, BaseAIProvider] = {}
        self._register_default_providers()

    def _register_default_providers(self):
        """Registers built-in provider implementations."""
        self.register_provider(OpenRouterProvider())
        self.register_provider(GroqProvider())
        self.register_provider(DeepSeekProvider())
        self.register_provider(OllamaProvider())
        self.register_provider(GeminiProvider())
        self.register_provider(MockProvider())


    def register_provider(self, provider: BaseAIProvider):
        """Registers a provider instance with the gateway."""
        self._providers[provider.name.lower()] = provider
        logger.info(f"[AI Gateway] Registered provider '{provider.name}' (Model: {provider.default_model})")

    @property
    def primary_provider_name(self) -> str:
        return os.environ.get("AI_PRIMARY_PROVIDER", "openrouter").strip().lower()

    @property
    def fallback_provider_names(self) -> List[str]:
        raw = os.environ.get("AI_FALLBACK_PROVIDERS", "groq,gemini,ollama,mock")
        return [p.strip().lower() for p in raw.split(",") if p.strip()]


    @property
    def max_retries(self) -> int:
        try:
            return int(os.environ.get("AI_MAX_RETRIES", "2"))
        except ValueError:
            return 2

    def get_provider(self, name: str) -> Optional[BaseAIProvider]:
        return self._providers.get(name.strip().lower())

    def list_providers(self) -> List[Dict[str, Any]]:
        """Returns details of registered providers and configuration status."""
        result = []
        for name, provider in self._providers.items():
            result.append({
                "name": name,
                "default_model": provider.default_model,
                "is_configured": provider.is_configured(),
                "is_primary": name == self.primary_provider_name,
                "is_fallback": name in self.fallback_provider_names,
            })
        return result

    async def _execute_with_retry(self, provider: BaseAIProvider, request: AIGatewayRequest) -> AIGatewayResponse:
        """Executes a completion request with exponential backoff retries."""
        last_exception = None
        
        for attempt in range(1, self.max_retries + 1):
            try:
                response = await provider.generate_response(request)
                return response
            except Exception as exc:
                last_exception = exc
                logger.warning(
                    f"[AI Gateway] Provider '{provider.name}' attempt {attempt}/{self.max_retries} failed: {exc}"
                )
                if attempt < self.max_retries:
                    backoff_delay = 0.5 * (2 ** (attempt - 1))
                    await asyncio.sleep(backoff_delay)

        raise RuntimeError(f"Provider '{provider.name}' failed after {self.max_retries} attempts: {last_exception}")

    async def generate(self, request: AIGatewayRequest, provider_override: Optional[str] = None) -> AIGatewayResponse:
        """
        Processes an AI completion request using the primary provider or fallback chain.
        """
        # Determine execution chain
        if provider_override:
            execution_chain = [provider_override.strip().lower()]
        else:
            primary = self.primary_provider_name
            fallbacks = [p for p in self.fallback_provider_names if p != primary]
            execution_chain = [primary] + fallbacks

        # Ensure 'mock' is always the ultimate safety net
        if "mock" not in execution_chain:
            execution_chain.append("mock")

        errors: List[str] = []
        is_fallback_attempt = False

        for provider_name in execution_chain:
            provider = self.get_provider(provider_name)
            if not provider:
                errors.append(f"Provider '{provider_name}' not registered in AI Gateway")
                continue

            if not provider.is_configured() and provider_name != "mock":
                errors.append(f"Provider '{provider_name}' is unconfigured (missing API key/URL)")
                continue

            try:
                logger.info(f"[AI Gateway] Executing request using provider '{provider_name}'...")
                response = await self._execute_with_retry(provider, request)
                
                # Mark if fallback chain was used
                if is_fallback_attempt or provider_name != self.primary_provider_name:
                    response.fallback_used = True

                return response
            except Exception as exc:
                error_msg = f"Provider '{provider_name}' error: {exc}"
                logger.error(f"[AI Gateway] {error_msg}")
                errors.append(error_msg)
                is_fallback_attempt = True

        # Ultimate fallback if everything failed unexpectedly
        mock_provider = self.get_provider("mock")
        if mock_provider:
            resp = await mock_provider.generate_response(request)
            resp.fallback_used = True
            resp.error = f"All primary/fallback providers failed: {'; '.join(errors)}"
            return resp

        raise RuntimeError(f"All AI Gateway providers failed: {'; '.join(errors)}")

    async def generate_stream(self, request: AIGatewayRequest, provider_override: Optional[str] = None):
        """Streams completion chunks from the selected provider or fallback."""
        if provider_override:
            execution_chain = [provider_override.strip().lower()]
        else:
            primary = self.primary_provider_name
            fallbacks = [p for p in self.fallback_provider_names if p != primary]
            execution_chain = [primary] + fallbacks

        if "mock" not in execution_chain:
            execution_chain.append("mock")

        for provider_name in execution_chain:
            provider = self.get_provider(provider_name)
            if not provider or (not provider.is_configured() and provider_name != "mock"):
                continue

            try:
                async for chunk in provider.generate_stream(request):
                    yield chunk
                return
            except Exception as exc:
                logger.warning(f"[AI Gateway Stream] Provider '{provider_name}' stream failed: {exc}")
                continue

        mock_provider = self.get_provider("mock")
        if mock_provider:
            async for chunk in mock_provider.generate_stream(request):
                yield chunk



# Singleton Gateway Instance
_gateway_instance: Optional[AIGateway] = None


def get_ai_gateway() -> AIGateway:
    """Returns singleton instance of AIGateway."""
    global _gateway_instance
    if _gateway_instance is None:
        _gateway_instance = AIGateway()
    return _gateway_instance
