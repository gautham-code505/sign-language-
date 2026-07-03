/**
 * SignalBridge AI — Translator Page
 * Premium unified translator, conversation mode, hospital cards, and AI trainer.
 */

import React, { useState, useCallback, useEffect } from 'react';
import WebcamFeed from '../components/WebcamFeed.js';
import TranslationOutput from '../components/TranslationOutput.js';
import SpeechToText from '../components/SpeechToText.js';
import { logSignPrediction, logSpeechToText, logEmergency } from '../services/api.js';
import { speechService } from '../services/speechService.js';
import { EMERGENCY_PHRASES } from '../utils/constants.js';
import { trainGesture, getCustomGestures, clearCustomGestures } from '../utils/gestureClassifier.js';

const HOSPITAL_CARDS = [
    { phrase: 'Need Doctor', icon: '🏥', severity: 'critical', desc: 'Request immediate medical attendance' },
    { phrase: 'Need Medicine', icon: '💊', severity: 'high', desc: 'Request prescribed drugs or prescription' },
    { phrase: 'Chest Pain', icon: '💔', severity: 'critical', desc: 'Report cardiac symptoms immediately' },
    { phrase: 'Allergy', icon: '🤧', severity: 'high', desc: 'Report active allergic reaction' },
    { phrase: 'Fever', icon: '🌡️', severity: 'medium', desc: 'Report high body temperature' },
    { phrase: 'Difficulty Breathing', icon: '🫁', severity: 'critical', desc: 'Report respiratory issues' },
    { phrase: 'Emergency', icon: '🆘', severity: 'critical', desc: 'General critical situation alert' },
    { phrase: 'Blood Test', icon: '💉', severity: 'medium', desc: 'Inquire about scheduled tests' },
    { phrase: 'Water', icon: '💧', severity: 'low', desc: 'Request drinking water' },
    { phrase: 'Pain', icon: '😣', severity: 'medium', desc: 'Report active physical pain' },
];

const SEVERITY_COLORS = {
    critical: 'border-l-red-500 hover:border-red-300 dark:hover:border-red-700',
    high: 'border-l-orange-500 hover:border-orange-300 dark:hover:border-orange-700',
    medium: 'border-l-amber-500 hover:border-amber-300 dark:hover:border-amber-700',
    low: 'border-l-slate-400 hover:border-slate-300 dark:hover:border-slate-600',
};

const MODE_TABS = [
    { key: 'sign', icon: '🤟', label: 'Sign Mode' },
    { key: 'speech', icon: '🎤', label: 'Speech' },
    { key: 'hospital', icon: '🏥', label: 'Hospital' },
    { key: 'trainer', icon: '⚙️', label: 'AI Trainer' },
];

