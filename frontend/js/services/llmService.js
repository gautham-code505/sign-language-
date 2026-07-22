/**
 * SignalBridge AI — Client LLM Service
 * Calls the backend AI Gateway (/api/chat) for Copilot completions.
 * Never connects directly to external AI providers from the browser.
 */

import { getLanguage } from '../utils/i18n.js';
import { chatWithAI } from './api.js';

export class LLMService {
    constructor() {
        this.systemPrompt = 'You are SignalBridge Copilot, an AI Accessibility Assistant. You translate input speech/text into natural, contextual responses suitable for Sign Language mapping.';
        this.context = [];
        this.lastProviderInfo = null;
    }

    async generateResponse(userInput) {
        this.context.push({ role: 'user', content: userInput });
        const currentLang = getLanguage();
        
        try {
            const apiMessages = this.context.map(msg => ({
                role: msg.role,
                content: msg.content,
            }));

            const gwResponse = await chatWithAI(apiMessages, this.systemPrompt, currentLang);
            
            const responseText = gwResponse.message || gwResponse.text || 'I am ready to assist you.';
            const sequenceToPlay = gwResponse.gesture_sequence || gwResponse.gestures || responseText;
            
            // Automatically animate the 3D avatar with the gesture sequence
            try {
                const { timelineManager } = await import('../utils/animationTimeline.js');
                timelineManager.playSequence(sequenceToPlay);
            } catch (err) {
                console.warn('Avatar animation trigger error:', err);
            }

            this.lastProviderInfo = {
                provider: gwResponse.provider,
                model: gwResponse.model,
                latency_ms: gwResponse.latency_ms,
                fallback_used: gwResponse.fallback_used,
            };

            this.context.push({
                role: 'assistant',
                content: responseText,
                intent: gwResponse.intent,
                gestures: gwResponse.gestures,
                gesture_sequence: gwResponse.gesture_sequence,
                card_type: gwResponse.card_type,
                card_data: gwResponse.card_data,
                provider: gwResponse.provider,
                latency_ms: gwResponse.latency_ms
            });

            return responseText;

        } catch (error) {
            console.warn('Copilot AI Gateway request failed, falling back to local offline processor:', error);
            
            let response = `I received your input: "${userInput}". SignalBridge Copilot is ready to map sign gestures.`;
            const inputLower = userInput.toLowerCase();

            if (inputLower.includes('doctor') || inputLower.includes('emergency') || inputLower.includes('மருத்துவர்') || inputLower.includes('डॉक्टर')) {
                response = 'I understand you need immediate medical help. Dispatching emergency alert...';
                if (currentLang === 'ta') response = 'உங்களுக்கு ஒரு மருத்துவர் தேவை என்பதை நான் புரிந்துகொள்கிறேன். நான் உங்களுக்கு உடனடியாக உதவுவேன்.';
                if (currentLang === 'hi') response = 'मैं समझता हूं कि आपको डॉक्टर की आवश्यकता है। मैं तुरंत आपकी मदद करूंगा।';
            } else if (inputLower.includes('hello') || inputLower.includes('வணக்கம்') || inputLower.includes('नमस्ते')) {
                response = 'Hello! Welcome to SignalBridge Copilot. How can I facilitate accessibility for you today?';
                if (currentLang === 'ta') response = 'வணக்கம். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?';
                if (currentLang === 'hi') response = 'नमस्ते। आज मैं आपकी कैसे मदद कर सकता हूँ?';
            }

            this.context.push({ role: 'assistant', content: response, provider: 'offline-fallback' });
            return response;
        }
    }
    
    getConversationHistory() {
        return this.context;
    }

    getLastProviderInfo() {
        return this.lastProviderInfo;
    }
    
    clearContext() {
        this.context = [];
        this.lastProviderInfo = null;
    }
}

export const llmService = new LLMService();
