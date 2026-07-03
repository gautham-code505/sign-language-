/**
 * SignalBridge AI — HistoryTable Component
 * Premium table with dark mode, hover accents, and better empty state.
 */

import React from 'react';

export default function HistoryTable({ items = [], loading = false }) {
    if (loading) {
        return React.createElement('div', { className: 'space-y-3' },
            Array.from({ length: 5 }).map((_, i) =>
                React.createElement('div', { key: i, className: 'skeleton h-14 rounded-xl' })
            )
        );
    }

    if (items.length === 0) {
        return React.createElement('div', { className: 'text-center py-16' },
            React.createElement('div', {
                className: 'w-16 h-16 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl mb-4'
            }, '📋'),
            React.createElement('p', { className: 'text-slate-600 dark:text-slate-300 font-semibold text-sm' }, 'No translations yet'),
            React.createElement('p', { className: 'text-slate-400 dark:text-slate-500 text-xs mt-1' }, 'Start translating to see your history appear here')
        );
    }

    return React.createElement('div', { className: 'overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800' },
        React.createElement('table', { className: 'w-full' },
            React.createElement('thead', null,
                React.createElement('tr', { className: 'bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800' },
                    ['Time', 'Type', 'Input', 'Output', 'Confidence'].map(h =>
                        React.createElement('th', {
                            key: h,
                            className: 'px-4 py-3 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider'
                        }, h)
                    )
                )
            ),
            React.createElement('tbody', null,
                items.map((item, i) =>
                    React.createElement('tr', {
                        key: item.id || i,
                        className: 'border-b border-slate-100 dark:border-slate-800/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/10 transition-colors group'
                    },
                        React.createElement('td', { className: 'px-4 py-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap font-medium tabular-nums' },
                            formatTimestamp(item.timestamp)
                        ),
                        React.createElement('td', { className: 'px-4 py-3' },
                            React.createElement('span', {
                                className: `inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                    item.input_type === 'sign'
                                        ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400'
                                        : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400'
                                }`
                            }, item.input_type === 'sign' ? '🤟 Sign' : '🎤 Speech')
                        ),
                        React.createElement('td', { className: 'px-4 py-3 text-xs text-slate-600 dark:text-slate-300 max-w-[180px] truncate' },
                            item.input_text
                        ),
                        React.createElement('td', { className: 'px-4 py-3 text-xs font-semibold text-slate-900 dark:text-white' },
                            item.output_text
                        ),
                        React.createElement('td', { className: 'px-4 py-3' },
                            React.createElement('div', { className: 'flex items-center gap-2' },
                                React.createElement('div', { className: 'confidence-bar w-14' },
                                    React.createElement('div', {
                                        className: `confidence-fill ${(item.confidence * 100) >= 80 ? 'high' : ''}`,
                                        style: { width: `${Math.round(item.confidence * 100)}%` }
                                    })
                                ),
                                React.createElement('span', { className: 'text-[11px] text-slate-500 dark:text-slate-400 tabular-nums font-medium' },
                                    `${Math.round(item.confidence * 100)}%`
                                )
                            )
                        )
                    )
                )
            )
        )
    );
}

function formatTimestamp(ts) {
    try {
        const date = new Date(ts);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return date.toLocaleDateString();
    } catch {
        return ts;
    }
}
