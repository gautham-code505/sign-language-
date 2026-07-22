/**
 * SignalBridge AI — Interactive Global Impact Map Component
 * Regional statistics for India, USA, UK, Japan, Australia.
 */

import React, { useState } from 'react';

export default function GlobalImpactMap() {
    const [selectedRegion, setSelectedRegion] = useState('india');

    const REGIONS = {
        india: {
            flag: '🇮🇳',
            name: 'India',
            deafPopulation: '18 Million+',
            primaryLanguage: 'Indian Sign Language (ISL)',
            hospitalsDeployed: '14 Healthcare Centers',
            adoptionRate: '94.2%',
            keyInsight: 'Heavy ISL regional dialect mapping with localized Tamil and Hindi translation models.'
        },
        usa: {
            flag: '🇺🇸',
            name: 'United States',
            deafPopulation: '11 Million+',
            primaryLanguage: 'American Sign Language (ASL)',
            hospitalsDeployed: '28 Medical Systems',
            adoptionRate: '96.8%',
            keyInsight: 'ASL fingerspelling and emergency ER intake triage integration.'
        },
        uk: {
            flag: '🇬🇧',
            name: 'United Kingdom',
            deafPopulation: '11 Million+',
            primaryLanguage: 'British Sign Language (BSL)',
            hospitalsDeployed: '12 NHS Facilities',
            adoptionRate: '91.5%',
            keyInsight: 'NHS public health kiosk integration for non-verbal appointment triage.'
        },
        japan: {
            flag: '🇯🇵',
            name: 'Japan',
            deafPopulation: '3.5 Million+',
            primaryLanguage: 'Japanese Sign Language (JSL)',
            hospitalsDeployed: '8 Public Transit Hubs',
            adoptionRate: '93.0%',
            keyInsight: 'Public transit & civic service desk accessibility kiosks.'
        },
        australia: {
            flag: '🇦🇺',
            name: 'Australia',
            deafPopulation: '1.2 Million+',
            primaryLanguage: 'Auslan',
            hospitalsDeployed: '6 Regional Clinics',
            adoptionRate: '89.4%',
            keyInsight: 'Remote Outback telehealth triage & emergency dispatch integration.'
        }
    };

    return React.createElement('div', { className: 'p-8 rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl space-y-8 font-sans' },
        // Header
        React.createElement('div', { className: 'flex justify-between items-center border-b border-slate-800 pb-4' },
            React.createElement('div', null,
                React.createElement('span', { className: 'px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400 text-[10px] font-bold uppercase tracking-widest' }, 'Phase 8 Impact Map'),
                React.createElement('h3', { className: 'text-xl font-display font-black text-white mt-1' }, 'Global Accessibility Deployment')
            ),
            React.createElement('span', { className: 'text-xs text-slate-400 font-bold' }, '466M+ World Population Impact')
        ),

        // Region Selector Pills
        React.createElement('div', { className: 'flex flex-wrap gap-2' },
            Object.keys(REGIONS).map((key) => {
                const reg = REGIONS[key];
                return React.createElement('button', {
                    key: key,
                    onClick: () => setSelectedRegion(key),
                    className: `px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
                        selectedRegion === key
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 scale-105'
                            : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                    }`
                },
                    React.createElement('span', { className: 'text-base' }, reg.flag),
                    React.createElement('span', null, reg.name)
                );
            })
        ),

        // Region Detail Display Card
        (() => {
            const r = REGIONS[selectedRegion];
            return React.createElement('div', { className: 'p-6 rounded-2xl bg-slate-900/80 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6 items-center' },
                React.createElement('div', { className: 'space-y-2' },
                    React.createElement('div', { className: 'flex items-center gap-3' },
                        React.createElement('span', { className: 'text-4xl' }, r.flag),
                        React.createElement('div', null,
                            React.createElement('h4', { className: 'text-lg font-bold text-white' }, r.name),
                            React.createElement('p', { className: 'text-xs text-indigo-400 font-semibold' }, r.primaryLanguage)
                        )
                    ),
                    React.createElement('p', { className: 'text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800' }, r.keyInsight)
                ),

                React.createElement('div', { className: 'space-y-3' },
                    React.createElement('div', { className: 'p-3 rounded-xl bg-slate-950 border border-slate-800' },
                        React.createElement('p', { className: 'text-[10px] text-slate-500 font-bold uppercase' }, 'Deaf Population Impact'),
                        React.createElement('p', { className: 'text-lg font-black text-white font-mono' }, r.deafPopulation)
                    ),
                    React.createElement('div', { className: 'p-3 rounded-xl bg-slate-950 border border-slate-800' },
                        React.createElement('p', { className: 'text-[10px] text-slate-500 font-bold uppercase' }, 'Active Healthcare Facilities'),
                        React.createElement('p', { className: 'text-lg font-black text-emerald-400 font-mono' }, r.hospitalsDeployed)
                    )
                ),

                React.createElement('div', { className: 'p-6 rounded-2xl bg-gradient-to-tr from-indigo-900/60 to-purple-900/60 border border-indigo-500/30 text-center space-y-2' },
                    React.createElement('p', { className: 'text-[10px] text-indigo-200 font-bold uppercase tracking-wider' }, 'Model Adoption Rate'),
                    React.createElement('p', { className: 'text-3xl font-black text-white font-mono' }, r.adoptionRate),
                    React.createElement('p', { className: 'text-[11px] text-indigo-200/80' }, 'High-accuracy local translation confidence')
                )
            );
        })()
    );
}
