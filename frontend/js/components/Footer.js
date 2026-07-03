/**
 * SignalBridge AI — Footer Component
 * Premium footer with gradient divider and clean link hierarchy.
 */

import React from 'react';

export default function Footer() {
    return React.createElement('footer', {
        className: 'bg-slate-950 text-white pt-16 pb-8'
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-6' },
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-4 gap-12 mb-14' },
                // Brand column
                React.createElement('div', { className: 'md:col-span-2' },
                    React.createElement('div', { className: 'flex items-center gap-2.5 mb-4' },
                        React.createElement('div', {
                            className: 'w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-xs'
                        }, 'SB'),
                        React.createElement('span', { className: 'font-display font-bold text-base tracking-tight' }, 'SignalBridge AI')
                    ),
                    React.createElement('p', { className: 'text-slate-400 text-sm leading-relaxed max-w-sm' },
                        'Breaking communication barriers with AI-powered real-time sign language translation. Making the world more accessible, one gesture at a time.'
                    ),
                    React.createElement('div', { className: 'flex gap-2 mt-6' },
                        ['♿', '🤟', '🌍'].map((emoji, i) =>
                            React.createElement('span', {
                                key: i,
                                className: 'w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-base hover:bg-white/[0.08] transition-colors cursor-default'
                            }, emoji)
                        )
                    )
                ),

                // Quick Links
                React.createElement('div', null,
                    React.createElement('h4', { className: 'font-display font-semibold text-xs uppercase tracking-widest text-slate-500 mb-4' }, 'Platform'),
                    ['Translator', 'Emergency', 'Dashboard', 'Settings'].map(item =>
                        React.createElement('p', { key: item, className: 'text-slate-400 text-sm py-1.5 hover:text-white transition-colors cursor-pointer' }, item)
                    )
                ),

                // Resources
                React.createElement('div', null,
                    React.createElement('h4', { className: 'font-display font-semibold text-xs uppercase tracking-widest text-slate-500 mb-4' }, 'Accessibility'),
                    ['Screen Reader Support', 'High Contrast Mode', 'Large Text Option', 'Keyboard Navigation'].map(item =>
                        React.createElement('p', { key: item, className: 'text-slate-400 text-sm py-1.5 hover:text-white transition-colors cursor-pointer' }, item)
                    )
                )
            ),

            // Divider
            React.createElement('div', { className: 'h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent mb-8' }),

            // Bottom bar
            React.createElement('div', { className: 'flex flex-col md:flex-row justify-between items-center gap-4' },
                React.createElement('p', { className: 'text-slate-600 text-xs' },
                    `© ${new Date().getFullYear()} SignalBridge AI. Built for accessibility.`
                ),
                React.createElement('div', { className: 'flex items-center gap-2 text-xs text-slate-600' },
                    React.createElement('span', { className: 'w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' }),
                    'All systems operational'
                )
            )
        )
    );
}
