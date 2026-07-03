/**
 * SignalBridge AI — Sign Language Avatar
 * Animated SVG character that performs ASL hand signs
 * when speech is converted to sign language.
 */

import React, { useEffect, useState, useRef } from 'react';
import { speechToSignService, SIGN_POSES } from '../services/speechToSignService.js';

/** Render animated fingers based on pose data */
function Hand({ pose, side = 'right', className = '' }) {
    if (!pose) pose = SIGN_POSES.A;

    const isRight = side === 'right';
    const flip = isRight ? 1 : -1;
    const ext = (finger) => pose[finger] === 1;

    const fingerPaths = {
        thumb: ext('thumb')
            ? 'M-8,-20 Q-18,-30 -22,-18 Q-24,-8 -16,-2'
            : 'M-8,-20 Q-12,-14 -10,-6 Q-8,-2 -6,0',
        index: ext('index')
            ? 'M0,-22 L0,-48 Q0,-52 2,-52'
            : 'M0,-22 L0,-28 Q2,-30 4,-28',
        middle: ext('middle')
            ? 'M8,-22 L8,-50 Q8,-54 10,-54'
            : 'M8,-22 L8,-28 Q10,-30 12,-28',
        ring: ext('ring')
            ? 'M16,-20 L16,-46 Q16,-50 18,-50'
            : 'M16,-20 L16,-26 Q18,-28 20,-26',
        pinky: ext('pinky')
            ? 'M22,-16 L22,-40 Q22,-44 24,-44'
            : 'M22,-16 L22,-22 Q24,-24 26,-22',
    };

    const animClass = [
        pose.wave ? 'avatar-wave' : '',
        pose.shake ? 'avatar-shake' : '',
        pose.nod ? 'avatar-nod' : '',
        pose.raise ? 'avatar-raise' : '',
        pose.ily ? 'avatar-ily' : '',
        pose.motion === 'j' ? 'avatar-j-motion' : '',
        pose.motion === 'z' ? 'avatar-z-motion' : '',
    ].filter(Boolean).join(' ');

    return React.createElement('g', {
        className: `avatar-hand ${animClass} ${className}`,
        transform: `scale(${flip}, 1)`,
    },
        // Palm
        React.createElement('ellipse', {
            cx: 8, cy: 0, rx: 18, ry: 22,
            fill: '#fbbf24',
            stroke: '#d97706',
            strokeWidth: 1.5,
            className: pose.fist || pose.closed ? 'avatar-fist' : '',
        }),
        // Fingers
        ...['thumb', 'index', 'middle', 'ring', 'pinky'].map((f, i) =>
            React.createElement('path', {
                key: f,
                d: fingerPaths[f],
                fill: 'none',
                stroke: '#d97706',
                strokeWidth: 5,
                strokeLinecap: 'round',
                className: `avatar-finger avatar-finger-${i}`,
            })
        ),
        pose.emoji && React.createElement('text', {
            x: 8, y: -58,
            textAnchor: 'middle',
            fontSize: 20,
            className: 'avatar-sign-emoji',
        }, pose.emoji)
    );
}

