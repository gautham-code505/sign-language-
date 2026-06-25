/**
 * SignalBridge AI — HistoryTable Component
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
        return React.createElement('div', { className: 'text-center py-12' },
            React.createElement('p', { className: 'text-4xl mb-3' }, '📋'),
            React.createElement('p', { className: 'text-slate-500 font-medium' }, 'No translations yet'),
            React.createElement('p', { className: 'text-slate-400 text-sm mt-1' }, 'Start translating to see your history')
        );
    }

    return React.createElement('div', { className: 'overflow-hidden rounded-2xl border border-slate-200' },
        React.createElement('table', { className: 'w-full' },
            React.createElement('thead', null,
                React.createElement('tr', { className: 'bg-slate-50 border-b border-slate-200' },
                    ['Time', 'Type', 'Input', 'Output', 'Confidence'].map(h =>
                        React.createElement('th', {
                            key: h,
                            className: 'px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider'
                        }, h)
                    )
                )
            ),
            React.createElement('tbody', null,
                items.map((item, i) =>
                    React.createElement('tr', {
                        key: item.id || i,
                        className: 'border-b border-slate-100 hover:bg-blue-50/50 transition-colors'
                    },
                        React.createElement('td', { className: 'px-5 py-3 text-sm text-slate-500 whitespace-nowrap' },
                            formatTimestamp(item.timestamp)
                        ),
                        React.createElement('td', { className: 'px-5 py-3' },
                            React.createElement('span', {
                                className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    item.input_type === 'sign'
                                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                                }`
                            }, item.input_type === 'sign' ? '🤟 Sign' : '🎤 Speech')
                        ),
                        React.createElement('td', { className: 'px-5 py-3 text-sm text-slate-700 max-w-[200px] truncate' },
                            item.input_text
                        ),
                        React.createElement('td', { className: 'px-5 py-3 text-sm font-medium text-slate-900' },
                            item.output_text
                        ),
                        React.createElement('td', { className: 'px-5 py-3' },
                            React.createElement('div', { className: 'flex items-center gap-2' },
                                React.createElement('div', { className: 'confidence-bar w-16' },
                                    React.createElement('div', {
                                        className: `confidence-fill ${(item.confidence * 100) >= 80 ? 'high' : ''}`,
                                        style: { width: `${Math.round(item.confidence * 100)}%` }
                                    })
                                ),
                                React.createElement('span', { className: 'text-xs text-slate-500' },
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
