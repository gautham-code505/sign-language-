/**
 * SignalBridge AI — Settings Page
 * Language, accessibility, and speech configuration with full dark mode support.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { LANGUAGES } from '../utils/constants.js';
import { getSettings, updateSettings } from '../services/api.js';
import { accessibilitySettings, toggleAccessibility, subscribeAccessibility } from '../utils/accessibility.js';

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
    const [a11y, setA11y] = useState(accessibilitySettings);

    useEffect(() => {
        const unsub = subscribeAccessibility(setA11y);
        return () => unsub();
    }, []);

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
        return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20' },
            React.createElement('div', { className: 'max-w-2xl mx-auto px-6 py-8 space-y-4' },
                Array.from({ length: 4 }).map((_, i) =>
                    React.createElement('div', { key: i, className: 'skeleton h-24 rounded-xl' })
                )
            )
        );
    }

    // Toggle component
    const Toggle = ({ checked, onChange, color = 'indigo', id, ariaLabel }) =>
        React.createElement('button', {
            onClick: onChange,
            className: `relative w-12 h-6 rounded-full transition-colors duration-300 ${
                checked
                    ? (color === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-500')
                    : 'bg-slate-200 dark:bg-slate-700'
            }`,
            id,
            role: 'switch',
            'aria-checked': checked,
            'aria-label': ariaLabel
        },
            React.createElement('span', {
                className: `absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ${
                    checked ? 'translate-x-6' : ''
                }`
            })
        );

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter' },
        React.createElement('div', { className: 'max-w-2xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'mb-8' },
                React.createElement('div', { className: 'flex items-center gap-2 mb-1' },
                    React.createElement('span', { className: 'text-xs text-slate-400 dark:text-slate-500 font-medium' }, 'Platform'),
                    React.createElement('span', { className: 'text-xs text-slate-300 dark:text-slate-600' }, '/'),
                    React.createElement('span', { className: 'text-xs text-indigo-500 dark:text-indigo-400 font-semibold' }, 'Settings')
                ),
                React.createElement('h1', { className: 'text-2xl font-display font-black text-slate-900 dark:text-white' },
                    'Settings'
                ),
                React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 mt-0.5 text-[13px]' },
                    'Customize your SignalBridge AI experience'
                )
            ),

            React.createElement('div', { className: 'space-y-4' },
                // Language Settings
                React.createElement('div', { className: 'card p-5' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-4' },
                        React.createElement('div', {
                            className: 'w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-base'
                        }, '🌐'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-sm text-slate-900 dark:text-white' }, 'Language'),
                            React.createElement('p', { className: 'text-[11px] text-slate-500 dark:text-slate-400' }, 'Preferred language for speech and text')
                        )
                    ),
                    React.createElement('select', {
                        value: settings.language,
                        onChange: (e) => handleChange('language', e.target.value),
                        className: 'w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-white text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all',
                        id: 'language-select'
                    },
                        LANGUAGES.map(lang =>
                            React.createElement('option', { key: lang.code, value: lang.code }, lang.name)
                        )
                    )
                ),

                // Accessibility Settings
                React.createElement('div', { className: 'card p-5' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-4' },
                        React.createElement('div', {
                            className: 'w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 flex items-center justify-center text-base'
                        }, '♿'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-sm text-slate-900 dark:text-white' }, 'Accessibility'),
                            React.createElement('p', { className: 'text-[11px] text-slate-500 dark:text-slate-400' }, 'Visual settings for better readability')
                        )
                    ),
                    React.createElement('div', { className: 'space-y-5' },
                        // Font size
                        React.createElement('div', null,
                            React.createElement('div', { className: 'flex justify-between items-center mb-2' },
                                React.createElement('label', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'Font Size'),
                                React.createElement('span', { className: 'text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded-md tabular-nums' },
                                    `${settings.font_size}px`
                                )
                            ),
                            React.createElement('input', {
                                type: 'range',
                                min: 12,
                                max: 48,
                                value: settings.font_size,
                                onChange: (e) => handleChange('font_size', parseInt(e.target.value)),
                                className: 'w-full accent-indigo-500',
                                id: 'font-size-slider'
                            }),
                            React.createElement('div', { className: 'flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1' },
                                React.createElement('span', null, '12px'),
                                React.createElement('span', null, '48px')
                            )
                        ),
                        // Preview
                        React.createElement('div', {
                            className: 'p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800'
                        },
                            React.createElement('p', { className: 'text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mb-2' }, 'Preview'),
                            React.createElement('p', {
                                className: 'text-slate-900 dark:text-white font-medium',
                                style: { fontSize: `${settings.font_size}px` }
                            }, 'Hello, I need help please.')
                        ),
                        // High contrast toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'High Contrast Mode'),
                                React.createElement('p', { className: 'text-[10px] text-slate-400 dark:text-slate-500' }, 'Increase contrast for better visibility')
                            ),
                            Toggle({
                                checked: settings.high_contrast === 1,
                                onChange: () => handleChange('high_contrast', settings.high_contrast ? 0 : 1),
                                id: 'high-contrast-toggle',
                                ariaLabel: 'Toggle high contrast mode'
                            })
                        ),
                        // Large Text toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'Large Text Mode'),
                                React.createElement('p', { className: 'text-[10px] text-slate-400 dark:text-slate-500' }, 'Scale UI elements for better legibility')
                            ),
                            Toggle({
                                checked: a11y.largeText,
                                onChange: () => toggleAccessibility('largeText', !a11y.largeText),
                                id: 'large-text-toggle',
                                ariaLabel: 'Toggle large text mode'
                            })
                        ),
                        // Left Handed toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'Left-Handed Mode'),
                                React.createElement('p', { className: 'text-[10px] text-slate-400 dark:text-slate-500' }, 'Flip camera and shift primary controls')
                            ),
                            Toggle({
                                checked: a11y.leftHanded,
                                onChange: () => toggleAccessibility('leftHanded', !a11y.leftHanded),
                                id: 'left-handed-toggle',
                                ariaLabel: 'Toggle left-handed mode'
                            })
                        ),
                        // Voice Controls toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'Voice Controls'),
                                React.createElement('p', { className: 'text-[10px] text-slate-400 dark:text-slate-500' }, 'Navigate UI using voice commands')
                            ),
                            Toggle({
                                checked: a11y.voiceControl,
                                onChange: () => toggleAccessibility('voiceControl', !a11y.voiceControl),
                                id: 'voice-control-toggle',
                                ariaLabel: 'Toggle voice controls'
                            })
                        )
                    )
                ),

                // Speech Settings
                React.createElement('div', { className: 'card p-5' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-4' },
                        React.createElement('div', {
                            className: 'w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-base'
                        }, '🔊'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-sm text-slate-900 dark:text-white' }, 'Speech'),
                            React.createElement('p', { className: 'text-[11px] text-slate-500 dark:text-slate-400' }, 'Text-to-speech configuration')
                        )
                    ),
                    React.createElement('div', { className: 'space-y-5' },
                        // Speech rate
                        React.createElement('div', null,
                            React.createElement('div', { className: 'flex justify-between items-center mb-2' },
                                React.createElement('label', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'Speech Rate'),
                                React.createElement('span', { className: 'text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-md tabular-nums' },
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
                            React.createElement('div', { className: 'flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1' },
                                React.createElement('span', null, 'Slow (0.5x)'),
                                React.createElement('span', null, 'Fast (3.0x)')
                            )
                        ),
                        // Auto-speak toggle
                        React.createElement('div', { className: 'flex items-center justify-between' },
                            React.createElement('div', null,
                                React.createElement('p', { className: 'text-xs font-medium text-slate-700 dark:text-slate-300' }, 'Auto-Speak Translations'),
                                React.createElement('p', { className: 'text-[10px] text-slate-400 dark:text-slate-500' }, 'Automatically speak detected signs aloud')
                            ),
                            Toggle({
                                checked: settings.auto_speak === 1,
                                onChange: () => handleChange('auto_speak', settings.auto_speak ? 0 : 1),
                                color: 'emerald',
                                id: 'auto-speak-toggle',
                                ariaLabel: 'Toggle auto-speak'
                            })
                        )
                    )
                ),

                // Keyboard Shortcuts (UI only)
                React.createElement('div', { className: 'card p-5' },
                    React.createElement('div', { className: 'flex items-center gap-3 mb-4' },
                        React.createElement('div', {
                            className: 'w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-base'
                        }, '⌨️'),
                        React.createElement('div', null,
                            React.createElement('h3', { className: 'font-semibold text-sm text-slate-900 dark:text-white' }, 'Keyboard Shortcuts'),
                            React.createElement('p', { className: 'text-[11px] text-slate-500 dark:text-slate-400' }, 'Quick navigation keys')
                        )
                    ),
                    React.createElement('div', { className: 'space-y-2' },
                        [
                            { keys: 'Alt + T', desc: 'Open Translator' },
                            { keys: 'Alt + E', desc: 'Emergency Center' },
                            { keys: 'Alt + D', desc: 'Dashboard' },
                            { keys: 'Alt + K', desc: 'Toggle Dark Mode' },
                        ].map((shortcut, i) =>
                            React.createElement('div', { key: i, className: 'flex items-center justify-between py-1.5' },
                                React.createElement('span', { className: 'text-xs text-slate-600 dark:text-slate-400' }, shortcut.desc),
                                React.createElement('kbd', {
                                    className: 'px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400'
                                }, shortcut.keys)
                            )
                        )
                    )
                ),

                // Save button
                React.createElement('div', { className: 'flex items-center gap-3 pt-2' },
                    React.createElement('button', {
                        onClick: handleSave,
                        disabled: saving,
                        className: `btn-primary px-6 py-2.5 rounded-lg text-sm ${saving ? 'opacity-60 cursor-wait' : ''}`,
                        id: 'save-settings'
                    },
                        React.createElement('span', null,
                            saving ? '💾 Saving...' : saved ? '✓ Saved!' : '💾 Save Settings'
                        )
                    ),
                    saved && React.createElement('span', { className: 'text-emerald-600 dark:text-emerald-400 text-xs font-semibold fade-in-up' },
                        '✓ Settings saved successfully'
                    )
                )
            )
        )
    );
}
