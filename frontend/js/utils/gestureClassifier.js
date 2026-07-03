/**
 * SignalBridge AI — Gesture Classifier
 * Hybrid classifier: TensorFlow.js model (primary) with heuristic fallback.
 * 
 * Pipeline: MediaPipe Landmarks → TF.js Dense NN → Confidence → Prediction
 * Fallback: MediaPipe Landmarks → Rule-based heuristics → Prediction
 */

import { HAND_LANDMARKS as L } from './constants.js';
import { classifyWithTF, initTFClassifier, getTFStatus } from '../services/tfClassifier.js';

let activeClassifier = 'heuristic'; // 'tf' or 'heuristic'
let tfInitAttempted = false;

/**
 * Initialize TF classifier in background. Non-blocking.
 */
export async function initClassifier() {
    if (tfInitAttempted) return;
    tfInitAttempted = true;
    try {
        const success = await initTFClassifier();
        if (success) {
            activeClassifier = 'tf';
            console.log('🧠 Using TensorFlow.js classifier');
        }
    } catch (e) {
        console.warn('⚠️ TF classifier unavailable, using heuristic fallback');
        activeClassifier = 'heuristic';
    }
}

/**
 * Get the currently active classifier type.
 */
export function getClassifierType() {
    return activeClassifier;
}

// ── Custom Template Matching (unchanged) ──────────────

let customTemplates = null;

export function loadCustomTemplates() {
    try {
        const stored = localStorage.getItem('signalbridge_custom_gestures');
        customTemplates = stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Failed to load custom gestures:', e);
        customTemplates = [];
    }
    return customTemplates;
}

export function trainGesture(gestureName, landmarks, handedness = 'Right') {
    if (!customTemplates) loadCustomTemplates();
    const normalized = normalizeLandmarks(landmarks);
    if (!normalized) return false;
    
    customTemplates.push({
        gesture: gestureName,
        landmarks: normalized,
        handedness: handedness
    });
    
    try {
        localStorage.setItem('signalbridge_custom_gestures', JSON.stringify(customTemplates));
        return true;
    } catch (e) {
        console.error('Failed to save custom gesture:', e);
        return false;
    }
}

export function clearCustomGestures() {
    customTemplates = [];
    localStorage.removeItem('signalbridge_custom_gestures');
}

export function getCustomGestures() {
    if (!customTemplates) loadCustomTemplates();
    return customTemplates;
}

// ── Normalization ─────────────────────────────────────

function normalizeLandmarks(landmarks) {
    if (!landmarks || landmarks.length < 21) return null;
    const base = landmarks[0];
    const translated = landmarks.map(p => ({
        x: p.x - base.x,
        y: p.y - base.y,
        z: (p.z || 0) - (base.z || 0)
    }));
    const mcp = translated[9];
    const scale = Math.sqrt(mcp.x * mcp.x + mcp.y * mcp.y + mcp.z * mcp.z) || 1.0;
    return translated.map(p => ({
        x: p.x / scale,
        y: p.y / scale,
        z: p.z / scale
    }));
}

function calculateEuclideanDistance(l1, l2) {
    let sum = 0;
    for (let i = 0; i < 21; i++) {
        const p1 = l1[i]; const p2 = l2[i];
        if (!p1 || !p2) continue;
        const dx = p1.x - p2.x, dy = p1.y - p2.y, dz = (p1.z||0) - (p2.z||0);
        sum += dx * dx + dy * dy + dz * dz;
    }
    return Math.sqrt(sum);
}

// ── Heuristic Helpers ─────────────────────────────────

function getFingerStates(landmarks, handedness = 'Right') {
    if (!landmarks || landmarks.length < 21) return null;
    const index = landmarks[L.INDEX_TIP].y < landmarks[L.INDEX_PIP].y;
    const middle = landmarks[L.MIDDLE_TIP].y < landmarks[L.MIDDLE_PIP].y;
    const ring = landmarks[L.RING_TIP].y < landmarks[L.RING_PIP].y;
    const pinky = landmarks[L.PINKY_TIP].y < landmarks[L.PINKY_PIP].y;
    const isLeft = handedness === 'Left';
    const hDist = landmarks[L.THUMB_TIP].x - landmarks[L.THUMB_MCP].x;
    const thumbExtended = isLeft ? hDist > 0.04 : hDist < -0.04;
    const thumbExtendedFinal = thumbExtended || Math.abs(hDist) > 0.055;
    return { thumb: thumbExtendedFinal, index, middle, ring, pinky };
}

function distance(p1, p2) {
    return Math.sqrt(Math.pow(p1.x-p2.x,2) + Math.pow(p1.y-p2.y,2) + Math.pow((p1.z||0)-(p2.z||0),2));
}

function countExtended(f) {
    return [f.thumb, f.index, f.middle, f.ring, f.pinky].filter(Boolean).length;
}

// ── Heuristic Classifier ──────────────────────────────