/** Full avatar body with head, torso, and signing arm */
function AvatarBody({ currentSign, isListening, isPlaying }) {
    const pose = currentSign?.pose || null;
    const label = currentSign?.name || (isListening ? 'Listening...' : 'Ready');

    return React.createElement('svg', {
        viewBox: '0 0 320 400',
        className: 'avatar-svg',
        role: 'img',
        'aria-label': `Sign language avatar showing: ${label}`,
    },
        // Background glow
        React.createElement('defs', null,
            React.createElement('radialGradient', { id: 'avatarGlow', cx: '50%', cy: '40%', r: '50%' },
                React.createElement('stop', { offset: '0%', stopColor: '#8b5cf6', stopOpacity: 0.15 }),
                React.createElement('stop', { offset: '100%', stopColor: '#3b82f6', stopOpacity: 0 })
            )
        ),
        React.createElement('ellipse', { cx: 160, cy: 200, rx: 140, ry: 160, fill: 'url(#avatarGlow)' }),

        // Body
        React.createElement('g', { className: 'avatar-body' },
            // Torso
            React.createElement('path', {
                d: 'M110,180 Q160,175 210,180 L220,300 Q160,310 100,300 Z',
                fill: '#2563eb',
                stroke: '#1d4ed8',
                strokeWidth: 2,
            }),
            // Neck
            React.createElement('rect', { x: 145, y: 155, width: 30, height: 30, rx: 8, fill: '#fbbf24' }),
            // Head
            React.createElement('circle', {
                cx: 160, cy: 120, r: 52,
                fill: '#fbbf24',
                stroke: '#d97706',
                strokeWidth: 2,
                className: isListening ? 'avatar-head-listen' : '',
            }),
            // Hair
            React.createElement('path', {
                d: 'M108,100 Q160,60 212,100 Q210,80 160,70 Q110,80 108,100',
                fill: '#1e293b',
            }),
            // Eyes
            React.createElement('circle', { cx: 140, cy: 115, r: 6, fill: '#1e293b' }),
            React.createElement('circle', { cx: 180, cy: 115, r: 6, fill: '#1e293b' }),
            // Eye shine
            React.createElement('circle', { cx: 142, cy: 113, r: 2, fill: 'white' }),
            React.createElement('circle', { cx: 182, cy: 113, r: 2, fill: 'white' }),
            // Smile
            React.createElement('path', {
                d: 'M145,135 Q160,148 175,135',
                fill: 'none',
                stroke: '#d97706',
                strokeWidth: 2.5,
                strokeLinecap: 'round',
            }),
            // Left arm (resting)
            React.createElement('g', { className: 'avatar-arm-left', transform: 'translate(95, 190) rotate(15)' },
                React.createElement('line', { x1: 0, y1: 0, x2: -30, y2: 60, stroke: '#2563eb', strokeWidth: 14, strokeLinecap: 'round' }),
                React.createElement('g', { transform: 'translate(-30, 60)' },
                    React.createElement(Hand, { pose: SIGN_POSES.A, side: 'left' })
                )
            ),
            // Right arm (signing)
            React.createElement('g', {
                className: `avatar-arm-right ${isPlaying ? 'avatar-arm-signing' : ''}`,
                transform: 'translate(225, 190) rotate(-30)',
            },
                React.createElement('line', { x1: 0, y1: 0, x2: 30, y2: -50, stroke: '#2563eb', strokeWidth: 14, strokeLinecap: 'round' }),
                React.createElement('g', {
                    transform: 'translate(30, -50)',
                    className: isPlaying ? 'avatar-hand-active' : '',
                },
                    React.createElement(Hand, { pose: pose || SIGN_POSES.A, side: 'right' })
                )
            )
        ),

        // Sign label badge
        React.createElement('g', { transform: 'translate(160, 360)' },
            React.createElement('rect', {
                x: -70, y: -16, width: 140, height: 32, rx: 16,
                fill: isPlaying ? '#7c3aed' : isListening ? '#2563eb' : '#64748b',
                className: isPlaying ? 'avatar-badge-active' : '',
            }),
            React.createElement('text', {
                x: 0, y: 5,
                textAnchor: 'middle',
                fill: 'white',
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'Inter, sans-serif',
            }, label)
        )
    );
}

