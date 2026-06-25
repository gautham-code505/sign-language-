/**
 * SignalBridge AI — Emergency Page
 * Emergency communication panel with alert cards and event log.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { EMERGENCY_PHRASES } from '../utils/constants.js';
import { logEmergency, getEmergencyHistory } from '../services/api.js';
import { speechService } from '../services/speechService.js';

export default function Emergency() {
    const [activeAlert, setActiveAlert] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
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

        // Speak the phrase loudly
        speechService.speakEmergency(phrase);

        // Log to backend
        try {
            await logEmergency(phrase, severity);
            await loadHistory(); // Refresh list
        } catch (e) {
            console.error('Failed to log emergency:', e);
        }

        // Auto-dismiss after 15 seconds
        setTimeout(() => setActiveAlert(null), 15000);
    }, []);

    const dismissAlert = useCallback(() => {
        setActiveAlert(null);
        speechService.stopSpeaking();
    }, []);

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 pt-20 page-enter' },
        // Active alert banner
        activeAlert && React.createElement('div', {
            className: 'emergency-banner fixed top-16 left-0 right-0 z-40 px-6 py-5 flex items-center justify-between',
            role: 'alert',
            'aria-live': 'assertive',
        },
            React.createElement('div', { className: 'flex items-center gap-4' },
                React.createElement('span', { className: 'text-4xl animate-bounce' }, '🚨'),
                React.createElement('div', null,
                    React.createElement('p', { className: 'text-white font-bold text-2xl' }, activeAlert.phrase),
                    React.createElement('p', { className: 'text-red-100 text-sm mt-0.5' },
                        `Emergency alert active — Speaking phrase aloud — ${activeAlert.severity.toUpperCase()} severity`
                    )
                )
            ),
            React.createElement('button', {
                onClick: dismissAlert,
                className: 'bg-white/20 hover:bg-white/30 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors',
                id: 'dismiss-alert'
            }, 'Dismiss ✕')
        ),

        React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'mb-8' },
                React.createElement('h1', { className: 'text-3xl font-bold text-slate-900' },
                    '🚨 ',
                    React.createElement('span', { className: 'gradient-text-emergency' }, 'Emergency Mode')
                ),
                React.createElement('p', { className: 'text-slate-500 mt-1' },
                    'Tap any card to trigger an emergency alert. The phrase will be spoken aloud and logged.'
                )
            ),

            // Warning box
            React.createElement('div', {
                className: 'bg-red-50 border border-red-200 rounded-2xl p-5 mb-8 flex items-start gap-3'
            },
                React.createElement('span', { className: 'text-2xl flex-shrink-0' }, '⚠️'),
                React.createElement('div', null,
                    React.createElement('p', { className: 'text-red-800 font-semibold' }, 'Emergency Communication Panel'),
                    React.createElement('p', { className: 'text-red-600 text-sm mt-0.5' },
                        'These phrases are designed for critical situations. Each activation is logged, spoken aloud, and triggers visual alerts.'
                    )
                )
            ),

            // Emergency Cards Grid
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12' },
                EMERGENCY_PHRASES.map((ep, i) =>
                    React.createElement('button', {
                        key: ep.phrase,
                        onClick: () => triggerEmergency(ep.phrase, ep.severity),
                        className: `card p-8 text-left group cursor-pointer border-2 transition-all duration-300 hover:border-red-300 active:scale-95 ${
                            activeAlert?.phrase === ep.phrase
                                ? 'border-red-500 bg-red-50 emergency-pulse'
                                : 'border-transparent hover:bg-red-50/50'
                        }`,
                        'aria-label': `Trigger emergency: ${ep.phrase}`,
                        id: `emergency-${ep.phrase.replace(/\s/g, '-').toLowerCase()}`
                    },
                        React.createElement('div', {
                            className: 'text-5xl mb-4 group-hover:scale-110 transition-transform'
                        }, ep.icon),
                        React.createElement('h3', {
                            className: 'text-2xl font-bold text-slate-900 mb-2 group-hover:text-red-600 transition-colors'
                        }, ep.phrase),
                        React.createElement('p', { className: 'text-slate-500 text-sm mb-4' }, ep.description),
                        React.createElement('div', { className: 'flex items-center gap-2' },
                            React.createElement('span', {
                                className: `inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                                    ep.severity === 'critical'
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-orange-100 text-orange-700'
                                }`
                            }, ep.severity.toUpperCase()),
                            React.createElement('span', { className: 'text-xs text-slate-400' }, 'Tap to activate')
                        )
                    )
                )
            ),

            // Recent Emergency Events
            React.createElement('div', { className: 'card p-6' },
                React.createElement('h3', { className: 'text-lg font-bold text-slate-900 mb-4' },
                    '📋 Recent Emergency Events'
                ),
                loading
                    ? React.createElement('div', { className: 'space-y-3' },
                        Array.from({ length: 3 }).map((_, i) =>
                            React.createElement('div', { key: i, className: 'skeleton h-14 rounded-xl' })
                        )
                    )
                    : events.length > 0
                        ? React.createElement('div', { className: 'space-y-2' },
                            events.map((event, i) =>
                                React.createElement('div', {
                                    key: event.id || i,
                                    className: 'flex items-center justify-between py-3 px-4 rounded-xl bg-slate-50 hover:bg-red-50/50 transition-colors'
                                },
                                    React.createElement('div', { className: 'flex items-center gap-3' },
                                        React.createElement('span', { className: 'text-xl' },
                                            EMERGENCY_PHRASES.find(ep => ep.phrase === event.phrase)?.icon || '🚨'
                                        ),
                                        React.createElement('div', null,
                                            React.createElement('p', { className: 'font-semibold text-slate-700 text-sm' }, event.phrase),
                                            React.createElement('p', { className: 'text-xs text-slate-400' },
                                                new Date(event.timestamp).toLocaleString()
                                            )
                                        )
                                    ),
                                    React.createElement('span', {
                                        className: `inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                                            event.severity === 'critical'
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-orange-100 text-orange-700'
                                        }`
                                    }, event.severity.toUpperCase())
                                )
                            )
                        )
                        : React.createElement('p', { className: 'text-slate-400 text-sm text-center py-8 italic' },
                            'No emergency events logged yet'
                        )
            )
        )
    );
}
