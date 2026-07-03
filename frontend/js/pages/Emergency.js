/**
 * SignalBridge AI — Emergency Page
 * Premium emergency communication panel with alert cards, sirens, and event log.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { EMERGENCY_PHRASES } from '../utils/constants.js';
import { logEmergency, getEmergencyHistory } from '../services/api.js';
import { speechService } from '../services/speechService.js';

let emergencyOscillators = [];
let audioCtx = null;

function playSiren() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        stopSiren();

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(880, audioCtx.currentTime + 0.5);
        osc.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 1.0);

        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        let sweepInterval = setInterval(() => {
            if (audioCtx.state === 'suspended') return;
            osc.frequency.setValueAtTime(440, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(880, audioCtx.currentTime + 0.5);
            osc.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 1.0);
        }, 1000);

        gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);
        osc.start();
        emergencyOscillators.push({ osc, gainNode, interval: sweepInterval });
    } catch (e) {
        console.error("AudioContext failed to play siren:", e);
    }
}

function stopSiren() {
    emergencyOscillators.forEach(({ osc, gainNode, interval }) => {
        try {
            clearInterval(interval);
            osc.stop();
            osc.disconnect();
            gainNode.disconnect();
        } catch (e) {}
    });
    emergencyOscillators = [];
}

export default function Emergency() {
    const [activeAlert, setActiveAlert] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [countdown, setCountdown] = useState(15);
    const timerRef = React.useRef(null);

    useEffect(() => {
        loadHistory();
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            stopSiren();
        };
    }, []);

    async function loadHistory() {
        try {
            const data = await getEmergencyHistory(20);
            setEvents(data);
        } catch (e) {
            console.error('Failed to load emergency history:', e);
        } finally {
            setLoading(false);
        }
    }

    const triggerEmergency = useCallback(async (phrase, severity) => {
        setActiveAlert({ phrase, severity, time: new Date() });
        setCountdown(15);

        speechService.speakEmergency(phrase);
        playSiren();

        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        try {
            await logEmergency(phrase, severity);
            await loadHistory();
        } catch (e) {
            console.error('Failed to log emergency:', e);
        }
    }, []);

    const dismissAlert = useCallback(() => {
        setActiveAlert(null);
        stopSiren();
        speechService.stopSpeaking();
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter' },
        // Alarm Overlay
        activeAlert && React.createElement('div', {
            className: 'fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center text-white bg-slate-950/95',
        },
            React.createElement('div', { className: 'absolute inset-0 border-[6px] border-red-500 animate-pulse pointer-events-none' }),
            React.createElement('div', { className: 'max-w-md bg-slate-900/80 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl space-y-5 animate-scale-up' },
                React.createElement('div', { className: 'w-16 h-16 mx-auto rounded-2xl bg-red-500/20 flex items-center justify-center text-4xl animate-bounce' }, '🚨'),
                React.createElement('h2', { className: 'text-2xl font-display font-black tracking-tight' }, 'EMERGENCY ACTIVE'),
                React.createElement('p', { className: 'text-xl font-bold text-red-400' }, `"${activeAlert.phrase}"`),
                React.createElement('p', { className: 'text-slate-400 text-xs leading-relaxed' }, 
                    'Alert has been broadcasted. Emergency notification channels have been activated.'
                ),
                React.createElement('div', { className: 'bg-white/[0.06] px-4 py-2.5 rounded-lg text-sm font-semibold inline-block border border-white/[0.06]' },
                    countdown > 0 ? `Simulating response in ${countdown}s` : '✓ Responder channels alerted'
                ),
                React.createElement('button', {
                    onClick: dismissAlert,
                    className: 'w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]'
                }, '✕ Cancel / Mute Alarm')
            )
        ),

        React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'mb-8' },
                React.createElement('div', { className: 'flex items-center gap-2 mb-1' },
                    React.createElement('span', { className: 'text-xs text-slate-400 dark:text-slate-500 font-medium' }, 'Platform'),
                    React.createElement('span', { className: 'text-xs text-slate-300 dark:text-slate-600' }, '/'),
                    React.createElement('span', { className: 'text-xs text-red-500 dark:text-red-400 font-semibold' }, 'Emergency')
                ),
                React.createElement('h1', { className: 'text-2xl font-display font-black text-slate-900 dark:text-white' },
                    'Emergency Broadcast Center'
                ),
                React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 mt-0.5 text-[13px]' },
                    'Tap a card to broadcast a synthesized voice alert and log the emergency.'
                )
            ),

            // Emergency Cards Grid
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10' },
                EMERGENCY_PHRASES.map((ep, i) =>
                    React.createElement('button', {
                        key: ep.phrase,
                        onClick: () => triggerEmergency(ep.phrase, ep.severity),
                        className: `card card-interactive p-5 text-left group border-l-[3px] ${
                            ep.severity === 'critical' ? 'border-l-red-500' : 'border-l-orange-500'
                        }`,
                        'aria-label': `Trigger emergency: ${ep.phrase}`,
                        id: `emergency-${ep.phrase.replace(/\s/g, '-').toLowerCase()}`
                    },
                        React.createElement('div', { className: 'text-3xl mb-3 group-hover:scale-110 transition-transform' }, ep.icon),
                        React.createElement('h3', { className: 'text-base font-bold text-slate-900 dark:text-white mb-1 group-hover:text-red-500 transition-colors' }, ep.phrase),
                        React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed mb-3' }, ep.description),
                        React.createElement('div', { className: 'flex items-center gap-2' },
                            React.createElement('span', {
                                className: `inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    ep.severity === 'critical'
                                        ? 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400'
                                        : 'bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400'
                                }`
                            }, ep.severity.toUpperCase()),
                            React.createElement('span', { className: 'text-[10px] text-slate-400 dark:text-slate-500 font-medium' }, 'Tap to trigger')
                        )
                    )
                )
            ),

            // Activity Logs
            React.createElement('div', { className: 'card p-5' },
                React.createElement('h3', { className: 'text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4' },
                    'Broadcast Activity Logs'
                ),
                loading
                    ? React.createElement('div', { className: 'space-y-2' },
                        Array.from({ length: 3 }).map((_, i) =>
                            React.createElement('div', { key: i, className: 'skeleton h-14 rounded-lg' })
                        )
                    )
                    : events.length > 0
                        ? React.createElement('div', { className: 'space-y-1.5' },
                            events.map((event, i) =>
                                React.createElement('div', {
                                    key: event.id || i,
                                    className: 'flex items-center justify-between py-3 px-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 hover:bg-red-50/20 dark:hover:bg-red-950/10 transition-colors'
                                },
                                    React.createElement('div', { className: 'flex items-center gap-3' },
                                        React.createElement('span', { className: 'text-lg' },
                                            EMERGENCY_PHRASES.find(ep => ep.phrase === event.phrase)?.icon || '🚨'
                                        ),
                                        React.createElement('div', null,
                                            React.createElement('p', { className: 'font-bold text-slate-700 dark:text-slate-300 text-xs' }, event.phrase),
                                            React.createElement('p', { className: 'text-[10px] text-slate-400 dark:text-slate-500 font-medium tabular-nums' },
                                                new Date(event.timestamp).toLocaleString()
                                            )
                                        )
                                    ),
                                    React.createElement('span', {
                                        className: `inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                            event.severity === 'critical'
                                                ? 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400'
                                                : 'bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400'
                                        }`
                                    }, event.severity.toUpperCase())
                                )
                            )
                        )
                        : React.createElement('div', { className: 'text-center py-12' },
                            React.createElement('div', {
                                className: 'w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl'
                            }, '🚨'),
                            React.createElement('p', { className: 'text-slate-400 dark:text-slate-500 text-xs font-semibold' },
                                'No emergency events logged yet'
                            )
                        )
            )
        )
    );
}
