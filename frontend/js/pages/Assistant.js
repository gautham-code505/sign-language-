import React, { useState, useEffect, useCallback } from 'react';
import Avatar3D from '../components/Avatar3D.js';
import SpeechToText from '../components/SpeechToText.js';
import WebcamFeed from '../components/WebcamFeed.js';
import { timelineManager } from '../utils/animationTimeline.js';
import { llmService } from '../services/llmService.js';
import { speechService } from '../services/speechService.js';
import { t, getLanguage } from '../utils/i18n.js';

export default function Assistant({ onEmergency }) {
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [conversation, setConversation] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [processing, setProcessing] = useState(false);
    const [webcamActive, setWebcamActive] = useState(true);

    useEffect(() => {
        setConversation(llmService.getConversationHistory());
    }, []);

    const handleInput = async (text, confidence) => {
        if (!text.trim() || processing) return;
        setProcessing(true);
        
        try {
            // Add user input immediately for responsiveness
            setConversation(prev => [...prev, { role: 'user', content: text }]);
            
            // Get LLM response
            const responseText = await llmService.generateResponse(text);
            
            setConversation(llmService.getConversationHistory());
            
            // Play TTS and 3D Avatar Animation
            speechService.speak(responseText);
            timelineManager.playSequence(responseText);
            
        } catch (e) {
            console.error("Assistant Error:", e);
        } finally {
            setProcessing(false);
        }
    };

    const handleSpeechInput = async (text, confidence) => {
        await handleInput(text, confidence);
    };

    const handleGestureDetected = useCallback(async (result) => {
        if (processing) return;
        // Translate gesture to local language if applicable
        const gestureText = t(result.gesture);
        // Add a slight delay to avoid rapid firing
        setTimeout(() => {
            handleInput(gestureText, result.confidence);
        }, 1000);
    }, [processing, handleInput]);

    const handleReplay = (text) => {
        speechService.speak(text);
        timelineManager.playSequence(text);
    };

    const handleExport = () => {
        const history = llmService.getConversationHistory();
        const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `signalbridge-conversation-${new Date().getTime()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const filteredConversation = conversation.filter(msg => 
        msg.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter flex flex-col' },
        React.createElement('div', { className: `flex-1 w-full max-w-7xl mx-auto p-4 flex flex-col lg:flex-row gap-6 ${isFullScreen ? 'hidden' : ''}` },
            
            // Left Side: 3D Avatar and Camera
            React.createElement('div', { className: 'flex-1 lg:flex-[3] flex flex-col gap-4' },
                React.createElement('div', { className: 'flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800' },
                    React.createElement('div', null,
                        React.createElement('h1', { className: 'text-xl font-display font-black tracking-tight text-slate-900 dark:text-white' }, 'AI Accessibility Assistant'),
                        React.createElement('p', { className: 'text-xs text-slate-500' }, 'Interactive 3D Avatar & Sign Language Camera')
                    ),
                    React.createElement('div', { className: 'flex gap-2' },
                        React.createElement('button', { 
                            onClick: () => timelineManager.setSpeed(0.5),
                            className: 'px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition'
                        }, '0.5x'),
                        React.createElement('button', { 
                            onClick: () => timelineManager.setSpeed(1.0),
                            className: 'px-2 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-xs font-semibold rounded hover:bg-indigo-200 dark:hover:bg-indigo-900/60 transition'
                        }, '1x'),
                        React.createElement('button', { 
                            onClick: () => timelineManager.setSpeed(1.5),
                            className: 'px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition'
                        }, '1.5x')
                    )
                ),
                // Camera and Avatar Split View
                React.createElement('div', { className: 'flex flex-col md:flex-row gap-4 flex-1' },
                    // Webcam
                    React.createElement('div', { className: 'flex-1 min-h-[300px] flex flex-col gap-2' },
                        React.createElement('div', { className: 'flex-1 rounded-2xl overflow-hidden card' },
                            React.createElement(WebcamFeed, {
                                onGestureDetected: handleGestureDetected,
                                isActive: webcamActive
                            })
                        ),
                        React.createElement('button', {
                            onClick: () => setWebcamActive(!webcamActive),
                            className: `px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                                webcamActive
                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/30'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`
                        }, webcamActive ? '● Camera Active' : '○ Camera Paused')
                    ),
                    // Avatar
                    React.createElement('div', { className: 'flex-1 min-h-[300px] relative rounded-2xl overflow-hidden' },
                        React.createElement(Avatar3D, { 
                            isFullScreen, 
                            toggleFullScreen: () => setIsFullScreen(!isFullScreen) 
                        })
                    )
                ),
                React.createElement('div', { className: 'card p-4 flex flex-col md:flex-row justify-between items-center gap-4' },
                    React.createElement('div', { className: 'flex gap-2' },
                        React.createElement('button', { 
                            onClick: () => timelineManager.pause(),
                            className: 'p-2 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 transition' 
                        }, '⏸️'),
                        React.createElement('button', { 
                            onClick: () => timelineManager.resume(),
                            className: 'p-2 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 transition' 
                        }, '▶️')
                    ),
                    React.createElement(SpeechToText, { onTranscription: handleSpeechInput })
                )
            ),
            
            // Right Side: Conversation Timeline
            React.createElement('div', { className: 'flex-1 lg:flex-[2] card flex flex-col overflow-hidden max-h-[85vh]' },
                React.createElement('div', { className: 'p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-3' },
                    React.createElement('div', { className: 'flex justify-between items-center' },
                        React.createElement('h3', { className: 'font-bold text-sm uppercase tracking-wider text-slate-500' }, 'Conversation Timeline'),
                        React.createElement('button', { 
                            onClick: handleExport,
                            className: 'text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline'
                        }, 'Export Chat')
                    ),
                    React.createElement('input', {
                        type: 'text',
                        placeholder: 'Search conversation...',
                        value: searchQuery,
                        onChange: (e) => setSearchQuery(e.target.value),
                        className: 'w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-indigo-500'
                    })
                ),
                React.createElement('div', { className: 'flex-1 overflow-y-auto p-4 space-y-4' },
                    filteredConversation.length === 0 
                        ? React.createElement('p', { className: 'text-center text-slate-400 text-sm italic mt-10' }, 'No messages yet. Speak or sign to begin.')
                        : filteredConversation.map((msg, idx) => (
                            React.createElement('div', { 
                                key: idx, 
                                className: `flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`
                            },
                                React.createElement('span', { className: 'text-[10px] text-slate-400 font-semibold mb-1 uppercase tracking-wider' }, 
                                    msg.role === 'user' ? 'You' : 'Assistant'
                                ),
                                React.createElement('div', { 
                                    className: `px-4 py-2.5 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                                        msg.role === 'user' 
                                            ? 'bg-indigo-600 text-white rounded-tr-sm' 
                                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-tl-sm'
                                    }`
                                }, msg.content),
                                msg.role === 'assistant' && React.createElement('button', {
                                    onClick: () => handleReplay(msg.content),
                                    className: 'mt-1 text-[10px] text-indigo-500 font-semibold hover:underline flex items-center gap-1'
                                }, '🔄 Replay Sign')
                            )
                        )),
                    processing && React.createElement('div', { className: 'flex items-start' },
                        React.createElement('div', { className: 'px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-sm flex gap-1' },
                            React.createElement('span', { className: 'w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce' }),
                            React.createElement('span', { className: 'w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce', style: { animationDelay: '0.1s' } }),
                            React.createElement('span', { className: 'w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce', style: { animationDelay: '0.2s' } })
                        )
                    )
                )
            )
        ),
        
        // Render FullScreen Avatar independently to break out of layout bounds
        isFullScreen && React.createElement('div', { className: 'fixed inset-0 z-[100]' },
            React.createElement(Avatar3D, { 
                isFullScreen, 
                toggleFullScreen: () => setIsFullScreen(false) 
            })
        )
    );
}
