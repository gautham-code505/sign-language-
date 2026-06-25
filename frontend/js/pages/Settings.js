/**
 * SignalBridge AI — Settings Page
 * Language, accessibility, and speech configuration.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { LANGUAGES } from '../utils/constants.js';
import { getSettings, updateSettings } from '../services/api.js';

export default function Settings() {
    const [settings, setSettings] = useState({
        language: 'en',
        font_size: 18,
        speech_rate: 1.0,
        high_contrast: 0,
        auto_speak: 1,
    });
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSettings();
    }, []);

    async function loadSettings() {
        try {
            const data = await getSettings();
            setSettings(data);
        } catch (e) {
            console.error('Failed to load settings:', e);
        } finally {
            setLoading(false);
        }
    }

    const handleChange = useCallback((key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setSaved(false);
    }, []);

    const handleSave = useCallback(async () => {
        setSaving(true);
        try {
            await updateSettings(settings);
            setSaved(true);
            // Apply high contrast
            document.body.classList.toggle('high-contrast', settings.high_contrast === 1);
            setTimeout(() => setSaved(false), 3000);
        } catch (e) {
            console.error('Failed to save settings:', e);
        } finally {
            setSaving(false);
        }
    }, [settings]);

    if (loading) {
        return React.createElement('div', { className: 'min-h-screen bg-slate-50 pt-20' },
            React.createElement('div', { className: 'max-w-3xl mx-auto px-6 py-8 space-y-6' },
                Array.from({ length: 4 }).map((_, i) =>
                    React.createElement('div', { key: i, className: 'skeleton h-24 rounded-2xl' })
                )
            )
        );
    }

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 pt-20 page-enter' },
        React.createElement('div', { className: 'max-w-3xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'mb-8' },
                React.createElement('h1', { className: 'text-3xl font-bold text-slate-900' },
                    '⚙️ ',
                    React.createElement('span', { className: 'gradient-text' }, 'Settings')
                ),
                React.createElement('p', { className: 'text-slate-500 mt-1' },
                    'Customize your SignalBridge AI experience'
                )
            ),

            React.createElement('div', { className: 'space-y-6' },
                // Language Settings
                React.createElement('div', { className: 'card p-6' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-5' },
                        React.createElement('div', {
                            className: 'w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg'
                        }, '🌐'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-slate-900' }, 'Language'),
                            React.createElement('p', { className: 'text-sm text-slate-500' }, 'Choose your preferred language for speech and text')
                        )
                    ),
                    React.createElement('select', {
                        value: settings.language,
                        onChange: (e) => handleChange('language', e.target.value),
                        className: 'w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all',
                        id: 'language-select'
                    },
                        LANGUAGES.map(lang =>
                            React.createElement('option', { key: lang.code, value: lang.code }, lang.name)
                        )
                    )
                ),

                // Accessibility Settings
                React.createElement('div', { className: 'card p-6' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-5' },
                        React.createElement('div', {
                            className: 'w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg'
                        }, '♿'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-slate-900' }, 'Accessibility'),
                            React.createElement('p', { className: 'text-sm text-slate-500' }, 'Adjust visual settings for better readability')
                        )
                    ),
                    React.createElement('div', { className: 'space-y-5' },
                        // Font size
                        React.createElement('div', null,
                            React.createElement('div', { className: 'flex justify-between items-center mb-2' },
                                React.createElement('label', { className: 'text-sm font-medium text-slate-700' }, 'Font Size'),
                                React.createElement('span', { className: 'text-sm font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg' },
                                    `${settings.font_size}px`
                                )
                            ),
                            React.createElement('input', {
                                type: 'range',
                                min: 12,
                                max: 48,
                                value: settings.font_size,
                                onChange: (e) => handleChange('font_size', parseInt(e.target.value)),
                                className: 'w-full accent-blue-500',
                                id: 'font-size-slider'
                            }),
                            React.createElement('div', { className: 'flex justify-between text-xs text-slate-400 mt-1' },
                                React.createElement('span', null, '12px'),
                                React.createElement('span', null, '48px')
                            )
                        ),
                        // Preview
                        React.createElement('div', {
                            className: 'p-4 rounded-xl bg-slate-50 border border-slate-200'
                        },
                            React.createElement('p', { className: 'text-slate-500 text-xs uppercase tracking-wider mb-2' }, 'Preview'),
                            React.createElement('p', {
                                className: 'text-slate-900 font-medium',
                                style: { fontSize: `${settings.font_size}px` }
                            }, 'Hello, I need help please.')
                        ),
                        // High contrast toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-sm font-medium text-slate-700' }, 'High Contrast Mode'),
                                React.createElement('p', { className: 'text-xs text-slate-400' }, 'Increase contrast for better visibility')
                            ),
                            React.createElement('button', {
                                onClick: () => handleChange('high_contrast', settings.high_contrast ? 0 : 1),
                                className: `relative w-14 h-7 rounded-full transition-colors duration-300 ${
                                    settings.high_contrast ? 'bg-blue-500' : 'bg-slate-200'
                                }`,
                                id: 'high-contrast-toggle',
                                role: 'switch',
                                'aria-checked': settings.high_contrast === 1
                            },
                                React.createElement('span', {
                                    className: `absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-300 ${
                                        settings.high_contrast ? 'translate-x-7' : ''
                                    }`
                                })
                            )
                        )
                    )
                ),

                // Speech Settings
                React.createElement('div', { className: 'card p-6' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-5' },
                        React.createElement('div', {
                            className: 'w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg'
                        }, '🔊'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-slate-900' }, 'Speech'),
                            React.createElement('p', { className: 'text-sm text-slate-500' }, 'Configure text-to-speech output')
                        )
                    ),
                    React.createElement('div', { className: 'space-y-5' },
                        // Speech rate
                        React.createElement('div', null,
                            React.createElement('div', { className: 'flex justify-between items-center mb-2' },
                                React.createElement('label', { className: 'text-sm font-medium text-slate-700' }, 'Speech Rate'),
                                React.createElement('span', { className: 'text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg' },
                                    `${settings.speech_rate}x`
                                )
                            ),
                            React.createElement('input', {
                                type: 'range',
                                min: 0.5,
                                max: 3.0,
                                step: 0.1,
                                value: settings.speech_rate,
                                onChange: (e) => handleChange('speech_rate', parseFloat(e.target.value)),
                                className: 'w-full accent-emerald-500',
                                id: 'speech-rate-slider'
                            }),
                            React.createElement('div', { className: 'flex justify-between text-xs text-slate-400 mt-1' },
                                React.createElement('span', null, 'Slow (0.5x)'),
                                React.createElement('span', null, 'Fast (3.0x)')
                            )
                        ),
                        // Auto-speak toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-sm font-medium text-slate-700' }, 'Auto-Speak Translations'),
                                React.createElement('p', { className: 'text-xs text-slate-400' }, 'Automatically speak detected signs aloud')
                            ),
                            React.createElement('button', {
                                onClick: () => handleChange('auto_speak', settings.auto_speak ? 0 : 1),
                                className: `relative w-14 h-7 rounded-full transition-colors duration-300 ${
                                    settings.auto_speak ? 'bg-emerald-500' : 'bg-slate-200'
                                }`,
                                id: 'auto-speak-toggle',
                                role: 'switch',
                                'aria-checked': settings.auto_speak === 1
                            },
                                React.createElement('span', {
                                    className: `absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-300 ${
                                        settings.auto_speak ? 'translate-x-7' : ''
                                    }`
                                })
                            )
                        )
                    )
                ),

                // Save button
                React.createElement('div', { className: 'flex items-center gap-4' },
                    React.createElement('button', {
                        onClick: handleSave,
                        disabled: saving,
                        className: `btn-primary px-8 py-3 rounded-xl ${saving ? 'opacity-70 cursor-wait' : ''}`,
                        id: 'save-settings'
                    },
                        React.createElement('span', null,
                            saving ? '💾 Saving...' : saved ? '✅ Saved!' : '💾 Save Settings'
                        )
                    ),
                    saved && React.createElement('span', { className: 'text-emerald-600 text-sm font-medium fade-in-up' },
                        '✓ Settings saved successfully'
                    )
                )
            )
        )
    );
}
