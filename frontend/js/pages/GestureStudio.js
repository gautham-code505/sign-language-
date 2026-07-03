import React, { useState, useEffect, useRef, useCallback } from 'react';
import WebcamFeed from '../components/WebcamFeed.js';
import { getDatasets, saveDataset, getModels, saveModel } from '../services/api.js';
import { retrainModel, getTFStatus } from '../services/tfClassifier.js';

export default function GestureStudio() {
    const [recording, setRecording] = useState(false);
    const [gestureLabel, setGestureLabel] = useState('');
    const [samples, setSamples] = useState([]);
    const [training, setTraining] = useState(false);
    const [progress, setProgress] = useState(0);
    const [accuracy, setAccuracy] = useState(null);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        setStatus(getTFStatus());
    }, []);

    const handleGestureDetected = useCallback((data) => {
        if (!recording || !gestureLabel) return;
        
        // Save the raw landmarks and label
        setSamples(prev => [...prev, {
            features: data.landmarks, // We will normalize in retrain
            label: gestureLabel,
            handedness: data.handedness
        }]);
    }, [recording, gestureLabel]);

    const handleTrain = async () => {
        if (samples.length === 0) return;
        setTraining(true);
        setProgress(0);
        
        try {
            const result = await retrainModel(samples, (epoch, loss, acc) => {
                setProgress(Math.round((epoch / 50) * 100));
            });
            setAccuracy(result.accuracy);
            setStatus(getTFStatus());
            
            // Also save the dataset to backend
            await saveDataset(gestureLabel + '_dataset_' + Date.now(), JSON.stringify(samples));
            
        } catch (e) {
            console.error("Training failed", e);
        } finally {
            setTraining(false);
        }
    };

    return React.createElement('div', { className: 'p-8 max-w-6xl mx-auto space-y-8 animate-fade-in' },
        React.createElement('div', { className: 'flex justify-between items-center' },
            React.createElement('h1', { className: 'text-3xl font-display font-bold' }, 'Gesture Studio'),
            React.createElement('div', { className: 'text-sm text-slate-500' },
                status?.ready ? `✅ Model Ready (${status.numClasses} classes)` : '⏳ Loading Model...'
            )
        ),
        
        React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-2 gap-8' },
            // Webcam side
            React.createElement('div', { className: 'space-y-4' },
                React.createElement('div', { className: 'aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-xl relative' },
                    React.createElement(WebcamFeed, { onGestureDetected: handleGestureDetected, isActive: true })
                ),
                React.createElement('div', { className: 'card p-6 space-y-4' },
                    React.createElement('h2', { className: 'text-lg font-bold' }, 'Record Gesture'),
                    React.createElement('input', {
                        type: 'text',
                        placeholder: 'Gesture Name (e.g., Hello)',
                        value: gestureLabel,
                        onChange: e => setGestureLabel(e.target.value),
                        className: 'input-field w-full'
                    }),
                    React.createElement('button', {
                        className: `btn w-full ${recording ? 'bg-red-500 hover:bg-red-600' : 'btn-primary'}`,
                        onClick: () => setRecording(!recording),
                        disabled: !gestureLabel || training
                    }, recording ? 'Stop Recording' : 'Start Recording')
                )
            ),
            
            // Training & Data side
            React.createElement('div', { className: 'space-y-4' },
                React.createElement('div', { className: 'card p-6 space-y-4' },
                    React.createElement('h2', { className: 'text-lg font-bold' }, 'Dataset'),
                    React.createElement('p', { className: 'text-sm text-slate-500' }, `Recorded Samples: ${samples.length}`),
                    React.createElement('div', { className: 'h-40 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2' },
                        samples.map((s, i) => React.createElement('div', { key: i, className: 'text-xs py-1 border-b border-slate-200 dark:border-slate-700' },
                            `#${i+1} - ${s.label} (${s.handedness})`
                        ))
                    ),
                    React.createElement('button', {
                        className: 'btn btn-primary w-full',
                        onClick: handleTrain,
                        disabled: samples.length < 10 || training
                    }, training ? `Training... ${progress}%` : 'Train Custom Model'),
                    accuracy !== null && React.createElement('div', { className: 'p-3 bg-emerald-500/10 text-emerald-600 rounded-lg text-sm font-semibold' },
                        `Training Complete! Accuracy: ${(accuracy * 100).toFixed(1)}%`
                    )
                )
            )
        )
    );
}
