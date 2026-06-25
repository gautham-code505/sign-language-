/**
 * SignalBridge AI — Dashboard Page
 * Analytics overview with stats, recent activity, and accuracy metrics.
 */

import React, { useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard.js';
import HistoryTable from '../components/HistoryTable.js';
import { getStats, getHistory } from '../services/api.js';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            const [statsData, historyData] = await Promise.all([
                getStats(),
                getHistory(20, 0)
            ]);
            setStats(statsData);
            setHistory(historyData.items || []);
        } catch (e) {
            console.error('Failed to load dashboard data:', e);
            // Set defaults on error
            setStats({
                total_translations: 0,
                total_emergencies: 0,
                avg_confidence: 0,
                total_sessions: 0,
                breakdown: {},
                recent: []
            });
        } finally {
            setLoading(false);
        }
    }

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 pt-20 page-enter' },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8' },
                React.createElement('div', null,
                    React.createElement('h1', { className: 'text-3xl font-bold text-slate-900' },
                        '📊 ',
                        React.createElement('span', { className: 'gradient-text' }, 'Dashboard')
                    ),
                    React.createElement('p', { className: 'text-slate-500 mt-1' },
                        'Overview of your translation activity and system performance'
                    )
                ),
                React.createElement('button', {
                    onClick: loadData,
                    className: 'btn-outline px-5 py-2.5 rounded-xl text-sm',
                    id: 'refresh-dashboard'
                }, '🔄 Refresh')
            ),

            // Stats Cards
            loading
                ? React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8' },
                    Array.from({ length: 4 }).map((_, i) =>
                        React.createElement('div', { key: i, className: 'skeleton h-28 rounded-2xl' })
                    )
                )
                : React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8' },
                    React.createElement(StatsCard, {
                        icon: '🤟', label: 'Total Translations',
                        value: stats?.total_translations || 0,
                        color: 'blue'
                    }),
                    React.createElement(StatsCard, {
                        icon: '🚨', label: 'Emergency Events',
                        value: stats?.total_emergencies || 0,
                        color: 'red'
                    }),
                    React.createElement(StatsCard, {
                        icon: '🎯', label: 'Avg. Confidence',
                        value: `${Math.round((stats?.avg_confidence || 0) * 100)}%`,
                        color: 'green'
                    }),
                    React.createElement(StatsCard, {
                        icon: '📊', label: 'Sessions',
                        value: stats?.total_sessions || 0,
                        color: 'purple'
                    })
                ),

            // Main content grid
            React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-3 gap-6' },
                // Translation breakdown
                React.createElement('div', { className: 'card p-6' },
                    React.createElement('h3', { className: 'text-lg font-bold text-slate-900 mb-4' }, '📈 Breakdown'),
                    stats && React.createElement('div', { className: 'space-y-4' },
                        // Sign translations bar
                        React.createElement('div', null,
                            React.createElement('div', { className: 'flex justify-between text-sm mb-1.5' },
                                React.createElement('span', { className: 'text-slate-600 font-medium' }, '🤟 Sign Language'),
                                React.createElement('span', { className: 'text-slate-500' },
                                    stats.breakdown?.sign || 0
                                )
                            ),
                            React.createElement('div', { className: 'h-3 bg-slate-100 rounded-full overflow-hidden' },
                                React.createElement('div', {
                                    className: 'h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-700',
                                    style: {
                                        width: `${stats.total_translations > 0
                                            ? Math.round(((stats.breakdown?.sign || 0) / stats.total_translations) * 100)
                                            : 0}%`
                                    }
                                })
                            )
                        ),
                        // Speech translations bar
                        React.createElement('div', null,
                            React.createElement('div', { className: 'flex justify-between text-sm mb-1.5' },
                                React.createElement('span', { className: 'text-slate-600 font-medium' }, '🎤 Speech to Text'),
                                React.createElement('span', { className: 'text-slate-500' },
                                    stats.breakdown?.speech || 0
                                )
                            ),
                            React.createElement('div', { className: 'h-3 bg-slate-100 rounded-full overflow-hidden' },
                                React.createElement('div', {
                                    className: 'h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700',
                                    style: {
                                        width: `${stats.total_translations > 0
                                            ? Math.round(((stats.breakdown?.speech || 0) / stats.total_translations) * 100)
                                            : 0}%`
                                    }
                                })
                            )
                        ),
                        // Confidence distribution
                        React.createElement('div', { className: 'pt-4 border-t border-slate-100' },
                            React.createElement('p', { className: 'text-sm font-semibold text-slate-600 mb-3' }, '🎯 Confidence Level'),
                            React.createElement('div', { className: 'flex items-end gap-1.5 h-24' },
                                [
                                    { label: '0-20%', height: 15, color: 'bg-red-300' },
                                    { label: '20-40%', height: 20, color: 'bg-orange-300' },
                                    { label: '40-60%', height: 35, color: 'bg-amber-300' },
                                    { label: '60-80%', height: 65, color: 'bg-blue-400' },
                                    { label: '80-100%', height: 90, color: 'bg-emerald-400' },
                                ].map((bar, i) =>
                                    React.createElement('div', {
                                        key: i,
                                        className: 'flex-1 flex flex-col items-center gap-1'
                                    },
                                        React.createElement('div', {
                                            className: `w-full rounded-t-md ${bar.color} transition-all duration-500`,
                                            style: { height: `${bar.height}%` },
                                            title: bar.label
                                        }),
                                        React.createElement('span', { className: 'text-[9px] text-slate-400' },
                                            bar.label.split('-')[0]
                                        )
                                    )
                                )
                            )
                        )
                    )
                ),

                // Recent activity
                React.createElement('div', { className: 'lg:col-span-2 card p-6' },
                    React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                        React.createElement('h3', { className: 'text-lg font-bold text-slate-900' }, '📋 Recent Activity'),
                        React.createElement('span', { className: 'text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full' },
                            `${history.length} entries`
                        )
                    ),
                    React.createElement(HistoryTable, { items: history, loading })
                )
            )
        )
    );
}
