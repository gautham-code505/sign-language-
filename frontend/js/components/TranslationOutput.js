/**
 * SignalBridge AI — TranslationOutput Component
 * Displays detected gesture with confidence and speech controls.
 */

import React, { useState, useCallback } from 'react';
import { speechService } from '../services/speechService.js';

export default function TranslationOutput({ gesture, confidence, fontSize = 24 }) {
    const [isSpeaking, setIsSpeaking] = useState(false);

    const speakGesture = useCallback(() => {
        if (!gesture) return;
        setIsSpeaking(true);
        speechService.speak(gesture, {
            rate: 0.9,
            onEnd: () => setIsSpeaking(false),
        });
    }, [gesture]);

    const stopSpeaking = useCallback(() => {
        speechService.stopSpeaking();
        setIsSpeaking(false);
    }, []);

    const confidencePercent = Math.round((confidence || 0) * 100);
    const confidenceClass = confidencePercent >= 80 ? 'high' : confidencePercent >= 50 ? '' : 'low';

    return React.createElement('div', { className: 'space-y-5' },
        // Main output
        React.createElement('div', {
            className: 'p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-100 min-h-[140px] flex flex-col items-center justify-center text-center',
            role: 'status',
            'aria-live': 'polite',
        },
            gesture
                ? React.createElement('div', null,
                    React.createElement('p', {
                        className: 'text-slate-500 text-sm font-medium uppercase tracking-wider mb-2'
                    }, 'Detected Sign'),
                    React.createElement('p', {
                        className: 'gradient-text font-bold leading-tight mb-3',
                        style: { fontSize: `${fontSize}px` }
                    }, gesture),
                    // Confidence bar
                    React.createElement('div', { className: 'max-w-xs mx-auto w-full' },
                        React.createElement('div', { className: 'flex justify-between text-xs text-slate-500 mb-1' },
                            React.createElement('span', null, 'Confidence'),
                            React.createElement('span', { className: 'font-semibold' }, `${confidencePercent}%`)
                        ),
                        React.createElement('div', { className: 'confidence-bar' },
                            React.createElement('div', {
                                className: `confidence-fill ${confidenceClass}`,
                                style: { width: `${confidencePercent}%` }
                            })
                        )
                    )
                )
                : React.createElement('div', { className: 'text-slate-400' },
                    React.createElement('p', { className: 'text-4xl mb-3' }, '🤟'),
                    React.createElement('p', { className: 'font-medium' }, 'Show a sign to begin'),
                    React.createElement('p', { className: 'text-sm mt-1' }, 'Position your hand in front of the camera')
                )
        ),

        // Speech controls
        gesture && React.createElement('div', { className: 'flex items-center gap-3' },
            React.createElement('button', {
                onClick: isSpeaking ? stopSpeaking : speakGesture,
                className: `flex-1 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                    isSpeaking
                        ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                        : 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40'
                }`,
                id: 'speak-gesture'
            },
                isSpeaking ? '⏹ Stop Speaking' : `🔊 Speak "${gesture}"`
            )
        )
    );
}
