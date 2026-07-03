import React from 'react';
import { speechService } from '../services/speechService.js';
import { logEmergency } from '../services/api.js';
import { t } from '../utils/i18n.js';

const HOSPITAL_CARDS = [
    { phrase: 'Need Doctor', icon: '🏥', severity: 'critical', desc: 'Request immediate medical attendance' },
    { phrase: 'Need Medicine', icon: '💊', severity: 'high', desc: 'Request prescribed drugs or prescription' },
    { phrase: 'Chest Pain', icon: '💔', severity: 'critical', desc: 'Report cardiac symptoms immediately' },
    { phrase: 'Allergy', icon: '🤧', severity: 'high', desc: 'Report active allergic reaction' },
    { phrase: 'Fever', icon: '🌡️', severity: 'medium', desc: 'Report high body temperature' },
    { phrase: 'Blood Test', icon: '💉', severity: 'medium', desc: 'Inquire about scheduled tests' },
    { phrase: 'Emergency', icon: '🆘', severity: 'critical', desc: 'General critical situation alert' },
];

const SEVERITY_COLORS = {
    critical: 'bg-red-50 hover:bg-red-100 border-red-500 text-red-900 dark:bg-red-950/30 dark:border-red-600 dark:text-red-200',
    high: 'bg-orange-50 hover:bg-orange-100 border-orange-500 text-orange-900 dark:bg-orange-950/30 dark:border-orange-600 dark:text-orange-200',
    medium: 'bg-amber-50 hover:bg-amber-100 border-amber-500 text-amber-900 dark:bg-amber-950/30 dark:border-amber-600 dark:text-amber-200',
    low: 'bg-slate-50 hover:bg-slate-100 border-slate-500 text-slate-900 dark:bg-slate-900 dark:border-slate-600 dark:text-slate-200',
};

export default function HospitalMode({ onEmergency }) {
    const handleHospitalClick = (card) => {
        speechService.speakEmergency(t(card.phrase));
        if (['high', 'critical'].includes(card.severity)) {
            logEmergency(card.phrase, card.severity);
            if (onEmergency) onEmergency(card.phrase);
        }
    };

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter' },
        React.createElement('div', { className: 'max-w-5xl mx-auto px-6 py-8' },
            React.createElement('div', { className: 'text-center mb-10' },
                React.createElement('span', { className: 'text-4xl block mb-2' }, '🏥'),
                React.createElement('h1', { className: 'text-3xl font-display font-black text-slate-900 dark:text-white' }, 
                    t('Hospital & Medical Mode')
                ),
                React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 mt-2 text-sm' }, 
                    t('Tap any card to immediately broadcast your need.')
                )
            ),
            
            React.createElement('div', { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' },
                HOSPITAL_CARDS.map(card =>
                    React.createElement('button', {
                        key: card.phrase,
                        onClick: () => handleHospitalClick(card),
                        className: `p-6 rounded-2xl border-l-[6px] border border-t border-r border-b text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm flex flex-col gap-3 ${SEVERITY_COLORS[card.severity] || ''}`,
                        'aria-label': t(card.phrase),
                        role: 'button',
                        tabIndex: 0
                    },
                        React.createElement('span', { className: 'text-4xl' }, card.icon),
                        React.createElement('div', null,
                            React.createElement('h2', { className: 'text-xl font-bold font-display tracking-tight mb-1' }, t(card.phrase)),
                            React.createElement('p', { className: 'text-xs font-medium opacity-80' }, t(card.desc))
                        )
                    )
                )
            )
        )
    );
}
