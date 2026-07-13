/**
 * SignalBridge AI — TensorFlow.js Gesture Classifier
 * Dense Neural Network that classifies 21 MediaPipe hand landmarks into gesture labels.
 * Pipeline: MediaPipe Hands → 21 Landmarks → Normalize → 63-dim tensor → Dense NN → Softmax → Prediction
 */

let tf = null;
let model = null;
let labelMap = [];
let isReady = false;
let initPromise = null;

// Default gesture labels matching the heuristic classifier
const DEFAULT_LABELS = [
    'A','B','C','D','E','F','G','H','I','J','K','L','M',
    'N','O','P','Q','R','S','T','U','V','W','X','Y','Z',
    'Hello', 'Hi', 'Good Morning', 'Good Afternoon', 'Good Evening', 'Goodbye',
    'Yes', 'No', 'Maybe', 'Okay', 'I Understand',
    'Thank You', 'Please', 'Sorry', 'Excuse Me', "You're Welcome",
    'Help', 'Emergency', 'Call Doctor', 'Call Police', 'Call Family', 'Danger',
    'Water', 'Food', 'Hungry', 'Thirsty', 'Tea', 'Coffee',
    'Mother', 'Father', 'Brother', 'Sister', 'Family', 'Friend',
    'Eat', 'Drink', 'Sleep', 'Walk', 'Sit', 'Stand', 'Study', 'Work',
    'Happy', 'Sad', 'Angry', 'Excited', 'Scared', 'Tired', 'Confused',
    'I need help.', 'I need water.', 'I am hungry.', 'Please call a doctor.', 'Please call my family.', 'Thank you for your help.', 'I am feeling sick.', 'Where is the restroom?', 'Please wait.', 'Please come here.', "I don't understand.", 'Can you repeat that?', 'Nice to meet you.', 'I am fine.',
    'Gesture'
];

/**
 * Normalize 21 landmarks to a 63-dimensional feature vector.
 * Translates to wrist origin and scales by palm length.
 */
function normalizeLandmarks(landmarks) {
    if (!landmarks || landmarks.length < 21) return null;
    const wrist = landmarks[0];
    
    // Translate to wrist origin
    const translated = landmarks.map(p => ({
        x: p.x - wrist.x,
        y: p.y - wrist.y,
        z: (p.z || 0) - (wrist.z || 0)
    }));
    
    // Scale by distance from wrist to middle finger MCP (index 9)
    const mcp = translated[9];
    const scale = Math.sqrt(mcp.x * mcp.x + mcp.y * mcp.y + mcp.z * mcp.z) || 1.0;
    
    // Flatten to 63-dim array [x0, y0, z0, x1, y1, z1, ...]
    const features = [];
    for (const p of translated) {
        features.push(p.x / scale, p.y / scale, p.z / scale);
    }
    return features;
}

/**
 * Generate synthetic training data from heuristic gesture patterns.
 * Creates landmark patterns that would trigger each rule in the heuristic classifier.
 */
