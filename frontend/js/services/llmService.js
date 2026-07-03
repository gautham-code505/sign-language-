// Mocked LLM Service for AI Accessibility Assistant
// In production, this would call /api/llm endpoint powered by OpenAI, Gemini, etc.
import { getLanguage } from '../utils/i18n.js';

export class LLMService {
    constructor() {
        this.context = [
            { role: 'system', content: 'You are an AI Accessibility Assistant. You translate input speech/text into natural, contextual responses suitable for Sign Language mapping.' }
        ];
    }

    async generateResponse(userInput) {
        // Add user input to context
        this.context.push({ role: 'user', content: userInput });

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        // Mocked conversational logic
        let response = '';
        const inputLower = userInput.toLowerCase();
        const currentLang = getLanguage();

        
        if (inputLower.includes('doctor') || inputLower.includes('emergency') || inputLower.includes('மருத்துவர்') || inputLower.includes('डॉक्टर')) {
            response = 'I understand you need a doctor. I will help you right away.';
            if (currentLang === 'ta') response = 'உங்களுக்கு ஒரு மருத்துவர் தேவை என்பதை நான் புரிந்துகொள்கிறேன். நான் உங்களுக்கு உடனடியாக உதவுவேன்.';
            if (currentLang === 'hi') response = 'मैं समझता हूं कि आपको डॉक्टर की आवश्यकता है। मैं तुरंत आपकी मदद करूंगा।';
        } else if (inputLower.includes('hello') || inputLower.includes('வணக்கம்') || inputLower.includes('नमस्ते')) {
            response = 'Hello. How can I help you today?';
            if (currentLang === 'ta') response = 'வணக்கம். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?';
            if (currentLang === 'hi') response = 'नमस्ते। आज मैं आपकी कैसे मदद कर सकता हूँ?';
        } else if (inputLower.includes('thank you') || inputLower.includes('நன்றி') || inputLower.includes('धन्यवाद')) {
            response = 'You are welcome.';
            if (currentLang === 'ta') response = 'வரவேற்கிறேன்.';
            if (currentLang === 'hi') response = 'आपका स्वागत है।';
        } else {
            response = `I heard: ${userInput}. Let me process that for you.`;
            if (currentLang === 'ta') response = `நான் கேட்டேன்: ${userInput}. இதை உங்களுக்காக செயல்படுத்துகிறேன்.`;
            if (currentLang === 'hi') response = `मैंने सुना: ${userInput}. मुझे आपके लिए इसे प्रोसेस करने दें।`;
        }

        // Add assistant response to context
        this.context.push({ role: 'assistant', content: response });
        
        return response;
    }
    
    getConversationHistory() {
        return this.context.filter(msg => msg.role !== 'system');
    }
    
    clearContext() {
        this.context = [
            { role: 'system', content: 'You are an AI Accessibility Assistant. You translate input speech/text into natural, contextual responses suitable for Sign Language mapping.' }
        ];
    }
}

export const llmService = new LLMService();
