/**
 * SignalBridge AI — SpeechToText Component
 * Microphone with live transcription + animated sign language avatar.
 * Uses free Web Speech API — no limits, no API keys.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { speechService } from '../services/speechService.js';
import SignLanguageAvatar from './SignLanguageAvatar.js';

export default function SpeechToText({ onTranscription, fontSize = 18 }) {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [interimText, setInterimText] = useState('');
    const [lastFinalText, setLastFinalText] = useState('');
    const [supported, setSupported] = useState(true);
    const [wordCount, setWordCount] = useState(0);

    useEffect(() => {
        const ok = speechService.initRecognition();
        setSupported(ok !== false);

        speechService.onResult = (result) => {
            if (result.isFinal) {
                const newText = result.text.trim();
                setTranscript(prev => {
                    const updated = prev ? `${prev} ${newText}` : newText;
                    return updated;
                });
                setLastFinalText(newText);
                setWordCount(prev => prev + newText.split(/\s+/).length);
                setInterimText('');
                if (onTranscription) onTranscription(newText, result.confidence);
            } else {
                setInterimText(result.text);
            }
        };

        speechService.onError = (error) => {
            if (error === 'not-allowed') setSupported(false);
        };

        return () => { speechService.stopListening(); };
    }, []);

    const toggleListening = useCallback(() => {
        if (isListening) {
            speechService.stopListening();
            setIsListening(false);
        } else {
            const started = speechService.startListening();
            setIsListening(started);
        }
    }, [isListening]);

    const clearTranscript = useCallback(() => {
        setTranscript('');
        setInterimText('');
        setLastFinalText('');
        setWordCount(0);
    }, []);

    if (!supported) {
        return React.createElement('div', { className: 'card p-6 text-center' },
            React.createElement('p', { className: 'text-4xl mb-3' }, '🎙️'),
            React.createElement('p', { className: 'text-slate-600 font-medium' }, 'Speech Recognition Unavailable'),
            React.createElement('p', { className: 'text-slate-400 text-sm mt-1' }, 'Please use Chrome or Edge for speech features.')
        );
    }

    const avatarText = lastFinalText || interimText;

    return React.createElement('div', { className: 'space-y-5' },
        // Animated Sign Language Avatar
        React.createElement('div', { className: 'card overflow-hidden border-purple-100' },
            React.createElement('div', { className: 'px-4 py-3 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-purple-100' },
                React.createElement('h3', { className: 'text-sm font-semibold text-purple-700' },
                    '🤟 Sign Language Avatar'
                ),
                React.createElement('p', { className: 'text-xs text-purple-500 mt-0.5' },
                    'Speech is converted into animated hand signs in real-time'
                )
            ),
            React.createElement(SignLanguageAvatar, {
                text: lastFinalText,
                isListening,
                autoPlay: true,
            })
        ),

        // Mic controls
        React.createElement('div', { className: 'flex items-center gap-3' },
            React.createElement('button', {
                onClick: toggleListening,
                className: `w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                    isListening
                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 mic-active'
                        : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-purple-500/40 hover:scale-105'
                }`,
                'aria-label': isListening ? 'Stop listening' : 'Start listening',
                id: 'mic-toggle'
            },
                React.createElement('svg', { width: 28, height: 28, fill: 'currentColor', viewBox: '0 0 24 24' },
                    isListening
                        ? React.createElement('rect', { x: 6, y: 6, width: 12, height: 12, rx: 2 })
                        : React.createElement('path', { d: 'M12 1a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V5a4 4 0 0 0-4-4zm6 10a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.93V21h-3v2h8v-2h-3v-2.07A8 8 0 0 0 20 11h-2z' })
                )
            ),
            React.createElement('div', { className: 'flex-1' },
                React.createElement('p', { className: 'text-sm font-semibold text-slate-700' },
                    isListening ? '🔴 Listening — avatar will sign your words' : '🎤 Tap to speak'
                ),
                React.createElement('p', { className: 'text-xs text-slate-400' },
                    isListening ? 'Speak clearly — signs appear on the avatar above' : 'Free Web Speech API • No limits'
                )
            ),
            transcript && React.createElement('button', {
                onClick: clearTranscript,
                className: 'text-xs text-slate-400 hover:text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors',
                id: 'clear-transcript'
            }, 'Clear')
        ),

        // Live transcript
        React.createElement('div', {
            className: 'min-h-[100px] p-5 rounded-2xl bg-slate-50 border border-slate-200',
            style: { fontSize: `${fontSize}px` },
            'aria-live': 'polite',
        },
            transcript || interimText
                ? React.createElement('div', null,
                    transcript && React.createElement('span', { className: 'text-slate-900 font-medium leading-relaxed' }, transcript),
                    interimText && React.createElement('span', { className: 'text-slate-400 italic ml-1' }, interimText)
                )
                : React.createElement('p', { className: 'text-slate-400 text-center italic' },
                    isListening ? 'Waiting for speech...' : 'Transcribed text will appear here'
                )
        ),

        // Stats row
        wordCount > 0 && React.createElement('div', { className: 'flex gap-3' },
            React.createElement('div', { className: 'flex-1 px-4 py-2 rounded-xl bg-blue-50 text-center' },
                React.createElement('p', { className: 'text-lg font-bold text-blue-600' }, wordCount),
                React.createElement('p', { className: 'text-xs text-blue-400' }, 'Words signed')
            ),
            React.createElement('div', { className: 'flex-1 px-4 py-2 rounded-xl bg-purple-50 text-center' },
                React.createElement('p', { className: 'text-lg font-bold text-purple-600' }, 'Free'),
                React.createElement('p', { className: 'text-xs text-purple-400' }, 'No API limits')
            )
        )
    );
}
