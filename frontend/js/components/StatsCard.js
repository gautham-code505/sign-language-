/**
 * SignalBridge AI — StatsCard Component
 * Premium stat card with gradient icon background and count-up animation.
 */

import React, { useState, useEffect, useRef } from 'react';

export default function StatsCard({ icon, label, value, color = 'blue', trend }) {
    const [displayValue, setDisplayValue] = useState(0);
    const hasAnimated = useRef(false);

    useEffect(() => {
        if (typeof value !== 'number' || hasAnimated.current) {
            setDisplayValue(value);
            return;
        }
        hasAnimated.current = true;
        const duration = 1200;
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [value]);

    const colorMap = {
        blue:   { bg: 'bg-indigo-50 dark:bg-indigo-950/30', text: 'text-indigo-600 dark:text-indigo-400', gradient: 'from-indigo-500/10 to-violet-500/5' },
        purple: { bg: 'bg-violet-50 dark:bg-violet-950/30',  text: 'text-violet-600 dark:text-violet-400', gradient: 'from-violet-500/10 to-purple-500/5' },
        red:    { bg: 'bg-red-50 dark:bg-red-950/30',        text: 'text-red-500 dark:text-red-400',       gradient: 'from-red-500/10 to-orange-500/5' },
        green:  { bg: 'bg-emerald-50 dark:bg-emerald-950/30', text: 'text-emerald-600 dark:text-emerald-400', gradient: 'from-emerald-500/10 to-teal-500/5' },
        amber:  { bg: 'bg-amber-50 dark:bg-amber-950/30',     text: 'text-amber-600 dark:text-amber-400',   gradient: 'from-amber-500/10 to-yellow-500/5' },
    };

    const c = colorMap[color] || colorMap.blue;

    return React.createElement('div', {
        className: `card p-5 relative overflow-hidden group`
    },
        // Subtle gradient background
        React.createElement('div', {
            className: `absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`
        }),
        React.createElement('div', { className: 'relative flex items-start gap-4' },
            React.createElement('div', {
                className: `stat-icon ${c.bg} ${c.text} text-lg flex-shrink-0`
            }, icon),
            React.createElement('div', { className: 'min-w-0 flex-1' },
                React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider' }, label),
                React.createElement('p', { className: 'text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums' },
                    typeof displayValue === 'number' ? displayValue.toLocaleString() : displayValue
                ),
                trend && React.createElement('p', {
                    className: `text-xs mt-1.5 font-semibold ${trend > 0 ? 'text-emerald-500' : 'text-red-500'}`
                }, trend > 0 ? `↑ +${trend}%` : `↓ ${trend}%`)
            )
        )
    );
}
