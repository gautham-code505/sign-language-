/**
 * SignalBridge AI — TranslationOutput Component
 * Displays detected gesture with confidence and speech controls.
 */

import React, { useState, useCallback } from 'react';
import { speechService } from '../services/speechService.js';

export default function TranslationOutput({ gesture, confidence, fontSize = 32 }) {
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

    return React.createElement('div', { className: 'space-y-4' },
        // Main output
        React.createElement('div', {
            className: 'p-6 rounded-xl bg-gradient-to-br from-indigo-50/80 to-violet-50/80 dark:from-indigo-950/30 dark:to-violet-950/20 border border-indigo-100/60 dark:border-indigo-900/30 min-h-[140px] flex flex-col items-center justify-center text-center',
            role: 'status',
            'aria-live': 'polite',
        },
            gesture
                ? React.createElement('div', { className: 'fade-in-up' },
                    React.createElement('p', {
                        className: 'text-slate-500 dark:text-slate-400 text-[11px] font-semibold uppercase tracking-widest mb-2'
                    }, 'Detected Sign'),
                    React.createElement('p', {
                        className: 'gradient-text font-bold leading-tight mb-4 font-display',
                        style: { fontSize: `${fontSize}px` }
                    }, gesture),
                    // Confidence bar
                    React.createElement('div', { className: 'max-w-xs mx-auto w-full' },
                        React.createElement('div', { className: 'flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5' },
                            React.createElement('span', { className: 'font-medium' }, 'Confidence'),
                            React.createElement('span', { className: 'font-bold tabular-nums' }, `${confidencePercent}%`)
                        ),
                        React.createElement('div', { className: 'confidence-bar' },
                            React.createElement('div', {
                                className: `confidence-fill ${confidenceClass}`,
                                style: { width: `${confidencePercent}%` }
                            })
                        )
                    )
                )
                : React.createElement('div', { className: 'text-slate-400 dark:text-slate-500' },
                    React.createElement('div', {
                        className: 'w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl'
                    }, '🤟'),
                    React.createElement('p', { className: 'font-semibold text-sm' }, 'Show a sign to begin'),
                    React.createElement('p', { className: 'text-xs mt-1 text-slate-400 dark:text-slate-500' }, 'Position your hand in front of the camera')
                )
        ),

        // Speech controls
        gesture && React.createElement('div', { className: 'flex items-center gap-2' },
            React.createElement('button', {
                onClick: isSpeaking ? stopSpeaking : speakGesture,
                className: `flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
                    isSpeaking
                        ? 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/30 hover:bg-red-100 dark:hover:bg-red-950/30'
                        : 'btn-primary shadow-lg shadow-indigo-500/20'
                }`,
                id: 'speak-gesture'
            },
                React.createElement('span', null, isSpeaking ? '⏹ Stop Speaking' : `🔊 Speak "${gesture}"`)
            )
        )
    );
}