function generateSyntheticData() {
    const samples = [];
    
    // Helper: create a base hand with all fingers down
    function baseHand() {
        const lm = [];
        // Wrist
        lm.push({ x: 0.5, y: 0.7, z: 0 });
        // Thumb: CMC, MCP, IP, TIP
        lm.push({ x: 0.42, y: 0.65, z: 0 });
        lm.push({ x: 0.40, y: 0.60, z: 0 });
        lm.push({ x: 0.39, y: 0.58, z: 0 });
        lm.push({ x: 0.38, y: 0.57, z: 0 }); // thumb tip - not extended
        // Index: MCP, PIP, DIP, TIP
        lm.push({ x: 0.46, y: 0.55, z: 0 });
        lm.push({ x: 0.45, y: 0.58, z: 0 }); // PIP
        lm.push({ x: 0.45, y: 0.60, z: 0 });
        lm.push({ x: 0.45, y: 0.62, z: 0 }); // tip below PIP = down
        // Middle: MCP, PIP, DIP, TIP
        lm.push({ x: 0.50, y: 0.54, z: 0 });
        lm.push({ x: 0.50, y: 0.57, z: 0 });
        lm.push({ x: 0.50, y: 0.59, z: 0 });
        lm.push({ x: 0.50, y: 0.61, z: 0 });
        // Ring: MCP, PIP, DIP, TIP
        lm.push({ x: 0.54, y: 0.55, z: 0 });
        lm.push({ x: 0.54, y: 0.58, z: 0 });
        lm.push({ x: 0.54, y: 0.60, z: 0 });
        lm.push({ x: 0.54, y: 0.62, z: 0 });
        // Pinky: MCP, PIP, DIP, TIP
        lm.push({ x: 0.58, y: 0.57, z: 0 });
        lm.push({ x: 0.58, y: 0.60, z: 0 });
        lm.push({ x: 0.58, y: 0.62, z: 0 });
        lm.push({ x: 0.58, y: 0.64, z: 0 });
        return lm;
    }

    // Extend finger by moving tip above PIP
    function extendFinger(lm, fingerBase) {
        // fingerBase: 5=index, 9=middle, 13=ring, 17=pinky
        const tip = fingerBase + 3;
        const pip = fingerBase + 1;
        lm[tip] = { ...lm[tip], y: lm[pip].y - 0.08 };
    }

    function extendThumb(lm) {
        lm[4] = { ...lm[4], x: lm[2].x - 0.08 }; // extend outward for Right hand
    }

    function addNoise(lm, scale = 0.008) {
        return lm.map(p => ({
            x: p.x + (Math.random() - 0.5) * scale,
            y: p.y + (Math.random() - 0.5) * scale,
            z: (p.z || 0) + (Math.random() - 0.5) * scale * 0.5,
        }));
    }

    const gestureMakers = {
        'S': () => { return baseHand(); }, // fist
        'Hello': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); extendFinger(h,9); extendFinger(h,13); extendFinger(h,17); return h; },
        'Stop': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); extendFinger(h,9); extendFinger(h,13); extendFinger(h,17); h[8].x -= 0.05; h[20].x += 0.05; return h; },
        'V': () => { const h = baseHand(); extendFinger(h,5); extendFinger(h,9); return h; },
        'Help': () => { const h = baseHand(); extendFinger(h,5); return h; },
        'W': () => { const h = baseHand(); extendFinger(h,5); extendFinger(h,9); extendFinger(h,13); return h; },
        'B': () => { const h = baseHand(); extendFinger(h,5); extendFinger(h,9); extendFinger(h,13); extendFinger(h,17); return h; },
        'D': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); return h; },
        'L': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); return h; },
        'I Love You': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); extendFinger(h,17); return h; },
        'I': () => { const h = baseHand(); extendFinger(h,17); return h; },
        'Y': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); extendFinger(h,17); return h; },
        'Thank You': () => { const h = baseHand(); extendFinger(h,5); extendFinger(h,17); return h; },
        'Please': () => { const h = baseHand(); extendThumb(h); extendFinger(h,5); extendFinger(h,9); extendFinger(h,13); return h; },
        'Yes': () => { const h = baseHand(); extendThumb(h); h[4].y = h[2].y - 0.1; return h; },
        'No': () => { const h = baseHand(); extendThumb(h); extendFinger(h,17); return h; },
        'OK': () => { const h = baseHand(); h[4] = { ...h[4], x: h[8].x, y: h[8].y }; extendFinger(h,9); extendFinger(h,13); extendFinger(h,17); return h; },
        'Sorry': () => { const h = baseHand(); extendFinger(h,9); return h; },
    };

    // Generate 25 noisy samples per gesture
    for (const [label, maker] of Object.entries(gestureMakers)) {
        for (let i = 0; i < 25; i++) {
            const lm = addNoise(maker(), 0.01);
            const features = normalizeLandmarks(lm);
            if (features) {
                samples.push({ features, label });
            }
        }
    }

    // Fill remaining labels with slight variations
    for (const label of DEFAULT_LABELS) {
        if (!gestureMakers[label]) {
            // Generate from fist with noise to fill the label space
            for (let i = 0; i < 5; i++) {
                const lm = addNoise(baseHand(), 0.015);
                const features = normalizeLandmarks(lm);
                if (features) {
                    samples.push({ features, label });
                }
            }
        }
    }

    return samples;
}

/**
 * Initialize the TensorFlow.js classifier.
 */
export async function initTFClassifier() {
    if (isReady) return true;
    if (initPromise) return initPromise;

    initPromise = (async () => {
        try {
            // Dynamically import TensorFlow.js
            tf = await import('@tensorflow/tfjs');
            
            // Try to load saved model from IndexedDB
            try {
                model = await tf.loadLayersModel('indexeddb://signalbridge-gesture-model');
                const storedLabels = localStorage.getItem('signalbridge_tf_labels');
                if (storedLabels) {
                    labelMap = JSON.parse(storedLabels);
                } else {
                    labelMap = DEFAULT_LABELS;
                }
                isReady = true;
                console.log('✅ TF Gesture Classifier loaded from IndexedDB');
                return true;
            } catch (e) {
                // No saved model — build and train from scratch
                console.log('ℹ️ No saved model found, generating initial model...');
            }

            // Generate synthetic data and train
            const syntheticData = generateSyntheticData();
            labelMap = [...new Set(syntheticData.map(s => s.label))];
            
            // Build model
            model = buildModel(63, labelMap.length);
            
            // Prepare training data
            const xs = tf.tensor2d(syntheticData.map(s => s.features));
            const labelIndices = syntheticData.map(s => labelMap.indexOf(s.label));
            const ys = tf.oneHot(tf.tensor1d(labelIndices, 'int32'), labelMap.length);

            // Train
            await model.fit(xs, ys, {
                epochs: 30,
                batchSize: 32,
                shuffle: true,
                verbose: 0,
            });

            // Cleanup tensors
            xs.dispose();
            ys.dispose();

            // Save model and labels
            await model.save('indexeddb://signalbridge-gesture-model');
            localStorage.setItem('signalbridge_tf_labels', JSON.stringify(labelMap));

            isReady = true;
            console.log(`✅ TF Gesture Classifier trained (${labelMap.length} classes, ${syntheticData.length} samples)`);
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize TF Classifier:', error);
            initPromise = null;
            return false;
        }
    })();

    return initPromise;
}

