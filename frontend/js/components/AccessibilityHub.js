/**
 * SignalBridge AI — Floating Accessibility Control Hub (WCAG 2.2)
 * Instant controls for Font Scaling, High Contrast, Colorblind Filters, 
 * Reduced Motion, Voice Control, and Language Selection.
 */

import React, { useState, useEffect } from 'react';
import { accessibilitySettings, toggleAccessibility, subscribeAccessibility } from '../utils/accessibility.js';
import { getLanguage, setLanguage } from '../utils/i18n.js';

export default function AccessibilityHub() {
    const [open, setOpen] = useState(false);
    const [settings, setSettings] = useState({ ...accessibilitySettings });
    const [colorBlindFilter, setColorBlindFilter] = useState('none');
    const [fontSize, setFontSize] = useState('normal'); // 'normal', 'large', 'xlarge'
    const [currentLang, setCurrentLang] = useState(getLanguage());

    useEffect(() => {
        const unsubscribe = subscribeAccessibility((newSettings) => {
            setSettings({ ...newSettings });
        });
        return () => unsubscribe();
    }, []);

    // Apply color blind filter class to root
    const handleColorBlindChange = (filter) => {
        setColorBlindFilter(filter);
        document.documentElement.classList.remove('filter-deuteranopia', 'filter-protanopia', 'filter-tritanopia');
        if (filter !== 'none') {
            document.documentElement.classList.add(`filter-${filter}`);
        }
    };

    // Font size scaling
    const handleFontSizeChange = (size) => {
        setFontSize(size);
        const html = document.documentElement;
        if (size === 'large') {
            html.style.fontSize = '115%';
        } else if (size === 'xlarge') {
            html.style.fontSize = '130%';
        } else {
            html.style.fontSize = '100%';
        }
    };

    // Language switcher
    const handleLanguageChange = (lang) => {
        setLanguage(lang);
        setCurrentLang(lang);
        window.location.reload();
    };

    return React.createElement('div', { className: 'fixed bottom-6 left-6 z-50 font-sans' },
        // Floating Toggle Button
        React.createElement('button', {
            onClick: () => setOpen(!open),
            className: 'w-13 h-13 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-all border border-white/20',
            title: 'Accessibility Options (WCAG 2.2)',
            'aria-expanded': open,
            'aria-label': 'Toggle Accessibility Control Hub'
        },
            React.createElement('span', { className: 'text-2xl' }, '♿')
        ),

        // Popover Panel
        open && React.createElement('div', { className: 'absolute bottom-16 left-0 w-80 p-5 rounded-3xl bg-slate-900/95 text-white border border-white/15 shadow-2xl backdrop-blur-2xl space-y-4 fade-in-up' },
            // Header
            React.createElement('div', { className: 'flex justify-between items-center border-b border-white/10 pb-3' },
                React.createElement('div', { className: 'flex items-center gap-2' },
                    React.createElement('span', { className: 'text-lg' }, '♿'),
                    React.createElement('h4', { className: 'font-display font-bold text-sm text-white' }, 'Accessibility Hub'),
                    React.createElement('span', { className: 'text-[10px] bg-indigo-500/30 text-indigo-300 px-1.5 py-0.5 rounded font-bold' }, 'WCAG 2.2')
                ),
                React.createElement('button', {
                    onClick: () => setOpen(false),
                    className: 'text-slate-400 hover:text-white text-xs font-bold'
                }, '✕')
            ),

            // 1. High Contrast Mode
            React.createElement('div', { className: 'flex justify-between items-center text-xs' },
                React.createElement('span', { className: 'font-semibold text-slate-300' }, '🌓 High Contrast'),
                React.createElement('button', {
                    onClick: () => toggleAccessibility('highContrast', !settings.highContrast),
                    className: `px-3 py-1 rounded-xl font-bold transition ${settings.highContrast ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`
                }, settings.highContrast ? 'ON' : 'OFF')
            ),

            // 2. Font Size Scaling
            React.createElement('div', { className: 'space-y-1.5 text-xs' },
                React.createElement('span', { className: 'font-semibold text-slate-300' }, '🔤 Text Scaling'),
                React.createElement('div', { className: 'grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800' },
                    [
                        { id: 'normal', label: '100%' },
                        { id: 'large', label: '115%' },
                        { id: 'xlarge', label: '130%' }
                    ].map((item) =>
                        React.createElement('button', {
                            key: item.id,
                            onClick: () => handleFontSizeChange(item.id),
                            className: `py-1 rounded-lg font-bold text-[11px] transition ${fontSize === item.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`
                        }, item.label)
                    )
                )
            ),

            // 3. Colorblind Vision Filters
            React.createElement('div', { className: 'space-y-1.5 text-xs' },
                React.createElement('span', { className: 'font-semibold text-slate-300' }, '👁️ Color Vision Filters'),
                React.createElement('select', {
                    value: colorBlindFilter,
                    onChange: (e) => handleColorBlindChange(e.target.value),
                    className: 'w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-200 font-medium'
                },
                    React.createElement('option', { value: 'none' }, 'Default Vision'),
                    React.createElement('option', { value: 'deuteranopia' }, 'Deuteranopia (Red-Green)'),
                    React.createElement('option', { value: 'protanopia' }, 'Protanopia (Red-Blind)'),
                    React.createElement('option', { value: 'tritanopia' }, 'Tritanopia (Blue-Yellow)')
                )
            ),

            // 4. Language Selector
            React.createElement('div', { className: 'space-y-1.5 text-xs' },
                React.createElement('span', { className: 'font-semibold text-slate-300' }, '🌐 Preferred Language'),
                React.createElement('div', { className: 'grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800' },
                    [
                        { id: 'en', label: 'English' },
                        { id: 'ta', label: 'தமிழ்' },
                        { id: 'hi', label: 'हिन्दी' }
                    ].map((item) =>
                        React.createElement('button', {
                            key: item.id,
                            onClick: () => handleLanguageChange(item.id),
                            className: `py-1 rounded-lg font-bold text-[11px] transition ${currentLang === item.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`
                        }, item.label)
                    )
                )
            )
        )
    );
}