function classifyHeuristic(landmarks, handedness = 'Right') {
    if (!landmarks || landmarks.length < 21) return null;
    const fingers = getFingerStates(landmarks, handedness);
    if (!fingers) return null;
    const extended = countExtended(fingers);
    const { thumb, index, middle, ring, pinky } = fingers;
    const thumbIndexDist = distance(landmarks[L.THUMB_TIP], landmarks[L.INDEX_TIP]);

    if (thumb && index && !middle && !ring && pinky) return { gesture: 'I Love You', confidence: 0.88 };
    if (thumbIndexDist < 0.06 && middle && ring && pinky) return { gesture: 'OK', confidence: 0.85 };
    if (thumb && !index && !middle && !ring && !pinky) {
        if (landmarks[L.THUMB_TIP].y < landmarks[L.THUMB_MCP].y) return { gesture: 'Yes', confidence: 0.82 };
    }
    if (extended === 5) {
        const spread = distance(landmarks[L.INDEX_TIP], landmarks[L.PINKY_TIP]);
        if (spread > 0.15) return { gesture: 'Stop', confidence: 0.80 };
        return { gesture: 'Hello', confidence: 0.85 };
    }
    if (extended === 0) return { gesture: 'S', confidence: 0.75 };
    if (index && middle && !ring && !pinky && !thumb) return { gesture: 'V', confidence: 0.85 };
    if (index && !middle && !ring && !pinky) {
        if (thumb) return { gesture: 'D', confidence: 0.78 };
        return { gesture: 'Help', confidence: 0.80 };
    }
    if (index && middle && ring && !pinky && !thumb) return { gesture: 'W', confidence: 0.82 };
    if (index && middle && ring && !pinky && thumb) return { gesture: 'Please', confidence: 0.78 };
    if (index && middle && ring && pinky && !thumb) return { gesture: 'B', confidence: 0.80 };
    if (index && !middle && !ring && pinky) {
        if (thumb) return { gesture: 'Y', confidence: 0.80 };
        return { gesture: 'Thank You', confidence: 0.78 };
    }
    if (thumb && index && !middle && !ring && !pinky) return { gesture: 'L', confidence: 0.82 };
    if (!thumb && !index && !middle && !ring && pinky) return { gesture: 'I', confidence: 0.78 };
    if (!thumb && !index && middle && !ring && !pinky) return { gesture: 'Sorry', confidence: 0.72 };
    if (thumb && !index && !middle && !ring && pinky) return { gesture: 'No', confidence: 0.75 };
    return { gesture: `Gesture (${extended} fingers)`, confidence: 0.50 };
}

// ── Main Classify Function (Hybrid) ───────────────────

/**
 * Classify a hand pose. Uses TF.js when available, falls back to heuristics.
 * Custom templates are always checked first.
 */
export function classifyGesture(landmarks, handedness = 'Right') {
    if (!landmarks || landmarks.length < 21) return null;

    // 1. Check custom trained gestures first (template matching)
    if (!customTemplates) loadCustomTemplates();
    if (customTemplates && customTemplates.length > 0) {
        const queryNorm = normalizeLandmarks(landmarks);
        if (queryNorm) {
            let minDistance = Infinity;
            let bestMatch = null;
            for (const template of customTemplates) {
                if (template.handedness === handedness) {
                    const dist = calculateEuclideanDistance(queryNorm, template.landmarks);
                    if (dist < minDistance) { minDistance = dist; bestMatch = template.gesture; }
                }
            }
            const threshold = 1.0;
            if (minDistance < threshold) {
                const confidence = Math.max(0.55, Math.min(0.99, 1 - (minDistance / (threshold * 2))));
                return { gesture: bestMatch, confidence };
            }
        }
    }

    // 2. Try TF.js classifier
    if (activeClassifier === 'tf') {
        const tfResult = classifyWithTF(landmarks, handedness);
        if (tfResult && tfResult.confidence > 0.5) {
            return tfResult;
        }
    }

    // 3. Fallback to heuristic
    return classifyHeuristic(landmarks, handedness);
}

// ── Gesture Stabilizer (unchanged) ────────────────────

export class GestureStabilizer {
    constructor(requiredFrames = 5) {
        this.requiredFrames = requiredFrames;
        this.history = [];
        this.currentGesture = null;
        this.currentConfidence = 0;
    }

    update(result) {
        if (!result) { this.history = []; return null; }
        this.history.push(result.gesture);
        if (this.history.length > this.requiredFrames * 2) this.history.shift();
        const recent = this.history.slice(-this.requiredFrames);
        if (recent.length < this.requiredFrames) return null;
        const allSame = recent.every(g => g === recent[0]);
        if (allSame && recent[0] !== this.currentGesture) {
            this.currentGesture = recent[0];
            this.currentConfidence = result.confidence;
            return { gesture: this.currentGesture, confidence: this.currentConfidence };
        }
        return null;
    }

    getCurrent() {
        return this.currentGesture ? { gesture: this.currentGesture, confidence: this.currentConfidence } : null;
    }

    reset() { this.history = []; this.currentGesture = null; this.currentConfidence = 0; }
}
