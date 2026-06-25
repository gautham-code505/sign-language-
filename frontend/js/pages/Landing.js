/**
 * SignalBridge AI — Landing Page
 * Premium hero, features, mission, and CTA sections.
 */

import React from 'react';

export default function Landing({ onNavigate }) {
    const features = [
        {
            icon: '🤟',
            title: 'Sign Language Translation',
            description: 'Real-time hand gesture detection powered by MediaPipe AI. Your signs become text and speech instantly.',
            color: 'from-blue-500 to-blue-600',
        },
        {
            icon: '🎤',
            title: 'Speech to Text',
            description: 'Hearing people speak, and their words appear as large, readable text on screen. Communication flows both ways.',
            color: 'from-purple-500 to-purple-600',
        },
        {
            icon: '🚨',
            title: 'Emergency Mode',
            description: 'Critical phrases like "Need Doctor" or "Chest Pain" trigger immediate alerts with loud audio and visual warnings.',
            color: 'from-red-500 to-red-600',
        },
        {
            icon: '📊',
            title: 'Translation History',
            description: 'Complete dashboard with translation logs, accuracy metrics, and emergency event tracking for review.',
            color: 'from-emerald-500 to-emerald-600',
        },
    ];

    const stats = [
        { value: '26+', label: 'ASL Letters' },
        { value: '<100ms', label: 'Detection Speed' },
        { value: '5', label: 'Emergency Phrases' },
        { value: '100%', label: 'Client-Side AI' },
    ];

    const useCases = [
        { emoji: '🏥', title: 'Hospitals', desc: 'Help patients communicate symptoms and needs to medical staff' },
        { emoji: '🏦', title: 'Banks', desc: 'Enable financial transactions and queries without barriers' },
        { emoji: '🏫', title: 'Schools', desc: 'Support students in classroom communication and learning' },
        { emoji: '🏛️', title: 'Government', desc: 'Access public services without communication obstacles' },
    ];

    return React.createElement('div', { className: 'page-enter' },
        // ── Hero Section ──────────────────────────────────────
        React.createElement('section', { className: 'gradient-hero min-h-screen flex items-center relative' },
            // Decorative orbs
            React.createElement('div', { className: 'orb orb-blue', style: { top: '10%', right: '15%' } }),
            React.createElement('div', { className: 'orb orb-purple', style: { bottom: '20%', left: '10%' } }),
            React.createElement('div', { className: 'orb orb-teal', style: { top: '60%', right: '30%' } }),

            React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-32 relative z-10' },
                React.createElement('div', { className: 'max-w-3xl' },
                    // Badge
                    React.createElement('div', {
                        className: 'inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium mb-8 fade-in-up'
                    },
                        React.createElement('span', { className: 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse' }),
                        'AI-Powered Accessibility Platform'
                    ),

                    // Headline
                    React.createElement('h1', {
                        className: 'text-5xl md:text-7xl font-black text-white leading-tight mb-6 fade-in-up delay-1'
                    },
                        'Breaking ',
                        React.createElement('span', {
                            className: 'bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent'
                        }, 'Communication'),
                        React.createElement('br'),
                        'Barriers with AI'
                    ),

                    // Subheadline
                    React.createElement('p', {
                        className: 'text-lg md:text-xl text-white/70 leading-relaxed mb-10 max-w-2xl fade-in-up delay-2'
                    },
                        'SignalBridge AI translates sign language to text and speech in real-time, enabling seamless communication between deaf and hearing individuals in hospitals, schools, banks, and beyond.'
                    ),

                    // CTA buttons
                    React.createElement('div', { className: 'flex flex-wrap gap-4 fade-in-up delay-3' },
                        React.createElement('button', {
                            onClick: () => onNavigate('/translator'),
                            className: 'btn-primary text-lg px-8 py-4 rounded-2xl',
                            id: 'hero-cta'
                        },
                            React.createElement('span', null, '🤟 Start Translating')
                        ),
                        React.createElement('button', {
                            onClick: () => onNavigate('/emergency'),
                            className: 'btn-outline border-white/30 text-white hover:bg-white/10 text-lg px-8 py-4 rounded-2xl',
                            id: 'hero-emergency'
                        }, '🚨 Emergency Mode')
                    ),

                    // Stats bar
                    React.createElement('div', {
                        className: 'grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 fade-in-up delay-4'
                    },
                        stats.map((stat, i) =>
                            React.createElement('div', { key: i, className: 'text-center' },
                                React.createElement('p', { className: 'text-3xl font-bold text-white' }, stat.value),
                                React.createElement('p', { className: 'text-white/50 text-sm mt-1' }, stat.label)
                            )
                        )
                    )
                )
            ),

            // Scroll indicator
            React.createElement('div', {
                className: 'absolute bottom-10 left-1/2 -translate-x-1/2 text-white/40 animate-bounce'
            },
                React.createElement('svg', { width: 24, height: 24, fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
                    React.createElement('path', { d: 'M19 14l-7 7m0 0l-7-7m7 7V3' })
                )
            )
        ),

        // ── Features Section ──────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 bg-white' },
            React.createElement('div', { className: 'max-w-7xl mx-auto' },
                React.createElement('div', { className: 'text-center max-w-2xl mx-auto mb-16' },
                    React.createElement('p', { className: 'text-blue-600 font-semibold text-sm uppercase tracking-wider mb-3' }, 'Features'),
                    React.createElement('h2', { className: 'text-4xl md:text-5xl font-bold text-slate-900 mb-4' },
                        'Everything you need to ',
                        React.createElement('span', { className: 'gradient-text' }, 'communicate')
                    ),
                    React.createElement('p', { className: 'text-slate-500 text-lg' },
                        'Powered by state-of-the-art AI that runs entirely in your browser. No data leaves your device.'
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
                    features.map((feature, i) =>
                        React.createElement('div', {
                            key: i,
                            className: 'card card-glow p-8 group cursor-default'
                        },
                            React.createElement('div', {
                                className: `w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-2xl mb-5 shadow-lg group-hover:scale-110 transition-transform`
                            }, feature.icon),
                            React.createElement('h3', { className: 'text-xl font-bold text-slate-900 mb-2' }, feature.title),
                            React.createElement('p', { className: 'text-slate-500 leading-relaxed' }, feature.description)
                        )
                    )
                )
            )
        ),

        // ── Use Cases Section ─────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 bg-slate-50' },
            React.createElement('div', { className: 'max-w-7xl mx-auto' },
                React.createElement('div', { className: 'text-center max-w-2xl mx-auto mb-16' },
                    React.createElement('p', { className: 'text-purple-600 font-semibold text-sm uppercase tracking-wider mb-3' }, 'Use Cases'),
                    React.createElement('h2', { className: 'text-4xl md:text-5xl font-bold text-slate-900 mb-4' },
                        'Where SignalBridge ',
                        React.createElement('span', { className: 'gradient-text' }, 'makes a difference')
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6' },
                    useCases.map((useCase, i) =>
                        React.createElement('div', {
                            key: i,
                            className: 'card p-6 text-center group'
                        },
                            React.createElement('div', {
                                className: 'text-4xl mb-4 group-hover:scale-110 transition-transform'
                            }, useCase.emoji),
                            React.createElement('h3', { className: 'text-lg font-bold text-slate-900 mb-2' }, useCase.title),
                            React.createElement('p', { className: 'text-slate-500 text-sm' }, useCase.desc)
                        )
                    )
                )
            )
        ),

        // ── Mission Section ───────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 gradient-bg relative overflow-hidden' },
            React.createElement('div', { className: 'orb orb-blue', style: { top: '20%', right: '10%', opacity: 0.2 } }),
            React.createElement('div', { className: 'orb orb-purple', style: { bottom: '10%', left: '5%', opacity: 0.2 } }),

            React.createElement('div', { className: 'max-w-4xl mx-auto text-center relative z-10' },
                React.createElement('p', { className: 'text-blue-400 font-semibold text-sm uppercase tracking-wider mb-3' }, 'Our Mission'),
                React.createElement('h2', { className: 'text-4xl md:text-5xl font-bold text-white mb-6' },
                    'Communication is a ',
                    React.createElement('span', {
                        className: 'bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent'
                    }, 'fundamental right')
                ),
                React.createElement('p', { className: 'text-white/60 text-lg leading-relaxed mb-10 max-w-2xl mx-auto' },
                    'Over 466 million people worldwide have disabling hearing loss. SignalBridge AI is built on the belief that technology should serve everyone — breaking down barriers that prevent people from being heard, understood, and included.'
                ),
                React.createElement('div', { className: 'grid grid-cols-3 gap-8 max-w-lg mx-auto' },
                    [
                        { val: '466M+', label: 'People with hearing loss' },
                        { val: '80%', label: 'In developing countries' },
                        { val: '1 in 4', label: 'By 2050 estimate' },
                    ].map((s, i) =>
                        React.createElement('div', { key: i },
                            React.createElement('p', { className: 'text-2xl font-bold text-white' }, s.val),
                            React.createElement('p', { className: 'text-white/40 text-xs mt-1' }, s.label)
                        )
                    )
                )
            )
        ),

        // ── CTA Section ───────────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 bg-white' },
            React.createElement('div', { className: 'max-w-3xl mx-auto text-center' },
                React.createElement('h2', { className: 'text-4xl md:text-5xl font-bold text-slate-900 mb-6' },
                    'Ready to bridge the gap?'
                ),
                React.createElement('p', { className: 'text-slate-500 text-lg mb-10' },
                    'Start using SignalBridge AI today — no account needed, no data uploaded. Everything runs in your browser.'
                ),
                React.createElement('button', {
                    onClick: () => onNavigate('/translator'),
                    className: 'btn-primary text-lg px-10 py-5 rounded-2xl',
                    id: 'cta-start'
                },
                    React.createElement('span', null, 'Get Started — It\'s Free →')
                )
            )
        )
    );
}
