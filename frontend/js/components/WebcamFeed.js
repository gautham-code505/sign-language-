/**
 * SignalBridge AI — WebcamFeed Component
 * Camera with MediaPipe hand landmark overlay, TF.js classification, and confidence visualization.
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { initHandDetection, detectHands, drawLandmarks, isReady } from '../services/signDetection.js';
import { classifyGesture, GestureStabilizer, initClassifier, getClassifierType } from '../utils/gestureClassifier.js';
import { accessibilitySettings } from '../utils/accessibility.js';

export default function WebcamFeed({ onGestureDetected, isActive = true }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const animFrameRef = useRef(null);
    const stabilizerRef = useRef(new GestureStabilizer(6));
    const frameCountRef = useRef(0);
    const prevLandmarksRef = useRef(null);
    const [cameraReady, setCameraReady] = useState(false);
    const [modelReady, setModelReady] = useState(false);
    const [error, setError] = useState(null);
    const [currentGesture, setCurrentGesture] = useState(null);
    const [classifierType, setClassifierType] = useState('heuristic');
    const [fps, setFps] = useState(0);
    const fpsCounterRef = useRef({ frames: 0, lastTime: performance.now() });

    // Initialize camera
    useEffect(() => {
        let stream = null;

        async function startCamera() {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                    setCameraReady(true);
                }
            } catch (err) {
                setError('Camera access denied. Please allow camera permission.');
                console.error('Camera error:', err);
            }
        }

        if (isActive) startCamera();

        return () => {
            if (stream) stream.getTracks().forEach(t => t.stop());
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
    }, [isActive]);

    // Initialize MediaPipe + TF classifier
    useEffect(() => {
        async function loadModels() {
            const success = await initHandDetection();
            setModelReady(success);
            if (!success) {
                setError('Failed to load hand detection model. Please refresh.');
                return;
            }
            // Init TF classifier in background (non-blocking)
            await initClassifier();
            setClassifierType(getClassifierType());
        }
        loadModels();
    }, []);

    // Check if landmarks changed significantly (optimization)
    function landmarksChanged(prev, current) {
        if (!prev || !current) return true;
        let totalDist = 0;
        for (let i = 0; i < Math.min(prev.length, current.length); i++) {
            const dx = prev[i].x - current[i].x;
            const dy = prev[i].y - current[i].y;
            totalDist += dx * dx + dy * dy;
        }
        return totalDist > 0.0005; // threshold for meaningful movement
    }

    // Detection loop with frame throttling
    useEffect(() => {
        if (!cameraReady || !modelReady || !isActive) return;

        function processFrame() {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!video || !canvas) return;

            frameCountRef.current++;

            // FPS counter
            const fpsData = fpsCounterRef.current;
            fpsData.frames++;
            const elapsed = performance.now() - fpsData.lastTime;
            if (elapsed >= 1000) {
                setFps(Math.round(fpsData.frames * 1000 / elapsed));
                fpsData.frames = 0;
                fpsData.lastTime = performance.now();
            }

            const ctx = canvas.getContext('2d');
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Frame throttling: skip every other frame when FPS is high
            const shouldSkip = fps > 30 && frameCountRef.current % 2 !== 0;

            if (!shouldSkip) {
                const result = detectHands(video, performance.now());

                if (result && result.landmarks.length > 0) {
                    drawLandmarks(ctx, result.landmarks, canvas.width, canvas.height);

                    const currentLandmarks = result.landmarks[0];
                    const handednessLabel = result.handedness[0]?.[0]?.categoryName || 'Right';

                    // Landmark caching: skip classification if hand barely moved
                    const changed = landmarksChanged(prevLandmarksRef.current, currentLandmarks);
                    prevLandmarksRef.current = currentLandmarks;

                    if (changed) {
                        const classification = classifyGesture(currentLandmarks, handednessLabel);
                        const stable = stabilizerRef.current.update(classification);

                        if (stable) {
                            setCurrentGesture(stable);
                            setClassifierType(getClassifierType());
                            if (onGestureDetected) {
                                onGestureDetected({
                                    gesture: stable.gesture,
                                    confidence: stable.confidence,
                                    landmarks: currentLandmarks,
                                    handedness: handednessLabel
                                });
                            }
                        }
                    }
                }
            }

            animFrameRef.current = requestAnimationFrame(processFrame);
        }

        animFrameRef.current = requestAnimationFrame(processFrame);

        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
    }, [cameraReady, modelReady, isActive, onGestureDetected, fps]);

    // Confidence color
    const confidenceColor = currentGesture
        ? currentGesture.confidence >= 0.8 ? 'ring-emerald-500/40'
        : currentGesture.confidence >= 0.5 ? 'ring-amber-500/40'
        : 'ring-red-500/40'
        : 'ring-transparent';

    return React.createElement('div', {
        className: `webcam-container ring-4 ${confidenceColor} transition-all duration-500 relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center`
    },
        // Video element
        React.createElement('video', {
            ref: videoRef,
            className: `w-full h-full object-cover ${accessibilitySettings.leftHanded ? 'scale-x-[-1]' : ''}`,
            autoPlay: true, playsInline: true, muted: true,
            id: 'webcam-video'
        }),

        // Canvas overlay for landmarks
        React.createElement('canvas', {
            ref: canvasRef,
            className: `absolute top-0 left-0 w-full h-full ${accessibilitySettings.leftHanded ? 'scale-x-[-1]' : ''}`,
            id: 'landmark-canvas'
        }),

        // Loading: camera
        !cameraReady && !error && React.createElement('div', {
            className: 'absolute inset-0 flex items-center justify-center bg-slate-900'
        },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3' }),
                React.createElement('p', { className: 'text-white/60 text-xs' }, 'Initializing camera...')
            )
        ),

        // Loading: model
        cameraReady && !modelReady && !error && React.createElement('div', {
            className: 'absolute top-3 left-3 right-3 glass rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2'
        },
            React.createElement('div', { className: 'w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin' }),
            'Loading hand detection model...'
        ),

        // Error
        error && React.createElement('div', {
            className: 'absolute inset-0 flex items-center justify-center bg-slate-900 p-6'
        },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'w-12 h-12 mx-auto mb-3 rounded-xl bg-slate-800 flex items-center justify-center text-xl' }, '📷'),
                React.createElement('p', { className: 'text-white font-semibold text-sm mb-1' }, 'Camera Required'),
                React.createElement('p', { className: 'text-white/50 text-xs' }, error)
            )
        ),

        // Status overlay
        cameraReady && modelReady && React.createElement('div', { className: 'webcam-overlay' },
            React.createElement('div', { className: 'flex items-center justify-between' },
                React.createElement('div', { className: 'flex items-center gap-2' },
                    React.createElement('span', { className: 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse' }),
                    React.createElement('span', { className: 'text-white/70 text-[10px] font-medium' }, 'Live Detection'),
                    // Classifier badge
                    React.createElement('span', {
                        className: `px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            classifierType === 'tf'
                                ? 'bg-indigo-500/30 text-indigo-300'
                                : 'bg-amber-500/30 text-amber-300'
                        }`
                    }, classifierType === 'tf' ? 'TF' : 'Heuristic'),
                    // FPS
                    React.createElement('span', { className: 'text-white/30 text-[9px] tabular-nums' }, `${fps}fps`)
                ),
                React.createElement('div', { className: 'flex items-center gap-2' },
                    currentGesture && React.createElement('div', {
                        className: 'bg-white/15 backdrop-blur-sm rounded-md px-2.5 py-1 text-white text-xs font-semibold flex items-center gap-1.5'
                    },
                        currentGesture.gesture,
                        React.createElement('span', {
                            className: `text-[9px] px-1 py-0.5 rounded ${
                                currentGesture.confidence >= 0.8 ? 'bg-emerald-500/30 text-emerald-300'
                                : currentGesture.confidence >= 0.5 ? 'bg-amber-500/30 text-amber-300'
                                : 'bg-red-500/30 text-red-300'
                            } tabular-nums`
                        }, `${Math.round(currentGesture.confidence * 100)}%`)
                    )
                )
            )
        )
    );
}
