/**
 * SignalBridge AI — Emergency Banner Component
 * Full-width pulsing banner for active emergency alerts.
 */

import React, { useEffect } from 'react';
import { t } from '../utils/i18n.js';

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
        className: 'emergency-banner fixed top-0 left-0 right-0 z-[100] px-6 py-3.5 flex items-center justify-between shadow-2xl',
        role: 'alert',
        'aria-live': 'assertive',
    },
        React.createElement('div', { className: 'flex items-center gap-3' },
            React.createElement('span', { className: 'text-2xl animate-bounce' }, '🚨'),
            React.createElement('div', null,
                React.createElement('p', { className: 'text-white font-bold text-sm' }, `${t('Emergency')}: ${t(phrase)}`),
                React.createElement('p', { className: 'text-red-100/70 text-[11px]' }, `Severity: ${severity.toUpperCase()} — ${t('Alert logged and announced')}`)
            )
        ),
        React.createElement('button', {
            onClick: onDismiss,
            className: 'w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors',
            'aria-label': 'Dismiss emergency alert',
            id: 'dismiss-emergency'
        },
            React.createElement('svg', { width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' },
                React.createElement('path', { d: 'M4 12L12 4M4 4l8 8' })
            )
        )
    );
}
