/**
 * SignalBridge AI — Landing Page
 * Premium, high-converting hero, features grid, use cases, and mission section.
 * Inspired by Linear, Stripe, and Apple design language.
 */

import React from 'react';

export default function Landing({ onNavigate }) {
    const features = [
        {
            icon: '🤟',
            title: 'Sign Language Translation',
            description: 'Real-time hand gesture detection powered by MediaPipe AI. Works out-of-the-box for ASL and trainable for custom gestures.',
            accent: 'border-l-indigo-500',
        },
        {
            icon: '🎤',
            title: 'Speech → Sign Avatar',
            description: 'Convert voice input into animated sign language sequences. Full speed controls and optimized for Indian Sign Language (ISL).',
            accent: 'border-l-violet-500',
        },
        {
            icon: '🚨',
            title: 'Emergency Broadcasts',
            description: 'Trigger immediate emergency alerts with visual overlays, native sound sirens, and automatic database logging.',
            accent: 'border-l-red-500',
        },
        {
            icon: '📊',
            title: 'Analytics Dashboard',
            description: 'Comprehensive stats panels with confidence levels, translation logs, emergency tracking, and response metrics.',
            accent: 'border-l-emerald-500',
        },
    ];

    const stats = [
        { value: '36+', label: 'Supported Gestures' },
        { value: '42ms', label: 'Processing Latency' },
        { value: '100%', label: 'Local & Secure' },
        { value: '∞', label: 'No API Limits' },
    ];

    const useCases = [
        { emoji: '🏥', title: 'Hospitals', desc: 'Deaf-mute patients describe symptoms and receive critical assistance instantly' },
        { emoji: '🏦', title: 'Financial Services', desc: 'Enables private and secure interactions at service desks' },
        { emoji: '🏫', title: 'Classrooms', desc: 'Bridges communication gaps between students and educators' },
        { emoji: '🏛️', title: 'Public Offices', desc: 'Equal access to civic amenities and government services' },
    ];

    return React.createElement('div', { className: 'page-enter' },
        // ── Hero Section ──────────────────────────────────────
        React.createElement('section', { className: 'gradient-hero min-h-screen flex items-center relative' },
            // Decorative orbs
            React.createElement('div', { className: 'orb orb-blue', style: { top: '10%', right: '15%' } }),
            React.createElement('div', { className: 'orb orb-purple', style: { bottom: '20%', left: '10%' } }),
            React.createElement('div', { className: 'orb orb-teal', style: { top: '60%', right: '30%' } }),

            // Grid pattern overlay
            React.createElement('div', { className: 'absolute inset-0 grid-pattern pointer-events-none' }),

            React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-32 relative z-10' },
                React.createElement('div', { className: 'max-w-3xl' },
                    // Badge
                    React.createElement('div', {
                        className: 'inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/[0.08] text-white/80 text-xs font-semibold mb-8 fade-in-up'
                    },
                        React.createElement('span', { className: 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse' }),
                        'AI-Powered Accessibility Platform',
                        React.createElement('span', {
                            className: 'ml-1 px-1.5 py-0.5 rounded-md bg-white/[0.08] text-[10px] font-bold text-white/50'
                        }, 'v2.0')
                    ),

                    // Headline
                    React.createElement('h1', {
                        className: 'text-5xl md:text-7xl font-display font-black text-white leading-[1.05] mb-6 fade-in-up delay-1'
                    },
                        'Bridging ',
                        React.createElement('span', {
                            className: 'bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent'
                        }, 'Communication'),
                        React.createElement('br'),
                        'Barriers in Real-Time'
                    ),

                    // Subheadline
                    React.createElement('p', {
                        className: 'text-base md:text-lg text-white/55 leading-relaxed mb-10 max-w-xl fade-in-up delay-2'
                    },
                        'SignalBridge AI translates sign language gestures directly in your browser — featuring two-way conversational flow with real-time speech-to-sign avatar animation.'
                    ),

                    // CTA buttons
                    React.createElement('div', { className: 'flex flex-wrap gap-3 fade-in-up delay-3' },
                        React.createElement('button', {
                            onClick: () => onNavigate('/translator'),
                            className: 'btn-primary text-sm px-7 py-3.5 rounded-xl shadow-xl shadow-indigo-500/25 hover:scale-[1.02] transition-transform',
                            id: 'hero-cta'
                        },
                            React.createElement('span', null, 'Launch Translator →')
                        ),
                        React.createElement('button', {
                            onClick: () => onNavigate('/dashboard'),
                            className: 'btn-outline border-white/10 text-white/80 hover:text-white hover:bg-white/[0.06] text-sm px-7 py-3.5 rounded-xl transition-all',
                            id: 'hero-dashboard'
                        }, 'View Dashboard')
                    ),

                    // Stats bar
                    React.createElement('div', {
                        className: 'grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 fade-in-up delay-4 border-t border-white/[0.06] pt-10'
                    },
                        stats.map((stat, i) =>
                            React.createElement('div', { key: i },
                                React.createElement('p', { className: 'text-2xl font-display font-black text-white tabular-nums' }, stat.value),
                                React.createElement('p', { className: 'text-white/35 text-[11px] font-semibold uppercase tracking-widest mt-1' }, stat.label)
                            )
                        )
                    )
                )
            ),

            // Scroll indicator
            React.createElement('div', {
                className: 'absolute bottom-10 left-1/2 -translate-x-1/2 text-white/25 animate-bounce'
            },
                React.createElement('svg', { width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
                    React.createElement('path', { d: 'M6 2l7 7-7 7' , transform: 'rotate(90 10 10)' })
                )
            )
        ),

        // ── Features Section ──────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800' },
            React.createElement('div', { className: 'max-w-5xl mx-auto' },
                React.createElement('div', { className: 'text-center max-w-xl mx-auto mb-16' },
                    React.createElement('p', { className: 'text-indigo-500 dark:text-indigo-400 font-bold text-[11px] uppercase tracking-widest mb-3' }, 'Platform Capabilities'),
                    React.createElement('h2', { className: 'text-3xl md:text-4xl font-display font-black text-slate-900 dark:text-white mb-3' },
                        'Engineered for ',
                        React.createElement('span', { className: 'gradient-text' }, 'Accessibility')
                    ),
                    React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 text-sm leading-relaxed' },
                        'Zero-latency AI models running entirely in the browser. No data leaves your device.'
                    )
                ),

                // Features list (Linear-style with left accent)
                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
                    features.map((feature, i) =>
                        React.createElement('div', {
                            key: i,
                            className: `card p-6 border-l-[3px] ${feature.accent} group cursor-default`
                        },
                            React.createElement('div', { className: 'flex items-start gap-4' },
                                React.createElement('span', {
                                    className: 'text-2xl mt-0.5 group-hover:scale-110 transition-transform flex-shrink-0'
                                }, feature.icon),
                                React.createElement('div', null,
                                    React.createElement('h3', { className: 'text-base font-bold text-slate-900 dark:text-white mb-1' }, feature.title),
                                    React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 text-[13px] leading-relaxed' }, feature.description)
                                )
                            )
                        )
                    )
                )
            )
        ),

        // ── Use Cases Section ─────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 bg-slate-50 dark:bg-slate-900/50' },
            React.createElement('div', { className: 'max-w-5xl mx-auto' },
                React.createElement('div', { className: 'text-center max-w-xl mx-auto mb-16' },
                    React.createElement('p', { className: 'text-violet-500 dark:text-violet-400 font-bold text-[11px] uppercase tracking-widest mb-3' }, 'Use Cases'),
                    React.createElement('h2', { className: 'text-3xl md:text-4xl font-display font-black text-slate-900 dark:text-white' },
                        'Where SignalBridge ',
                        React.createElement('span', { className: 'gradient-text' }, 'makes a difference')
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4' },
                    useCases.map((useCase, i) =>
                        React.createElement('div', {
                            key: i,
                            className: 'card p-6 text-center group'
                        },
                            React.createElement('div', {
                                className: 'w-12 h-12 mx-auto mb-4 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform'
                            }, useCase.emoji),
                            React.createElement('h3', { className: 'text-sm font-bold text-slate-900 dark:text-white mb-1.5' }, useCase.title),
                            React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 text-xs leading-relaxed' }, useCase.desc)
                        )
                    )
                )
            )
        ),

        // ── Mission Section ───────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 gradient-bg relative overflow-hidden' },
            React.createElement('div', { className: 'orb orb-blue', style: { top: '20%', right: '10%', opacity: 0.15 } }),
            React.createElement('div', { className: 'orb orb-purple', style: { bottom: '10%', left: '5%', opacity: 0.15 } }),

            React.createElement('div', { className: 'max-w-3xl mx-auto text-center relative z-10' },
                React.createElement('p', { className: 'text-indigo-400 font-bold text-[11px] uppercase tracking-widest mb-4' }, 'Our Mission'),
                React.createElement('h2', { className: 'text-3xl md:text-4xl font-display font-extrabold text-white mb-5' },
                    'Communication is a ',
                    React.createElement('span', {
                        className: 'bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent'
                    }, 'fundamental right')
                ),
                React.createElement('p', { className: 'text-white/45 text-sm leading-relaxed mb-12 max-w-xl mx-auto' },
                    'Over 466 million people worldwide live with disabling hearing loss. SignalBridge AI is engineered to empower everyone by removing language friction and bridging accessibility gaps.'
                ),
                React.createElement('div', { className: 'grid grid-cols-3 gap-8 max-w-md mx-auto' },
                    [
                        { val: '466M+', label: 'Hearing loss' },
                        { val: '80%', label: 'Developing nations' },
                        { val: '1 in 4', label: 'By 2050' },
                    ].map((s, i) =>
                        React.createElement('div', { key: i },
                            React.createElement('p', { className: 'text-xl font-display font-black text-white tabular-nums' }, s.val),
                            React.createElement('p', { className: 'text-white/30 text-[10px] font-semibold uppercase tracking-widest mt-1' }, s.label)
                        )
                    )
                )
            )
        ),

        // ── CTA Section ───────────────────────────────────────
        React.createElement('section', { className: 'py-24 px-6 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800' },
            React.createElement('div', { className: 'max-w-2xl mx-auto text-center' },
                React.createElement('h2', { className: 'text-3xl md:text-4xl font-display font-black text-slate-900 dark:text-white mb-4' },
                    'Ready to bridge the gap?'
                ),
                React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 text-sm mb-8' },
                    'Start translating instantly. No registration required. Fully private and local.'
                ),
                React.createElement('button', {
                    onClick: () => onNavigate('/translator'),
                    className: 'btn-primary text-sm px-8 py-4 rounded-xl shadow-xl shadow-indigo-500/20 hover:scale-[1.02] transition-transform',
                    id: 'cta-start'
                },
                    React.createElement('span', null, 'Launch App Now →')
                )
            )
        )
    );
}
