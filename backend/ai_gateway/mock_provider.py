"""
SignalBridge AI — Mock AI Provider
Reliable fallback provider when external AI APIs are offline or unconfigured.
"""

import time
import asyncio
from backend.ai_gateway.base_provider import BaseAIProvider, AIGatewayRequest, AIGatewayResponse


class MockProvider(BaseAIProvider):
    def __init__(self):
        super().__init__(name="mock", default_model="signalbridge-mock-v1")

    def is_configured(self) -> bool:
        return True

    async def generate_response(self, request: AIGatewayRequest) -> AIGatewayResponse:
        start_time = time.perf_counter()
        
        # Simulate slight processing delay for realistic UX
        await asyncio.sleep(0.1)

        last_message = request.messages[-1].content if request.messages else ""
        input_lower = last_message.lower()
        lang = request.language or "en"

        # Context-aware accessibility responses
        if any(w in input_lower for w in ["doctor", "emergency", "மருத்துவர்", "डॉक्टर"]):
            if lang == "ta":
                text = "உங்களுக்கு ஒரு மருத்துவர் தேவை என்பதை நான் புரிந்துகொள்கிறேன். நான் உங்களுக்கு உடனடியாக உதவுவேன்."
            elif lang == "hi":
                text = "मैं समझता हूं कि आपको डॉक्टर की आवश्यकता है। मैं तुरंत आपकी मदद करूंगा।"
            else:
                text = "I understand you need medical assistance or a doctor. I will alert medical support right away."

        elif any(w in input_lower for w in ["hello", "hi", "வணக்கம்", "नमस्ते"]):
            if lang == "ta":
                text = "வணக்கம். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?"
            elif lang == "hi":
                text = "नमस्ते। आज मैं आपकी कैसे मदद कर सकता हूँ?"
            else:
                text = "Hello! I am your SignalBridge AI Accessibility Assistant. How can I help you today?"

        elif any(w in input_lower for w in ["thank", "நன்றி", "धन्यवाद"]):
            if lang == "ta":
                text = "வரவேற்கிறேன்."
            elif lang == "hi":
                text = "आपका स्वागत है।"
            else:
                text = "You are very welcome! I am here to make communication seamless."

        else:
            if lang == "ta":
                text = f"நான் உங்கள் செய்தியைப் பெற்றேன்: '{last_message}'. சிக்னல்பிரிட்ஜ் AI இதைக் கையாளுகிறது."
            elif lang == "hi":
                text = f"मुझे आपका संदेश मिला: '{last_message}'. सिग्नलब्रिज AI इसे प्रोसेस कर रहा है।"
            else:
                text = f"I received your input: '{last_message}'. SignalBridge AI is ready to facilitate real-time sign language mapping."

        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

        return AIGatewayResponse(
            text=text,
            provider=self.name,
            model=self.default_model,
            latency_ms=latency_ms,
            fallback_used=True,
            usage={"prompt_tokens": len(last_message.split()), "completion_tokens": len(text.split()), "total_tokens": len(last_message.split()) + len(text.split())},
        )
