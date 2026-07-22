/**
 * SignalBridge AI — Interactive Glowing Technical Architecture Graph
 * Visualizes the 8-node end-to-end data pipeline from Camera Pixels to LLM & 3D Avatar.
 */

import React, { useState } from 'react';

export default function ArchitectureGraph() {
    const [activeNode, setActiveNode] = useState(0);

    const NODES = [
        { id: 0, title: 'Browser Client', icon: '💻', desc: 'Runs zero-install SPA in Web Worker at 60 FPS' },
        { id: 1, title: 'MediaPipe Task', icon: '👁️', desc: 'GPU-accelerated hand detection & tracking' },
        { id: 2, title: '21 3D Landmarks', icon: '📐', desc: 'Extracts x, y, z joint coordinates per frame' },
        { id: 3, title: 'TF.js Classifier', icon: '🧠', desc: 'Neural network gesture classification' },
        { id: 4, title: 'AI Gateway LLM', icon: '⚡', desc: 'OpenRouter & Groq LLaMA-3.3 fallback chain' },
        { id: 5, title: 'Web Speech TTS', icon: '🔊', desc: 'Synthesizes natural speech audio in EN/TA/HI' },
        { id: 6, title: '3D Avatar Engine', icon: '🤟', desc: 'Three.js ISL pose quaternion kinematics' },
        { id: 7, title: 'SQLite Analytics', icon: '💾', desc: 'Async WAL database recording latency & metrics' },
    ];

    return React.createElement('div', { className: 'p-8 rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl space-y-8 font-sans' },
        // Header
        React.createElement('div', { className: 'flex justify-between items-center border-b border-slate-800 pb-4' },
            React.createElement('div', null,
                React.createElement('span', { className: 'px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-widest' }, 'Phase 5 Architecture'),
                React.createElement('h3', { className: 'text-xl font-display font-black text-white mt-1' }, 'SignalBridge AI System Pipeline')
            ),
            React.createElement('div', { className: 'flex items-center gap-2 text-xs text-emerald-400 font-mono' },
                React.createElement('span', { className: 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse' }),
                'All Nodes Active & Synced'
            )
        ),

        // Interactive SVG Diagram Grid
        React.createElement('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-4' },
            NODES.map((node, idx) =>
                React.createElement('div', {
                    key: idx,
                    onClick: () => setActiveNode(idx),
                    className: `p-4 rounded-2xl border cursor-pointer transition-all relative ${
                        activeNode === idx
                            ? 'bg-indigo-900/30 border-indigo-500 shadow-lg shadow-indigo-500/20 scale-105'
                            : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900 text-slate-300'
                    }`
                },
                    React.createElement('div', { className: 'flex justify-between items-start mb-2' },
                        React.createElement('span', { className: 'text-2xl' }, node.icon),
                        React.createElement('span', { className: 'text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400' }, `N0${idx + 1}`)
                    ),
                    React.createElement('h4', { className: 'text-xs font-bold text-white mb-1' }, node.title),
                    React.createElement('p', { className: 'text-[11px] text-slate-400 leading-tight' }, node.desc)
                )
            )
        ),

        // Active Node Detailed Telemetry Display
        React.createElement('div', { className: 'p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex justify-between items-center text-xs' },
            React.createElement('div', { className: 'flex items-center gap-3' },
                React.createElement('span', { className: 'text-3xl' }, NODES[activeNode].icon),
                React.createElement('div', null,
                    React.createElement('p', { className: 'font-bold text-white text-sm' }, `Node 0${activeNode + 1}: ${NODES[activeNode].title}`),
                    React.createElement('p', { className: 'text-slate-400' }, NODES[activeNode].desc)
                )
            ),
            React.createElement('span', { className: 'px-3 py-1 bg-indigo-600 text-white font-bold rounded-xl text-[11px]' }, 'Inspecting Node')
        )
    );
}