export default function Translator({ onEmergency }) {
    const [mode, setMode] = useState('sign');
    const [detectedGesture, setDetectedGesture] = useState(null);
    const [detectedConfidence, setDetectedConfidence] = useState(0);
    const [translationLog, setTranslationLog] = useState([]);
    const [autoSpeak, setAutoSpeak] = useState(true);
    const [webcamActive, setWebcamActive] = useState(true);

    // AI Trainer states
    const [trainLabel, setTrainLabel] = useState('');
    const [lastFrameData, setLastFrameData] = useState(null);
    const [customGesturesList, setCustomGesturesList] = useState([]);
    const [trainingSuccess, setTrainingSuccess] = useState(false);

    // Intelligent Conversation states
    const [conversationBuffer, setConversationBuffer] = useState([]);
    const [conversationHistory, setConversationHistory] = useState([]);
    const [autoAppend, setAutoAppend] = useState(true);

    useEffect(() => {
        setCustomGesturesList(getCustomGestures());
    }, []);

    const handleGestureDetected = useCallback(async (result) => {
        setDetectedGesture(result.gesture);
        setDetectedConfidence(result.confidence);
        setLastFrameData(result);

        const isEmergency = EMERGENCY_PHRASES.some(
            ep => ep.phrase.toLowerCase() === result.gesture.toLowerCase()
        );
        if (isEmergency && onEmergency) {
            onEmergency(result.gesture);
        }

        if (autoSpeak) {
            speechService.speak(result.gesture, { rate: 0.9 });
        }

        if (autoAppend) {
            setConversationBuffer(prev => {
                if (prev.length > 0 && prev[prev.length - 1] === result.gesture) {
                    return prev;
                }
                return [...prev, result.gesture];
            });
        }

        try {
            await logSignPrediction(result.gesture, result.confidence);
        } catch (e) {}

        setTranslationLog(prev => [{
            type: 'sign',
            text: result.gesture,
            confidence: result.confidence,
            time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
    }, [autoSpeak, onEmergency, autoAppend]);

    const handleSpeechTranscription = useCallback(async (text, confidence) => {
        try {
            await logSpeechToText(text, confidence);
        } catch (e) {}

        setTranslationLog(prev => [{
            type: 'speech',
            text,
            confidence,
            time: new Date().toLocaleTimeString()
        }, ...prev.slice(0, 19)]);
    }, []);

    const handleHospitalClick = useCallback((card) => {
        speechService.speakEmergency(card.phrase);
        if (onEmergency && ['high', 'critical'].includes(card.severity)) {
            onEmergency(card.phrase);
        }
    }, [onEmergency]);

    const handleTrainGesture = () => {
        if (!trainLabel.trim()) {
            alert('Please specify a gesture name first.');
            return;
        }
        if (!lastFrameData || !lastFrameData.landmarks) {
            alert('No active hand detected in camera view to capture.');
            return;
        }

        const success = trainGesture(
            trainLabel.trim(),
            lastFrameData.landmarks,
            lastFrameData.handedness
        );

        if (success) {
            setCustomGesturesList(getCustomGestures());
            setTrainingSuccess(true);
            setTrainLabel('');
            setTimeout(() => setTrainingSuccess(false), 3000);
        } else {
            alert('Training failed. Try placing hand closer to the camera.');
        }
    };

    const handleClearCustom = () => {
        clearCustomGestures();
        setCustomGesturesList([]);
    };

    const handleAddWordToSentence = () => {
        if (detectedGesture) {
            setConversationBuffer(prev => [...prev, detectedGesture]);
        }
    };

    const handleClearSentence = () => {
        setConversationBuffer([]);
    };

    const handleCompleteSentence = () => {
        if (conversationBuffer.length === 0) return;
        const sentence = conversationBuffer.join(' ') + '.';
        setConversationHistory(prev => [sentence, ...prev]);
        setConversationBuffer([]);
        if (autoSpeak) {
            speechService.speak(sentence);
        }
    };

    const modeDescriptions = {
        sign: 'Sign Language → Text & Speech (Trainable AI)',
        speech: 'Speech → Dynamic Sign Language Avatar',
        hospital: 'Hospital Mode — Quick access communication',
        trainer: 'Train custom gestures in real-time',
    };

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter' },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-6 py-8' },
            // Header
            React.createElement('div', { className: 'flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8' },
                React.createElement('div', null,
                    React.createElement('div', { className: 'flex items-center gap-2 mb-1' },
                        React.createElement('span', { className: 'text-xs text-slate-400 dark:text-slate-500 font-medium' }, 'Platform'),
                        React.createElement('span', { className: 'text-xs text-slate-300 dark:text-slate-600' }, '/'),
                        React.createElement('span', { className: 'text-xs text-indigo-500 dark:text-indigo-400 font-semibold' }, 'Translator')
                    ),
                    React.createElement('h1', { className: 'text-2xl font-display font-black text-slate-900 dark:text-white' },
                        'SignalBridge Translator'
                    ),
                    React.createElement('p', { className: 'text-slate-500 dark:text-slate-400 mt-0.5 text-[13px]' },
                        modeDescriptions[mode]
                    )
                ),
                // Mode Tabs
                React.createElement('div', { className: 'flex bg-slate-100 dark:bg-slate-900 rounded-xl p-1 border border-slate-200/50 dark:border-slate-800' },
                    MODE_TABS.map(tab =>
                        React.createElement('button', {
                            key: tab.key,
                            onClick: () => setMode(tab.key),
                            className: `px-3 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                mode === tab.key
                                    ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400'
                                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`
                        }, `${tab.icon} ${tab.label}`)
                    )
                )
            ),

            // Main split layout
            React.createElement('div', { className: 'flex flex-col lg:flex-row gap-5 split-layout' },
                // Left Panel
                React.createElement('div', { className: 'flex-1 space-y-4' },
                    ['sign', 'trainer'].includes(mode)
                        ? React.createElement('div', null,
                            React.createElement('div', { className: 'card overflow-hidden' },
                                React.createElement(WebcamFeed, {
                                    onGestureDetected: handleGestureDetected,
                                    isActive: webcamActive
                                })
                            ),
                            React.createElement('div', { className: 'flex gap-2 mt-3' },
                                React.createElement('button', {
                                    onClick: () => setWebcamActive(!webcamActive),
                                    className: `px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                                        webcamActive
                                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                    }`
                                }, webcamActive ? '● Camera Active' : '○ Camera Paused')
                            ))
                        : mode === 'speech'
                        ? React.createElement('div', { className: 'card p-6' },
                            React.createElement(SpeechToText, {
                                onTranscription: handleSpeechTranscription,
                                fontSize: 20
                            }))
                        : React.createElement('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
                            HOSPITAL_CARDS.map(card =>
                                React.createElement('button', {
                                    key: card.phrase,
                                    onClick: () => handleHospitalClick(card),
                                    className: `card card-interactive p-4 text-left border-l-[3px] ${SEVERITY_COLORS[card.severity] || ''}`
                                },
                                    React.createElement('div', { className: 'flex items-center gap-3' },
                                        React.createElement('span', { className: 'text-2xl flex-shrink-0' }, card.icon),
                                        React.createElement('div', { className: 'min-w-0' },
                                            React.createElement('h4', { className: 'font-bold text-slate-800 dark:text-white text-sm' }, card.phrase),
                                            React.createElement('p', { className: 'text-[11px] text-slate-400 dark:text-slate-500 truncate' }, card.desc)
                                        )
                                    )
                                )
                            )
                        )
                ),

                // Right Panel
                React.createElement('div', { className: 'flex-1 space-y-4' },
                    mode === 'trainer'
                        ? React.createElement('div', { className: 'card p-5 space-y-5' },
                            React.createElement('h3', { className: 'text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest' }, '⚙️ Custom AI Trainer'),
                            React.createElement('div', { className: 'space-y-3' },
                                React.createElement('div', null,
                                    React.createElement('label', { className: 'text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1.5' }, 'Gesture Label'),
                                    React.createElement('input', {
                                        type: 'text',
                                        placeholder: 'e.g. SOS, Medicine, Bathroom',
                                        value: trainLabel,
                                        onChange: (e) => setTrainLabel(e.target.value),
                                        className: 'w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 font-medium transition-all'
                                    })
                                ),
                                React.createElement('button', {
                                    onClick: handleTrainGesture,
                                    className: 'btn-primary w-full py-3 rounded-lg font-semibold text-sm flex items-center justify-center gap-2'
                                }, React.createElement('span', null, '💾 Capture & Train')),
                                trainingSuccess && React.createElement('div', { className: 'p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-lg text-center fade-in-up' },
                                    '✓ Gesture trained successfully!'
                                )
                            ),
                            React.createElement('div', { className: 'border-t border-slate-100 dark:border-slate-800 pt-4' },
                                React.createElement('div', { className: 'flex justify-between items-center mb-3' },
                                    React.createElement('h4', { className: 'text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest' }, 'Trained Gestures'),
                                    customGesturesList.length > 0 && React.createElement('button', {
                                        onClick: handleClearCustom,
                                        className: 'text-[11px] text-red-500 font-bold hover:underline'
                                    }, 'Clear All')
                                ),
                                customGesturesList.length > 0
                                    ? React.createElement('div', { className: 'flex flex-wrap gap-1.5 max-h-40 overflow-y-auto' },
                                        customGesturesList.map((g, idx) =>
                                            React.createElement('span', {
                                                key: idx,
                                                className: 'px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold border border-indigo-100 dark:border-indigo-900/30'
                                            }, `${g.gesture} (${g.handedness})`)
                                        )
                                    )
                                    : React.createElement('p', { className: 'text-xs text-slate-400 dark:text-slate-500 italic py-4 text-center' }, 'No custom gestures trained yet.')
                            )
                        )
                        : React.createElement('div', { className: 'space-y-4' },
                            // Translation Output
                            React.createElement('div', { className: 'card p-5' },
                                React.createElement('h3', { className: 'text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3' }, 'Real-time Translation'),
                                React.createElement(TranslationOutput, {
                                    gesture: detectedGesture,
                                    confidence: detectedConfidence,
                                    fontSize: 32
                                })
                            ),

                            // Conversation Builder
                            React.createElement('div', { className: 'card p-5 space-y-3' },
                                React.createElement('div', { className: 'flex justify-between items-center' },
                                    React.createElement('h3', { className: 'text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest' }, 'Conversation Builder'),
                                    React.createElement('button', {
                                        onClick: () => setAutoAppend(!autoAppend),
                                        className: `px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                                            autoAppend
                                                ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                        }`
                                    }, autoAppend ? 'Auto ●' : 'Auto ○')
                                ),
                                React.createElement('div', { className: 'p-3 rounded-lg bg-slate-50 dark:bg-slate-900 min-h-[50px] border border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 items-center' },
                                    conversationBuffer.length > 0
                                        ? conversationBuffer.map((word, idx) =>
                                            React.createElement('span', {
                                                key: idx,
                                                className: 'px-2 py-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-semibold text-slate-700 dark:text-slate-300'
                                            }, word)
                                        )
                                        : React.createElement('span', { className: 'text-[11px] text-slate-400 dark:text-slate-500 italic' }, 'Add gestures to build a sentence...')
                                ),
                                React.createElement('div', { className: 'flex gap-2' },
                                    React.createElement('button', {
                                        onClick: handleAddWordToSentence,
                                        disabled: !detectedGesture,
                                        className: 'flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold rounded-lg transition-colors active:scale-95 disabled:opacity-40'
                                    }, '+ Add Word'),
                                    React.createElement('button', {
                                        onClick: handleClearSentence,
                                        className: 'py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 text-[11px] font-bold rounded-lg transition-colors active:scale-95'
                                    }, 'Clear'),
                                    React.createElement('button', {
                                        onClick: handleCompleteSentence,
                                        disabled: conversationBuffer.length === 0,
                                        className: 'flex-1 py-2 btn-primary text-[11px] font-bold rounded-lg disabled:opacity-40'
                                    }, React.createElement('span', null, '⚡ Complete & Speak'))
                                )
                            ),

                            // Conversation History
                            conversationHistory.length > 0 && React.createElement('div', { className: 'card p-5 space-y-2' },
                                React.createElement('h3', { className: 'text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2' }, 'Conversation History'),
                                React.createElement('div', { className: 'space-y-1.5 max-h-32 overflow-y-auto' },
                                    conversationHistory.map((item, idx) =>
                                        React.createElement('div', { key: idx, className: 'p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800/50' },
                                            item
                                        )
                                    )
                                )
                            )
                        )
                )
            )
        )
    );
}