export default function SignLanguageAvatar({ text, isListening = false, autoPlay = true }) {
    const [currentSign, setCurrentSign] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [speed, setSpeed] = useState(1.0);
    const [langMode, setLangMode] = useState('ASL');
    const [queueLength, setQueueLength] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLarge, setIsLarge] = useState(false);
    const lastTextRef = useRef('');

    useEffect(() => {
        speechToSignService.onSignChange = (sign) => {
            setCurrentSign(sign);
            setIsPlaying(!!sign);
            setIsPaused(speechToSignService.isPaused);
            setQueueLength(speechToSignService.queue.length);
        };
        speechToSignService.onQueueComplete = () => {
            setIsPlaying(false);
            setIsPaused(false);
            setCurrentSign(null);
            setQueueLength(0);
        };
        return () => {
            speechToSignService.stop();
            speechToSignService.onSignChange = null;
            speechToSignService.onQueueComplete = null;
        };
    }, []);

    useEffect(() => {
        if (!text || !autoPlay || text === lastTextRef.current) return;
        lastTextRef.current = text;
        speechToSignService.playSequence(text);
    }, [text, autoPlay]);

    const handleReplay = () => {
        if (text) speechToSignService.playSequence(text);
    };

    const handlePlayPause = () => {
        if (isPaused) {
            speechToSignService.resume();
            setIsPaused(false);
        } else {
            speechToSignService.pause();
            setIsPaused(true);
        }
    };

    const handleSpeedChange = (val) => {
        setSpeed(val);
        speechToSignService.speedMultiplier = val;
    };

    const handleModeChange = (mode) => {
        setLangMode(mode);
        speechToSignService.languageMode = mode;
        if (text) {
            speechToSignService.playSequence(text);
        }
    };

    return React.createElement('div', { className: 'avatar-container space-y-4' },
        // Screen reader announcement (ARIA Live region)
        React.createElement('div', {
            'aria-live': 'polite',
            'aria-atomic': 'true',
            className: 'sr-only'
        }, currentSign ? `Avatar signs: ${currentSign.name}` : ''),
        // Status bar
        React.createElement('div', { className: 'avatar-status-bar' },
            React.createElement('div', { className: 'flex items-center gap-2' },
                React.createElement('span', {
                    className: `avatar-status-dot ${isListening ? 'listening' : isPlaying ? 'signing' : 'idle'}`,
                }),
                React.createElement('span', { className: 'text-xs font-semibold text-slate-500 dark:text-slate-400' },
                    isListening ? 'Converting speech to sign...'
                        : isPlaying ? `Signing (${langMode}) ${currentSign?.name || ''}...`
                        : 'Avatar ready'
                )
            ),
            React.createElement('div', { className: 'flex items-center gap-2' },
                // ISL vs ASL Toggle
                React.createElement('div', { className: 'flex bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700' },
                    React.createElement('button', {
                        onClick: () => handleModeChange('ASL'),
                        className: `text-[10px] px-2 py-1 rounded font-bold transition-all ${langMode === 'ASL' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}`
                    }, 'ASL'),
                    React.createElement('button', {
                        onClick: () => handleModeChange('ISL'),
                        className: `text-[10px] px-2 py-1 rounded font-bold transition-all ${langMode === 'ISL' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}`
                    }, 'ISL')
                ),
                text && React.createElement('button', {
                    onClick: handleReplay,
                    className: 'avatar-replay-btn',
                    'aria-label': 'Replay signs',
                }, '↻ Replay')
            )
        ),

        // Presentation Mode Overlay (Full-screen)
        isFullscreen && React.createElement('div', {
            className: 'fixed inset-0 bg-slate-950/95 z-[250] flex flex-col items-center justify-center p-6'
        },
            React.createElement('div', { className: 'absolute top-6 right-6 flex gap-3' },
                React.createElement('button', {
                    onClick: () => handleModeChange(langMode === 'ASL' ? 'ISL' : 'ASL'),
                    className: 'px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/10'
                }, `Mode: ${langMode}`),
                React.createElement('button', {
                    onClick: () => setIsFullscreen(false),
                    className: 'w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-lg transition-all active:scale-95 border border-white/10',
                    'aria-label': 'Close Presentation Mode'
                }, '✕')
            ),
            React.createElement('div', { className: 'w-full max-w-2xl aspect-[3/4] flex items-center justify-center p-8 bg-slate-900/40 rounded-3xl border border-white/5 shadow-2xl relative' },
                React.createElement(AvatarBody, {
                    currentSign,
                    isListening,
                    isPlaying: isPlaying && !isPaused,
                }),
                // Center-aligned presentation speed & play overlay
                React.createElement('div', { className: 'absolute bottom-6 left-6 right-6 flex items-center justify-between bg-black/40 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/5' },
                    React.createElement('div', { className: 'flex items-center gap-3' },
                        React.createElement('button', {
                            onClick: handlePlayPause,
                            className: 'w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg transition-all active:scale-95'
                        }, isPaused ? '▶' : '⏸'),
                        React.createElement('button', {
                            onClick: handleReplay,
                            className: 'text-xs text-white/80 hover:text-white font-bold'
                        }, '↻ Replay')
                    ),
                    React.createElement('div', { className: 'flex items-center gap-3 w-48' },
                        React.createElement('span', { className: 'text-[10px] text-white/60 font-semibold uppercase' }, 'Speed'),
                        React.createElement('input', {
                            type: 'range',
                            min: 0.5,
                            max: 2.0,
                            step: 0.1,
                            value: speed,
                            onChange: (e) => handleSpeedChange(parseFloat(e.target.value)),
                            className: 'w-full accent-blue-500'
                        })
                    )
                )
            ),
            currentSign && React.createElement('p', { className: 'text-3xl font-extrabold text-white mt-8 tracking-wide animate-pulse' },
                currentSign.name
            )
        ),

        // Avatar Stage
        React.createElement('div', { 
            className: `avatar-stage relative transition-all duration-350 ${
                isLarge ? 'min-h-[450px] max-w-lg mx-auto' : 'min-h-[280px]'
            }` 
        },
            React.createElement(AvatarBody, {
                currentSign,
                isListening,
                isPlaying: isPlaying && !isPaused,
            }),
            // Action Overlay (Play/Pause & Fullscreen/Size Toggles)
            React.createElement('div', { className: 'absolute bottom-4 right-4 flex gap-2' },
                React.createElement('button', {
                    onClick: () => setIsLarge(!isLarge),
                    className: 'w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-900 border border-white/20 flex items-center justify-center text-white text-xs transition-all active:scale-95 shadow-md',
                    'aria-label': isLarge ? 'Minimize display' : 'Maximize display'
                }, isLarge ? '🔍-' : '🔍+'),
                React.createElement('button', {
                    onClick: () => setIsFullscreen(true),
                    className: 'w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-900 border border-white/20 flex items-center justify-center text-white text-xs transition-all active:scale-95 shadow-md',
                    'aria-label': 'Presentation Mode'
                }, '📺'),
                isPlaying && React.createElement('button', {
                    onClick: handlePlayPause,
                    className: 'w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-900 border border-white/20 flex items-center justify-center text-white text-sm transition-all active:scale-95 shadow-md',
                    'aria-label': isPaused ? 'Resume sequence' : 'Pause sequence'
                }, isPaused ? '▶' : '⏸')
            )
        ),

        // Interactive Controls Panel
        React.createElement('div', { className: 'bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 space-y-3' },
            // Speed Slider
            React.createElement('div', null,
                React.createElement('div', { className: 'flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5' },
                    React.createElement('span', null, 'Avatar Sign Speed'),
                    React.createElement('span', { className: 'text-blue-600 dark:text-blue-400' }, `${speed.toFixed(1)}x`)
                ),
                React.createElement('input', {
                    type: 'range',
                    min: 0.5,
                    max: 2.0,
                    step: 0.1,
                    value: speed,
                    onChange: (e) => handleSpeedChange(parseFloat(e.target.value)),
                    className: 'w-full accent-blue-500 dark:bg-slate-700'
                })
            )
        ),

        // Queue indicator
        isPlaying && queueLength > 0 && React.createElement('div', { className: 'avatar-queue-bar' },
            React.createElement('div', { className: 'text-xs text-slate-400 mb-1' },
                `${queueLength + 1} signs in sequence`
            ),
            React.createElement('div', { className: 'avatar-queue-track' },
                React.createElement('div', {
                    className: 'avatar-queue-fill',
                    style: { width: `${Math.max(10, 100 - queueLength * 15)}%` },
                })
            )
        ),

        // Legend
        React.createElement('div', { className: 'avatar-legend' },
            React.createElement('span', { className: 'text-xs text-slate-400' },
                '🤟 Speech → Sign • 100% free • Optimized for ISL'
            )
        )
    );
}
