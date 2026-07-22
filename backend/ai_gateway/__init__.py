"""
SignalBridge AI — AI Gateway Package
Provides a provider-agnostic abstraction layer for OpenRouter, Groq, DeepSeek, Ollama, Gemini, and Mock AI providers.
"""

from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse, Message
from backend.ai_gateway.openrouter_provider import OpenRouterProvider
from backend.ai_gateway.groq_provider import GroqProvider
from backend.ai_gateway.deepseek_provider import DeepSeekProvider
from backend.ai_gateway.ollama_provider import OllamaProvider
from backend.ai_gateway.gemini_provider import GeminiProvider
from backend.ai_gateway.mock_provider import MockProvider
from backend.ai_gateway.gateway import AIGateway, get_ai_gateway

__all__ = [
    "BaseAIProvider",
    "AIGatewayRequest",
    "AIGatewayResponse",
    "Message",
    "OpenRouterProvider",
    "GroqProvider",
    "DeepSeekProvider",
    "OllamaProvider",
    "GeminiProvider",
    "MockProvider",
    "AIGateway",
    "get_ai_gateway",
]
