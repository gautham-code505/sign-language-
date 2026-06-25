/**
 * SignalBridge AI — StatsCard Component
 */

import React from 'react';

export default function StatsCard({ icon, label, value, color = 'blue', trend }) {
    const colorMap = {
        blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
        purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
        red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
        green: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
        amber: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
    };

    const c = colorMap[color] || colorMap.blue;

    return React.createElement('div', {
        className: `card p-6 flex items-start gap-4`
    },
        React.createElement('div', {
            className: `stat-icon ${c.bg} ${c.text} text-xl flex-shrink-0`
        }, icon),
        React.createElement('div', { className: 'min-w-0 flex-1' },
            React.createElement('p', { className: 'text-slate-500 text-sm font-medium' }, label),
            React.createElement('p', { className: 'text-2xl font-bold text-slate-900 mt-1' },
                typeof value === 'number' ? value.toLocaleString() : value
            ),
            trend && React.createElement('p', {
                className: `text-xs mt-1 font-medium ${trend > 0 ? 'text-emerald-500' : 'text-red-500'}`
            }, trend > 0 ? `↑ +${trend}%` : `↓ ${trend}%`)
        )
    );
}
