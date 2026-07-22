"""
SignalBridge AI — AI Gateway Base Provider Interface
Defines the standard schemas and abstract base class for all AI providers.
"""

from abc import ABC, abstractmethod
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class Message(BaseModel):
    role: str = Field(..., description="Role of the message sender: 'system', 'user', or 'assistant'")
    content: str = Field(..., description="Text content of the message")


class AIGatewayRequest(BaseModel):
    messages: List[Message] = Field(default_factory=list, description="Conversation history")
    system_prompt: Optional[str] = Field(None, description="System prompt instructions")
    temperature: float = Field(0.7, ge=0.0, le=2.0, description="Sampling temperature")
    max_tokens: int = Field(1000, ge=1, le=8192, description="Maximum completion tokens")
    language: Optional[str] = Field("en", description="Target language code (e.g. 'en', 'ta', 'hi')")


class AIGatewayResponse(BaseModel):
    text: str = Field(..., description="Generated text response")
    provider: str = Field(..., description="Identifier of provider that generated response (e.g. 'openrouter', 'ollama', 'gemini', 'mock')")
    model: str = Field(..., description="Model identifier used")
    latency_ms: float = Field(0.0, description="Response latency in milliseconds")
    fallback_used: bool = Field(False, description="True if fallback provider was invoked")
    usage: Dict[str, Any] = Field(default_factory=dict, description="Token usage details if available")
    error: Optional[str] = Field(None, description="Error message if failed")


class BaseAIProvider(ABC):
    """Abstract Base Class for AI Gateway Providers."""

    def __init__(self, name: str, default_model: str):
        self._name = name
        self._default_model = default_model

    @property
    def name(self) -> str:
        return self._name

    @property
    def default_model(self) -> str:
        return self._default_model

    @abstractmethod
    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        """
        Generates a completion using the provider's API.
        Must return a valid AIGatewayResponse or raise an Exception on error.
        """
        pass

    async def generate_stream(self, request: AIGatewayRequest):
        """
        Async generator yielding completion text chunks.
        Default implementation yields full text in chunks.
        """
        response = await self.generate_response(request)
        words = response.text.split(" ")
        for i, word in enumerate(words):
            chunk = word + (" " if i < len(words) - 1 else "")
            yield chunk

    @abstractmethod
    def is_configured(self) -> bool:
        """Returns True if required credentials or service endpoints are available."""
        pass