/**
 * Build a Dense Neural Network model.
 */
function buildModel(inputDim, numClasses) {
    const m = tf.sequential();
    m.add(tf.layers.dense({ inputShape: [inputDim], units: 128, activation: 'relu' }));
    m.add(tf.layers.dropout({ rate: 0.3 }));
    m.add(tf.layers.dense({ units: 64, activation: 'relu' }));
    m.add(tf.layers.dropout({ rate: 0.2 }));
    m.add(tf.layers.dense({ units: numClasses, activation: 'softmax' }));
    m.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy'],
    });
    return m;
}

/**
 * Classify hand landmarks using the TF model.
 * @param {Array} landmarks - 21 MediaPipe hand landmarks
 * @param {string} handedness - 'Left' or 'Right'
 * @returns {{ gesture: string, confidence: number } | null}
 */
export function classifyWithTF(landmarks, handedness = 'Right') {
    if (!isReady || !model || !tf) return null;

    const features = normalizeLandmarks(landmarks);
    if (!features) return null;

    // Mirror x-coordinates for left hand to normalize to right-hand space
    const input = [...features];
    if (handedness === 'Left') {
        for (let i = 0; i < 63; i += 3) {
            input[i] = -input[i]; // flip x
        }
    }

    const result = tf.tidy(() => {
        const inputTensor = tf.tensor2d([input]);
        const prediction = model.predict(inputTensor);
        const probabilities = prediction.dataSync();
        const maxIdx = prediction.argMax(-1).dataSync()[0];
        return {
            gesture: labelMap[maxIdx] || 'Unknown',
            confidence: probabilities[maxIdx],
        };
    });

    // Filter low confidence
    if (result.confidence < 0.35) {
        return null;
    }

    return result;
}

/**
 * Retrain the model with user-provided samples.
 * @param {Array} samples - [{ features: number[63], label: string }]
 * @param {Function} onProgress - callback(epoch, loss, accuracy)
 * @returns {Promise<{ accuracy: number }>}
 */
export async function retrainModel(samples, onProgress = null) {
    if (!tf) {
        tf = await import('@tensorflow/tfjs');
    }

    // Merge new labels with existing
    const newLabels = [...new Set(samples.map(s => s.label))];
    for (const label of newLabels) {
        if (!labelMap.includes(label)) {
            labelMap.push(label);
        }
    }

    // Also include synthetic data for existing gestures to prevent catastrophic forgetting
    const syntheticData = generateSyntheticData();
    const allSamples = [...syntheticData, ...samples];

    // Rebuild model with updated label count
    model = buildModel(63, labelMap.length);

    const xs = tf.tensor2d(allSamples.map(s => s.features));
    const labelIndices = allSamples.map(s => {
        const idx = labelMap.indexOf(s.label);
        return idx >= 0 ? idx : 0;
    });
    const ys = tf.oneHot(tf.tensor1d(labelIndices, 'int32'), labelMap.length);

    let finalAccuracy = 0;

    await model.fit(xs, ys, {
        epochs: 50,
        batchSize: 16,
        shuffle: true,
        validationSplit: 0.15,
        verbose: 0,
        callbacks: {
            onEpochEnd: (epoch, logs) => {
                finalAccuracy = logs.acc || logs.accuracy || 0;
                if (onProgress) {
                    onProgress(epoch + 1, logs.loss, finalAccuracy);
                }
            }
        }
    });

    xs.dispose();
    ys.dispose();

    // Save updated model
    await model.save('indexeddb://signalbridge-gesture-model');
    localStorage.setItem('signalbridge_tf_labels', JSON.stringify(labelMap));

    isReady = true;
    return { accuracy: finalAccuracy };
}

/**
 * Export model weights as downloadable files.
 */
export async function exportModelWeights() {
    if (!model) return null;
    await model.save('downloads://signalbridge-gesture-model');
    return true;
}

/**
 * Get classifier status.
 */
export function getTFStatus() {
    return {
        ready: isReady,
        labels: labelMap,
        numClasses: labelMap.length,
    };
}

/**
 * Get the normalization function for external use (Gesture Studio).
 */
export { normalizeLandmarks };
