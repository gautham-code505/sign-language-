/**
 * SignalBridge AI — Emergency Banner Component
 * Full-width red pulsing banner for active emergency alerts.
 */

import React, { useEffect } from 'react';

export default function EmergencyBanner({ phrase, severity, onDismiss }) {
    useEffect(() => {
        // Auto-dismiss after 30 seconds
        const timer = setTimeout(() => {
            if (onDismiss) onDismiss();
        }, 30000);
        return () => clearTimeout(timer);
    }, [phrase]);

    if (!phrase) return null;

    return React.createElement('div', {
        className: 'emergency-banner fixed top-0 left-0 right-0 z-[100] px-6 py-4 flex items-center justify-between shadow-2xl',
        role: 'alert',
        'aria-live': 'assertive',
    },
        React.createElement('div', { className: 'flex items-center gap-4' },
            React.createElement('span', { className: 'text-3xl animate-bounce' }, '🚨'),
            React.createElement('div', null,
                React.createElement('p', { className: 'text-white font-bold text-xl' }, `EMERGENCY: ${phrase}`),
                React.createElement('p', { className: 'text-red-100 text-sm' }, `Severity: ${severity.toUpperCase()} — Alert has been logged and announced`)
            )
        ),
        React.createElement('button', {
            onClick: onDismiss,
            className: 'text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors',
            'aria-label': 'Dismiss emergency alert',
            id: 'dismiss-emergency'
        },
            React.createElement('svg', { width: 24, height: 24, fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
                React.createElement('path', { d: 'M6 18L18 6M6 6l12 12' })
            )
        )
    );
}
