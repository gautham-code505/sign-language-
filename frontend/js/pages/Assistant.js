import React, { useState, useEffect, useCallback } from 'react';
import Avatar3D from '../components/Avatar3D.js';
import SpeechToText from '../components/SpeechToText.js';
import WebcamFeed from '../components/WebcamFeed.js';
import CopilotChatPanel from '../components/CopilotChatPanel.js';
import { timelineManager } from '../utils/animationTimeline.js';
import { llmService } from '../services/llmService.js';
import { speechService } from '../services/speechService.js';
import { t, getLanguage } from '../utils/i18n.js';

export default function Assistant({ onEmergency }) {
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [conversation, setConversation] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [webcamActive, setWebcamActive] = useState(true);
    const [providerInfo, setProviderInfo] = useState(null);

    useEffect(() => {
        setConversation(llmService.getConversationHistory());
        setProviderInfo(llmService.getLastProviderInfo());
    }, []);

    const handleInput = async (text, confidence) => {
        if (!text.trim() || processing) return;
        setProcessing(true);
        
        try {
            // Add user input immediately for instant responsiveness
            setConversation(prev => [...prev, { role: 'user', content: text }]);
            
            // Generate Copilot response through AI Gateway
            const responseText = await llmService.generateResponse(text);
            
            setConversation([...llmService.getConversationHistory()]);
            setProviderInfo(llmService.getLastProviderInfo());
            
            // Synchronize Audio & 3D Avatar Keyframes
            speechService.speak(responseText);
            timelineManager.playSequence(responseText);
            
        } catch (e) {
            console.error("Copilot Assistant Error:", e);
        } finally {
            setProcessing(false);
        }
    };

    const handleSpeechInput = async (text, confidence) => {
        await handleInput(text, confidence);
    };

    const handleGestureDetected = useCallback(async (result) => {
        if (processing) return;
        const gestureText = t(result.gesture);
        setTimeout(() => {
            handleInput(gestureText, result.confidence);
        }, 1000);
    }, [processing, handleInput]);

    const handleClearChat = () => {
        llmService.clearContext();
        setConversation([]);
        setProviderInfo(null);
    };

    const handleExport = () => {
        const history = llmService.getConversationHistory();
        const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `signalbridge-copilot-chat-${new Date().getTime()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter flex flex-col' },
        React.createElement('div', { className: `flex-1 w-full max-w-7xl mx-auto p-4 flex flex-col lg:flex-row gap-6 ${isFullScreen ? 'hidden' : ''}` },
            
            // Left Column: 3D Avatar & Camera Split View
            React.createElement('div', { className: 'flex-1 lg:flex-[3] flex flex-col gap-4' },
                React.createElement('div', { className: 'flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800' },
                    React.createElement('div', null,
                        React.createElement('h1', { className: 'text-xl font-display font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2' }, 
                            React.createElement('span', { className: 'text-indigo-600 dark:text-indigo-400' }, '🤟'),
                            'AI Accessibility Platform'
                        ),
                        React.createElement('p', { className: 'text-xs text-slate-500 dark:text-slate-400' }, 'Real-time Camera Sign Detection & Synchronized 3D Avatar')
                    ),
                    React.createElement('div', { className: 'flex gap-2' },
                        React.createElement('button', { 
                            onClick: () => timelineManager.setSpeed(0.5),
                            className: 'px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition'
                        }, '0.5x'),
                        React.createElement('button', { 
                            onClick: () => timelineManager.setSpeed(1.0),
                            className: 'px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-xs font-semibold rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/60 transition border border-indigo-200 dark:border-indigo-800'
                        }, '1.0x'),
                        React.createElement('button', { 
                            onClick: () => timelineManager.setSpeed(1.5),
                            className: 'px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition'
                        }, '1.5x')
                    )
                ),

                // Camera & Avatar Grid
                React.createElement('div', { className: 'flex flex-col md:flex-row gap-4 flex-1' },
                    // Webcam Stream Feed
                    React.createElement('div', { className: 'flex-1 min-h-[300px] flex flex-col gap-2' },
                        React.createElement('div', { className: 'flex-1 rounded-2xl overflow-hidden card border border-slate-200 dark:border-slate-800 shadow-md' },
                            React.createElement(WebcamFeed, {
                                onGestureDetected: handleGestureDetected,
                                isActive: webcamActive
                            })
                        ),
                        React.createElement('button', {
                            onClick: () => setWebcamActive(!webcamActive),
                            className: `px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                                webcamActive
                                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`
                        }, webcamActive ? '● Sign Camera Active' : '○ Camera Paused')
                    ),
                    
                    // 3D Sign Language Avatar Render
                    React.createElement('div', { className: 'flex-1 min-h-[300px] relative rounded-2xl overflow-hidden card border border-slate-200 dark:border-slate-800 shadow-md' },
                        React.createElement(Avatar3D, { 
                            isFullScreen, 
                            toggleFullScreen: () => setIsFullScreen(!isFullScreen) 
                        })
                    )
                ),

                // Controls & Speech Mic Interface Bar
                React.createElement('div', { className: 'card p-4 flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm' },
                    React.createElement('div', { className: 'flex gap-2' },
                        React.createElement('button', { 
                            onClick: () => timelineManager.pause(),
                            className: 'px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5' 
                        }, '⏸️ Pause Avatar'),
                        React.createElement('button', { 
                            onClick: () => timelineManager.resume(),
                            className: 'px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5' 
                        }, '▶️ Resume')
                    ),
                    React.createElement(SpeechToText, { onTranscription: handleSpeechInput })
                )
            ),

            // Right Column: Copilot AI Assistant Panel
            React.createElement('div', { className: 'flex-1 lg:flex-[2.5] flex flex-col max-h-[88vh]' },
                React.createElement(CopilotChatPanel, {
                    conversation,
                    onSendMessage: handleInput,
                    processing,
                    onClearChat: handleClearChat,
                    onExportChat: handleExport,
                    currentProviderInfo: providerInfo
                })
            )
        ),
        
        // FullScreen Avatar Modal overlay
        isFullScreen && React.createElement('div', { className: 'fixed inset-0 z-[100]' },
            React.createElement(Avatar3D, { 
                isFullScreen, 
                toggleFullScreen: () => setIsFullScreen(false) 
            })
        )
    );
}
