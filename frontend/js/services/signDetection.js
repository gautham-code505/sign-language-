/**
 * SignalBridge AI — Sign Detection Service
 * Initializes MediaPipe HandLandmarker and processes video frames.
 */

import { HAND_CONNECTIONS } from '../utils/constants.js';

let handLandmarker = null;
let isInitialized = false;
let initPromise = null;

/**
 * Initialize the MediaPipe HandLandmarker.
 * Uses the CDN-hosted MediaPipe Tasks Vision module.
 */
export async function initHandDetection() {
    if (isInitialized) return true;
    if (initPromise) return initPromise;

    initPromise = (async () => {
        try {
            // Dynamically import MediaPipe from CDN
            const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs');
            const { HandLandmarker, FilesetResolver } = vision;

            const filesetResolver = await FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
            );

            handLandmarker = await HandLandmarker.createFromOptions(filesetResolver, {
                baseOptions: {
                    modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
                    delegate: 'GPU'
                },
                runningMode: 'VIDEO',
                numHands: 2,
                minHandDetectionConfidence: 0.5,
                minHandPresenceConfidence: 0.5,
                minTrackingConfidence: 0.5,
            });

            isInitialized = true;
            console.log('✅ MediaPipe HandLandmarker initialized');
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize HandLandmarker:', error);
            initPromise = null;
            return false;
        }
    })();

    return initPromise;
}

/**
 * Detect hands in a video frame.
 * @param {HTMLVideoElement} video - The video element to analyze.
 * @param {number} timestamp - The current timestamp in ms.
 * @returns {{ landmarks: Array, handedness: Array } | null}
 */
export function detectHands(video, timestamp) {
    if (!handLandmarker || !video || video.readyState < 2) return null;

    try {
        const result = handLandmarker.detectForVideo(video, timestamp);
        return {
            landmarks: result.landmarks || [],
            handedness: result.handedness || [],
            worldLandmarks: result.worldLandmarks || [],
        };
    } catch (error) {
        // Silently handle frame processing errors
        return null;
    }
}

/**
 * Draw hand landmarks on a canvas.
 */
export function drawLandmarks(ctx, landmarks, width, height) {
    if (!landmarks || landmarks.length === 0) return;

    for (const hand of landmarks) {
        // Draw connections
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
        ctx.lineWidth = 2;

        for (const [start, end] of HAND_CONNECTIONS) {
            const p1 = hand[start];
            const p2 = hand[end];
            if (p1 && p2) {
                ctx.beginPath();
                ctx.moveTo(p1.x * width, p1.y * height);
                ctx.lineTo(p2.x * width, p2.y * height);
                ctx.stroke();
            }
        }

        // Draw landmark points
        for (const point of hand) {
            const x = point.x * width;
            const y = point.y * height;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fillStyle = '#3b82f6';
            ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }
}

/**
 * Check if HandLandmarker is ready.
 */
export function isReady() {
    return isInitialized;
}
