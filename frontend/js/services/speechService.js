/**
 * SignalBridge AI — Speech Service
 * Wrapper around Web Speech API for speech recognition and synthesis.
 */

export class SpeechService {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
        this.onResult = null;
        this.onError = null;
        this.onEnd = null;
        this.language = 'en-US';
    }

    setLanguage(lang) {
        this.language = lang;
        if (this.recognition) {
            this.recognition.lang = lang;
        }
    }

    /**
     * Initialize speech recognition.
     */
    initRecognition(options = {}) {
        if (!this.isSupported) {
            console.warn('Speech Recognition not supported in this browser.');
            return false;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = options.continuous !== false;
        this.recognition.interimResults = options.interimResults !== false;
        this.recognition.lang = options.lang || this.language;
        this.recognition.maxAlternatives = 1;

        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                const confidence = event.results[i][0].confidence;
                
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                    if (this.onResult) {
                        this.onResult({ text: transcript.trim(), confidence, isFinal: true });
                    }
                } else {
                    interimTranscript += transcript;
                    if (this.onResult) {
                        this.onResult({ text: transcript.trim(), confidence: confidence || 0.5, isFinal: false });
                    }
                }
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (this.onError) this.onError(event.error);
            if (event.error !== 'no-speech') {
                this.isListening = false;
            }
        };

        this.recognition.onend = () => {
            if (this.isListening) {
                // Auto-restart if we're still supposed to be listening
                try { this.recognition.start(); } catch (e) {}
            }
            if (this.onEnd) this.onEnd();
        };

        return true;
    }

    /**
     * Start listening for speech.
     */
    startListening() {
        if (!this.recognition) {
            this.initRecognition();
        }
        if (!this.recognition) return false;

        try {
            this.recognition.start();
            this.isListening = true;
            return true;
        } catch (e) {
            console.error('Failed to start recognition:', e);
            return false;
        }
    }

    /**
     * Stop listening.
     */
    stopListening() {
        this.isListening = false;
        if (this.recognition) {
            try { this.recognition.stop(); } catch (e) {}
        }
    }

    /**
     * Speak text aloud using SpeechSynthesis.
     */
    speak(text, options = {}) {
        if (!this.synthesis) return;

        // Cancel any ongoing speech
        this.synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = options.rate || 1.0;
        utterance.pitch = options.pitch || 1.0;
        utterance.volume = options.volume || 1.0;
        utterance.lang = options.lang || this.language;

        // Try to find a good voice
        const voices = this.synthesis.getVoices();
        const preferred = voices.find(v => v.lang.startsWith(utterance.lang) && v.localService);
        if (preferred) utterance.voice = preferred;

        utterance.onend = options.onEnd || null;
        utterance.onerror = options.onError || null;

        this.synthesis.speak(utterance);
    }

    /**
     * Speak emergency phrase loudly.
     */
    speakEmergency(text) {
        this.speak(text, { rate: 0.9, volume: 1.0, pitch: 1.1 });
        // Repeat after a delay for emphasis
        setTimeout(() => {
            this.speak(text, { rate: 0.85, volume: 1.0, pitch: 1.2 });
        }, 2500);
    }

    /**
     * Stop speaking.
     */
    stopSpeaking() {
        if (this.synthesis) {
            this.synthesis.cancel();
        }
    }

    /**
     * Get available voices.
     */
    getVoices() {
        return this.synthesis ? this.synthesis.getVoices() : [];
    }
}

// Singleton instance
export const speechService = new SpeechService();
