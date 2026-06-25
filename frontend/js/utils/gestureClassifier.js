/**
 * SignalBridge AI — Gesture Classifier
 * Rule-based classifier that maps hand landmarks to ASL gestures.
 * 
 * Uses finger extension detection and thumb position analysis
 * to classify hand poses into ASL letters and common signs.
 */

import { HAND_LANDMARKS as L } from './constants.js';

/**
 * Determine if each finger is extended based on landmark positions.
 * @param {Array} landmarks - 21 hand landmark points from MediaPipe
 * @returns {{ thumb: boolean, index: boolean, middle: boolean, ring: boolean, pinky: boolean }}
 */
function getFingerStates(landmarks) {
    if (!landmarks || landmarks.length < 21) return null;

    // For fingers: tip y < pip y means extended (in screen coords, y increases downward)
    const index = landmarks[L.INDEX_TIP].y < landmarks[L.INDEX_PIP].y;
    const middle = landmarks[L.MIDDLE_TIP].y < landmarks[L.MIDDLE_PIP].y;
    const ring = landmarks[L.RING_TIP].y < landmarks[L.RING_PIP].y;
    const pinky = landmarks[L.PINKY_TIP].y < landmarks[L.PINKY_PIP].y;

    // Thumb: compare x position relative to MCP (works for right hand)
    // For right hand: thumb tip x < thumb ip x means extended to the left
    const thumbExtended = Math.abs(landmarks[L.THUMB_TIP].x - landmarks[L.THUMB_MCP].x) > 0.05;

    return { thumb: thumbExtended, index, middle, ring, pinky };
}

/**
 * Calculate distance between two landmarks.
 */
function distance(p1, p2) {
    return Math.sqrt(
        Math.pow(p1.x - p2.x, 2) + 
        Math.pow(p1.y - p2.y, 2) +
        Math.pow((p1.z || 0) - (p2.z || 0), 2)
    );
}

/**
 * Count extended fingers.
 */
function countExtended(fingers) {
    return [fingers.thumb, fingers.index, fingers.middle, fingers.ring, fingers.pinky]
        .filter(Boolean).length;
}

/**
 * Classify a hand pose into an ASL gesture.
 * @param {Array} landmarks - 21 hand landmarks
 * @returns {{ gesture: string, confidence: number } | null}
 */
export function classifyGesture(landmarks) {
    if (!landmarks || landmarks.length < 21) return null;

    const fingers = getFingerStates(landmarks);
    if (!fingers) return null;

    const extended = countExtended(fingers);
    const { thumb, index, middle, ring, pinky } = fingers;

    // Distance helpers
    const thumbIndexDist = distance(landmarks[L.THUMB_TIP], landmarks[L.INDEX_TIP]);
    const thumbMiddleDist = distance(landmarks[L.THUMB_TIP], landmarks[L.MIDDLE_TIP]);
    const indexMiddleDist = distance(landmarks[L.INDEX_TIP], landmarks[L.MIDDLE_TIP]);

    // ── Common Signs (higher priority) ──────────────────
    
    // I Love You: thumb + index + pinky extended, middle + ring down
    if (thumb && index && !middle && !ring && pinky) {
        return { gesture: 'I Love You', confidence: 0.88 };
    }

    // OK sign: thumb and index tips touching, others extended
    if (thumbIndexDist < 0.06 && middle && ring && pinky) {
        return { gesture: 'OK', confidence: 0.85 };
    }

    // Thumbs up: only thumb extended, hand roughly vertical
    if (thumb && !index && !middle && !ring && !pinky) {
        const thumbUp = landmarks[L.THUMB_TIP].y < landmarks[L.THUMB_MCP].y;
        if (thumbUp) {
            return { gesture: 'Yes', confidence: 0.82 };
        }
    }

    // Open palm (all five extended) → Hello / Stop
    if (extended === 5) {
        // If fingers are spread wide, it's "Stop"
        const spread = distance(landmarks[L.INDEX_TIP], landmarks[L.PINKY_TIP]);
        if (spread > 0.15) {
            return { gesture: 'Stop', confidence: 0.80 };
        }
        return { gesture: 'Hello', confidence: 0.85 };
    }

    // Fist (nothing extended) → could be 'S' or 'No' with shaking context
    if (extended === 0) {
        return { gesture: 'S', confidence: 0.75 };
    }

    // ── ASL Alphabet ────────────────────────────────────

    // Peace sign (V): index + middle extended, rest down
    if (index && middle && !ring && !pinky && !thumb) {
        return { gesture: 'V', confidence: 0.85 };
    }

    // Point up: only index extended
    if (index && !middle && !ring && !pinky) {
        // Check if it's 'D' (index up, thumb touching middle) or just pointing
        if (thumb) {
            return { gesture: 'D', confidence: 0.78 };
        }
        return { gesture: 'Help', confidence: 0.80 };
    }

    // W: index + middle + ring extended
    if (index && middle && ring && !pinky && !thumb) {
        return { gesture: 'W', confidence: 0.82 };
    }

    // Three (index + middle + ring + thumb)
    if (index && middle && ring && !pinky && thumb) {
        return { gesture: 'Please', confidence: 0.78 };
    }

    // Four: all fingers except thumb
    if (index && middle && ring && pinky && !thumb) {
        return { gesture: 'B', confidence: 0.80 };
    }

    // Rock sign (index + pinky) → Y or Rock
    if (index && !middle && !ring && pinky) {
        if (thumb) {
            return { gesture: 'Y', confidence: 0.80 };
        }
        return { gesture: 'Thank You', confidence: 0.78 };
    }

    // L shape: index + thumb extended
    if (thumb && index && !middle && !ring && !pinky) {
        return { gesture: 'L', confidence: 0.82 };
    }

    // Pinky only
    if (!thumb && !index && !middle && !ring && pinky) {
        return { gesture: 'I', confidence: 0.78 };
    }

    // Middle only
    if (!thumb && !index && middle && !ring && !pinky) {
        return { gesture: 'Sorry', confidence: 0.72 };
    }

    // Thumb + pinky (hang loose / call me)
    if (thumb && !index && !middle && !ring && pinky) {
        return { gesture: 'No', confidence: 0.75 };
    }

    // Default: unrecognized
    return { gesture: `Gesture (${extended} fingers)`, confidence: 0.50 };
}

/**
 * Get a stable gesture by requiring consistency over multiple frames.
 */
export class GestureStabilizer {
    constructor(requiredFrames = 5) {
        this.requiredFrames = requiredFrames;
        this.history = [];
        this.currentGesture = null;
        this.currentConfidence = 0;
    }

    /**
     * Add a frame result and return the stabilized gesture if consistent.
     */
    update(result) {
        if (!result) {
            this.history = [];
            return null;
        }

        this.history.push(result.gesture);
        if (this.history.length > this.requiredFrames * 2) {
            this.history.shift();
        }

        // Check last N frames for consistency
        const recent = this.history.slice(-this.requiredFrames);
        if (recent.length < this.requiredFrames) return null;

        const allSame = recent.every(g => g === recent[0]);
        if (allSame && recent[0] !== this.currentGesture) {
            this.currentGesture = recent[0];
            this.currentConfidence = result.confidence;
            return { gesture: this.currentGesture, confidence: this.currentConfidence };
        }

        return null; // Not yet stable or same as current
    }

    /**
     * Get current gesture without requiring a new detection.
     */
    getCurrent() {
        return this.currentGesture 
            ? { gesture: this.currentGesture, confidence: this.currentConfidence }
            : null;
    }

    reset() {
        this.history = [];
        this.currentGesture = null;
        this.currentConfidence = 0;
    }
}
