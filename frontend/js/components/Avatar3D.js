import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import AvatarModel from './AvatarModel.js';
import { timelineManager } from '../utils/animationTimeline.js';

export default function Avatar3D({ isFullScreen = false, toggleFullScreen }) {
    const [timelineState, setTimelineState] = useState(timelineManager.getState());

    useEffect(() => {
        // Subscribe to timeline updates
        const unsubscribe = timelineManager.subscribe((newState) => {
            setTimelineState({ ...newState });
        });
        return () => unsubscribe();
    }, []);

    return React.createElement('div', { 
        className: `relative transition-all duration-500 ease-in-out ${isFullScreen ? 'fixed inset-0 z-50 bg-slate-950' : 'w-full h-full rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-b from-indigo-900 to-slate-900'}`
    },
        React.createElement(Canvas, { 
            camera: { position: [0, 1.5, 3], fov: 45 },
            shadows: true,
            gl: { antialias: true, alpha: true }
        },
            // Environment & Lighting
            React.createElement('ambientLight', { intensity: 0.5 }),
            React.createElement('directionalLight', { 
                position: [5, 5, 5], 
                intensity: 1, 
                castShadow: true,
                'shadow-mapSize-width': 1024,
                'shadow-mapSize-height': 1024
            }),
            React.createElement('spotLight', { position: [-5, 5, 2], intensity: 0.5, angle: 0.3, penumbra: 1 }),
            React.createElement(Environment, { preset: 'city' }),
            
            // Avatar
            React.createElement(AvatarModel, { timelineState }),

            // Ground shadows
            React.createElement(ContactShadows, { 
                position: [0, 0, 0], 
                opacity: 0.4, 
                scale: 10, 
                blur: 2, 
                far: 4 
            }),

            // Controls
            React.createElement(OrbitControls, {
                enablePan: false,
                minPolarAngle: Math.PI / 4,
                maxPolarAngle: Math.PI / 2 + 0.1,
                minDistance: 1.5,
                maxDistance: 5,
                target: [0, 1.2, 0]
            })
        ),

        // UI Controls Overlay
        React.createElement('div', { className: 'absolute bottom-4 right-4 flex items-center gap-2' },
            React.createElement('button', {
                onClick: toggleFullScreen,
                className: 'p-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur text-white transition-colors',
                title: isFullScreen ? 'Exit Full Screen' : 'Full Screen'
            },
                isFullScreen ? '↙️' : '↗️'
            )
        ),
        
        // Timeline Status Overlay
        timelineState.isActive && React.createElement('div', { className: 'absolute top-4 left-4 flex items-center gap-2' },
            React.createElement('span', { className: 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse' }),
            React.createElement('span', { className: 'text-xs font-semibold text-white/90 uppercase tracking-widest' }, 
                `Signing: ${timelineState.currentPhrase}`
            )
        )
    );
}
