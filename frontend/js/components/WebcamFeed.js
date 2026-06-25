/**
 * SignalBridge AI — WebcamFeed Component
 * Camera initialization with MediaPipe hand landmark overlay.
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { initHandDetection, detectHands, drawLandmarks, isReady } from '../services/signDetection.js';
import { classifyGesture, GestureStabilizer } from '../utils/gestureClassifier.js';

export default function WebcamFeed({ onGestureDetected, isActive = true }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const animFrameRef = useRef(null);
    const stabilizerRef = useRef(new GestureStabilizer(6));
    const [cameraReady, setCameraReady] = useState(false);
    const [modelReady, setModelReady] = useState(false);
    const [error, setError] = useState(null);
    const [currentGesture, setCurrentGesture] = useState(null);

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
            if (stream) {
                stream.getTracks().forEach(t => t.stop());
            }
            if (animFrameRef.current) {
                cancelAnimationFrame(animFrameRef.current);
            }
        };
    }, [isActive]);

    // Initialize MediaPipe
    useEffect(() => {
        async function loadModel() {
            const success = await initHandDetection();
            setModelReady(success);
            if (!success) {
                setError('Failed to load hand detection model. Please refresh.');
            }
        }
        loadModel();
    }, []);

    // Detection loop
    useEffect(() => {
        if (!cameraReady || !modelReady || !isActive) return;

        function processFrame() {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!video || !canvas) return;

            const ctx = canvas.getContext('2d');
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const result = detectHands(video, performance.now());

            if (result && result.landmarks.length > 0) {
                // Draw landmarks
                drawLandmarks(ctx, result.landmarks, canvas.width, canvas.height);

                // Classify gesture for first hand
                const classification = classifyGesture(result.landmarks[0]);
                const stable = stabilizerRef.current.update(classification);

                if (stable) {
                    setCurrentGesture(stable);
                    if (onGestureDetected) {
                        onGestureDetected(stable);
                    }
                }
            }

            animFrameRef.current = requestAnimationFrame(processFrame);
        }

        animFrameRef.current = requestAnimationFrame(processFrame);

        return () => {
            if (animFrameRef.current) {
                cancelAnimationFrame(animFrameRef.current);
            }
        };
    }, [cameraReady, modelReady, isActive, onGestureDetected]);

    return React.createElement('div', { className: 'webcam-container' },
        // Video element
        React.createElement('video', {
            ref: videoRef,
            className: 'w-full h-full object-cover',
            autoPlay: true,
            playsInline: true,
            muted: true,
            id: 'webcam-video'
        }),

        // Canvas overlay for landmarks
        React.createElement('canvas', {
            ref: canvasRef,
            className: 'absolute top-0 left-0 w-full h-full',
            id: 'landmark-canvas'
        }),

        // Loading state
        !cameraReady && !error && React.createElement('div', {
            className: 'absolute inset-0 flex items-center justify-center bg-slate-900'
        },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4' }),
                React.createElement('p', { className: 'text-white/70 text-sm' }, 'Initializing camera...')
            )
        ),

        // Loading model
        cameraReady && !modelReady && !error && React.createElement('div', {
            className: 'absolute top-4 left-4 right-4 glass rounded-xl px-4 py-3 text-sm text-slate-700 flex items-center gap-2'
        },
            React.createElement('div', { className: 'w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin' }),
            'Loading hand detection model...'
        ),

        // Error state
        error && React.createElement('div', {
            className: 'absolute inset-0 flex items-center justify-center bg-slate-900 p-6'
        },
            React.createElement('div', { className: 'text-center' },
                React.createElement('p', { className: 'text-4xl mb-4' }, '📷'),
                React.createElement('p', { className: 'text-white font-medium mb-2' }, 'Camera Required'),
                React.createElement('p', { className: 'text-white/60 text-sm' }, error)
            )
        ),

        // Status overlay
        cameraReady && modelReady && React.createElement('div', { className: 'webcam-overlay' },
            React.createElement('div', { className: 'flex items-center justify-between' },
                React.createElement('div', { className: 'flex items-center gap-2' },
                    React.createElement('span', { className: 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse' }),
                    React.createElement('span', { className: 'text-white/80 text-xs font-medium' }, 'Live Detection')
                ),
                currentGesture && React.createElement('div', {
                    className: 'bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1 text-white text-sm font-semibold'
                }, currentGesture.gesture)
            )
        )
    );
}
