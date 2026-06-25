/**
 * SignalBridge AI — Footer Component
 */

import React from 'react';

export default function Footer() {
    return React.createElement('footer', {
        className: 'bg-slate-900 text-white py-16'
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-6' },
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-4 gap-12 mb-12' },
                // Brand column
                React.createElement('div', { className: 'md:col-span-2' },
                    React.createElement('div', { className: 'flex items-center gap-2 mb-4' },
                        React.createElement('div', {
                            className: 'w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-sm'
                        }, 'SB'),
                        React.createElement('span', { className: 'font-bold text-lg' }, 'SignalBridge AI')
                    ),
                    React.createElement('p', { className: 'text-slate-400 text-sm leading-relaxed max-w-md' },
                        'Breaking communication barriers with AI-powered real-time sign language translation. Making the world more accessible, one gesture at a time.'
                    ),
                    React.createElement('div', { className: 'flex gap-3 mt-6' },
                        ['♿', '🤟', '🌍'].map((emoji, i) =>
                            React.createElement('span', {
                                key: i,
                                className: 'w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-lg hover:bg-white/10 transition-colors cursor-default'
                            }, emoji)
                        )
                    )
                ),

                // Quick Links
                React.createElement('div', null,
                    React.createElement('h4', { className: 'font-semibold text-sm uppercase tracking-wider text-slate-400 mb-4' }, 'Platform'),
                    ['Translator', 'Emergency', 'Dashboard', 'Settings'].map(item =>
                        React.createElement('p', { key: item, className: 'text-slate-300 text-sm py-1.5 hover:text-white transition-colors cursor-pointer' }, item)
                    )
                ),

                // Resources
                React.createElement('div', null,
                    React.createElement('h4', { className: 'font-semibold text-sm uppercase tracking-wider text-slate-400 mb-4' }, 'Accessibility'),
                    ['Screen Reader Support', 'High Contrast Mode', 'Large Text Option', 'Keyboard Navigation'].map(item =>
                        React.createElement('p', { key: item, className: 'text-slate-300 text-sm py-1.5 hover:text-white transition-colors cursor-pointer' }, item)
                    )
                )
            ),

            // Divider
            React.createElement('div', { className: 'border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4' },
                React.createElement('p', { className: 'text-slate-500 text-sm' },
                    `© ${new Date().getFullYear()} SignalBridge AI. Built for accessibility.`
                ),
                React.createElement('div', { className: 'flex items-center gap-2 text-sm text-slate-500' },
                    React.createElement('span', { className: 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse' }),
                    'System Operational'
                )
            )
        )
    );
}
