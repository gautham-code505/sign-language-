/**
 * SignalBridge AI — Translator Page
 * Split-screen layout with webcam detection and output panel.
 */

import React, { useState, useCallback } from 'react';
import WebcamFeed from '../components/WebcamFeed.js';
import TranslationOutput from '../components/TranslationOutput.js';
import SpeechToText from '../components/SpeechToText.js';
import { logSignPrediction, logSpeechToText } from '../services/api.js';
import { speechService } from '../services/speechService.js';
import { EMERGENCY_PHRASES } from '../utils/constants.js';

export default function Translator({ onEmergency }) {
    const [detectedGesture, setDetectedGesture] = useState(null);
    const [detectedConfidence, setDetectedConfidence] = useState(0);
    const [translationLog, setTranslationLog] = useState([]);
    const [autoSpeak, setAutoSpeak] = useState(true);
    const [webcamActive, setWebcamActive] = useState(true);
    const [mode, setMode] = useState('sign'); // 'sign' or 'speech'

    const handleGestureDetected = useCallback(async (result) => {
        setDetectedGesture(result.gesture);
        setDetectedConfidence(result.confidence);

        // Check for emergency phrases
        const isEmergency = EMERGENCY_PHRASES.some(
            ep => ep.phrase.toLowerCase() === result.gesture.toLowerCase()
        );
        if (isEmergency && onEmergency) {
            onEmergency(result.gesture);
        }

        // Auto-speak
        if (autoSpeak) {
            speechService.speak(result.gesture, { rate: 0.9 });
        }

        // Log to backend
        try {
            await logSignPrediction(result.gesture, result.confidence);
        } catch (e) {
            // Silent fail — don't break UX
        }

        // Add to local log
        setTranslationLog(prev => [{
            type: 'sign',
            text: result.gesture,
            confidence: result.confidence,
            time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
    }, [autoSpeak, onEmergency]);

    const handleSpeechTranscription = useCallback(async (text, confidence) => {
        // Log to backend
        try {
            await logSpeechToText(text, confidence);
        } catch (e) {}

        setTranslationLog(prev => [{
            type: 'speech',
            text,
            confidence,
            time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
    }, []);

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 pt-20 page-enter' },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8' },
                React.createElement('div', null,
                    React.createElement('h1', { className: 'text-3xl font-bold text-slate-900' },
                        '🤟 ',
                        React.createElement('span', { className: 'gradient-text' }, 'Translator')
                    ),
                    React.createElement('p', { className: 'text-slate-500 mt-1' },
                        'Real-time sign language to text and speech translation'
                    )
                ),
                React.createElement('div', { className: 'flex items-center gap-3' },
                    // Mode toggle
                    React.createElement('div', { className: 'flex bg-slate-100 rounded-xl p-1' },
                        React.createElement('button', {
                            onClick: () => setMode('sign'),
                            className: `px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                mode === 'sign' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'
                            }`,
                            id: 'mode-sign'
                        }, '🤟 Sign'),
                        React.createElement('button', {
                            onClick: () => setMode('speech'),
                            className: `px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                mode === 'speech' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'
                            }`,
                            id: 'mode-speech'
                        }, '🎤 Speech')
                    ),
                    // Auto-speak toggle
                    React.createElement('button', {
                        onClick: () => setAutoSpeak(!autoSpeak),
                        className: `px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                            autoSpeak
                                ? 'bg-blue-50 text-blue-600 border-blue-200'
                                : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`,
                        id: 'auto-speak-toggle'
                    }, autoSpeak ? '🔊 Auto-Speak ON' : '🔇 Auto-Speak OFF')
                )
            ),

            // Main split layout
            React.createElement('div', { className: 'flex flex-col lg:flex-row gap-6 split-layout' },
                // Left: Input panel
                React.createElement('div', { className: 'flex-1 space-y-6' },
                    mode === 'sign'
                        ? React.createElement('div', null,
                            React.createElement('div', { className: 'card overflow-hidden' },
                                React.createElement(WebcamFeed, {
                                    onGestureDetected: handleGestureDetected,
                                    isActive: webcamActive
                                })
                            ),
                            React.createElement('div', { className: 'flex gap-2 mt-3' },
                                React.createElement('button', {
                                    onClick: () => setWebcamActive(!webcamActive),
                                    className: `px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                                        webcamActive
                                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                                    }`,
                                    id: 'webcam-toggle'
                                }, webcamActive ? '📷 Camera Active' : '📷 Camera Paused')
                            )
                        )
                        : React.createElement('div', { className: 'card p-6' },
                            React.createElement(SpeechToText, {
                                onTranscription: handleSpeechTranscription,
                                fontSize: 20
                            })
                        )
                ),

                // Right: Output panel
                React.createElement('div', { className: 'flex-1 space-y-6' },
                    // Translation output
                    React.createElement('div', { className: 'card p-6' },
                        React.createElement('h3', { className: 'text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4' },
                            '📝 Translation Output'
                        ),
                        React.createElement(TranslationOutput, {
                            gesture: detectedGesture,
                            confidence: detectedConfidence,
                            fontSize: 32
                        })
                    ),

                    // Recent translations
                    React.createElement('div', { className: 'card p-6' },
                        React.createElement('h3', { className: 'text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4' },
                            '📋 Recent Translations'
                        ),
                        translationLog.length > 0
                            ? React.createElement('div', { className: 'space-y-2 max-h-64 overflow-y-auto' },
                                translationLog.map((item, i) =>
                                    React.createElement('div', {
                                        key: i,
                                        className: 'flex items-center justify-between py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors'
                                    },
                                        React.createElement('div', { className: 'flex items-center gap-3' },
                                            React.createElement('span', { className: 'text-sm' },
                                                item.type === 'sign' ? '🤟' : '🎤'
                                            ),
                                            React.createElement('span', { className: 'font-medium text-slate-700 text-sm' }, item.text)
                                        ),
                                        React.createElement('div', { className: 'flex items-center gap-3' },
                                            React.createElement('span', { className: 'text-xs text-slate-400' },
                                                `${Math.round(item.confidence * 100)}%`
                                            ),
                                            React.createElement('span', { className: 'text-xs text-slate-400' }, item.time)
                                        )
                                    )
                                )
                            )
                            : React.createElement('p', { className: 'text-slate-400 text-sm text-center py-8 italic' },
                                'Translations will appear here as you sign or speak'
                            )
                    ),

                    // Emergency quick actions
                    React.createElement('div', { className: 'card p-6 border-red-100' },
                        React.createElement('h3', { className: 'text-sm font-semibold text-red-500 uppercase tracking-wider mb-3' },
                            '🚨 Quick Emergency'
                        ),
                        React.createElement('div', { className: 'flex flex-wrap gap-2' },
                            EMERGENCY_PHRASES.slice(0, 3).map(ep =>
                                React.createElement('button', {
                                    key: ep.phrase,
                                    onClick: () => onEmergency && onEmergency(ep.phrase),
                                    className: 'btn-emergency text-sm px-4 py-2 rounded-xl',
                                }, `${ep.icon} ${ep.phrase}`)
                            )
                        )
                    )
                )
            )
        )
    );
}
