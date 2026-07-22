/**
 * SignalBridge AI — Copilot AI Assistant Panel Component
 * GitHub Copilot & ChatGPT-inspired glassmorphic chat interface.
 * Specialized for Sign Language, Accessibility, Voice Synthesis, Slash Commands, and 3D Avatar Sync.
 */

import React, { useState, useEffect, useRef } from 'react';
import { timelineManager } from '../utils/animationTimeline.js';
import { speechService } from '../services/speechService.js';
import { t, getLanguage } from '../utils/i18n.js';

// Markdown Mini Parser Helper
function renderMarkdown(text) {
    if (!text) return '';
    // Format headers, bold text, code blocks, bullet points
    let html = text
        .replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-900 text-indigo-300 p-3 rounded-lg text-xs font-mono my-2 overflow-x-auto border border-slate-800">$1</pre>')
        .replace(/`([^`]+)`/g, '<code class="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n\n/g, '<br/><br/>')
        .replace(/\n- (.*?)/g, '<br/>• $1');

    return { __html: html };
}

export default function CopilotChatPanel({
    conversation,
    onSendMessage,
    processing,
    onClearChat,
    onExportChat,
    currentProviderInfo
}) {
    const [inputText, setInputText] = useState('');
    const [showSlashMenu, setShowSlashMenu] = useState(false);
    const [autoSpeak, setAutoSpeak] = useState(true);
    const chatEndRef = useRef(null);

    const SLASH_COMMANDS = [
        { cmd: '/translate', desc: 'Translate sentence to Sign Language & Tamil/Hindi' },
        { cmd: '/learn', desc: 'Learn ISL/ASL gesture step-by-step' },
        { cmd: '/avatar', desc: 'Generate 3D Avatar keyframe animation' },
        { cmd: '/emergency', desc: 'Trigger high-priority emergency broadcast' },
        { cmd: '/explain', desc: 'Explain hand landmarks & gesture structure' },
        { cmd: '/history', desc: 'View conversation audit log' },
    ];

    const SUGGESTION_CHIPS = [
        { label: '🤟 Translate', action: '/translate I need help' },
        { label: '🚨 Emergency', action: '/emergency Request Immediate Medical Help' },
        { label: '🏥 Hospital', action: 'Need doctor in hospital' },
        { label: '📖 Dictionary', action: '/explain HELLO' },
        { label: '📚 Learn ISL', action: 'How do I sign Hello?' },
    ];


    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation, processing]);

    const handleInputChange = (e) => {
        const val = e.target.value;
        setInputText(val);
        setShowSlashMenu(val.startsWith('/'));
    };

    const handleSelectSlashCommand = (cmd) => {
        setInputText(cmd + ' ');
        setShowSlashMenu(false);
    };

    const handleSend = () => {
        if (!inputText.trim() || processing) return;
        onSendMessage(inputText.trim());
        setInputText('');
        setShowSlashMenu(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleReplaySign = (text) => {
        speechService.speak(text);
        timelineManager.playSequence(text);
    };

    return React.createElement('div', { className: 'flex flex-col h-full bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden backdrop-blur-xl' },
        
        // Copilot Header
        React.createElement('div', { className: 'p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 flex justify-between items-center' },
            React.createElement('div', { className: 'flex items-center gap-3' },
                React.createElement('div', { className: 'w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 font-black text-sm' }, '⚡'),
                React.createElement('div', null,
                    React.createElement('div', { className: 'flex items-center gap-2' },
                        React.createElement('h3', { className: 'font-display font-black text-base text-slate-900 dark:text-white tracking-tight' }, 'SignalBridge Copilot'),
                        React.createElement('span', { className: 'px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40' }, 
                            currentProviderInfo?.provider ? `AI: ${currentProviderInfo.provider.toUpperCase()}` : 'AI GATEWAY'
                        )
                    ),
                    React.createElement('p', { className: 'text-[11px] text-slate-500 dark:text-slate-400' }, 'Accessibility & Sign Language Intelligence Center')
                )
            ),
            React.createElement('div', { className: 'flex items-center gap-2' },
                React.createElement('button', {
                    onClick: () => setAutoSpeak(!autoSpeak),
                    title: autoSpeak ? 'Auto-Voice Enabled' : 'Auto-Voice Muted',
                    className: `p-2 rounded-lg text-xs font-semibold transition ${
                        autoSpeak 
                            ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`
                }, autoSpeak ? '🔊 Voice' : '🔇 Mute'),
                React.createElement('button', {
                    onClick: onExportChat,
                    className: 'px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition'
                }, 'Export')
            )
        ),

        // Quick Suggestion Chips Bar
        React.createElement('div', { className: 'px-4 py-2 bg-slate-100/50 dark:bg-slate-950/40 border-b border-slate-200/50 dark:border-slate-800/50 flex gap-2 overflow-x-auto scrollbar-none' },
            SUGGESTION_CHIPS.map((chip, idx) => 
                React.createElement('button', {
                    key: idx,
                    onClick: () => { setInputText(chip.action); },
                    className: 'whitespace-nowrap px-3 py-1 bg-white dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-700/60 rounded-full text-xs font-medium transition shadow-2xs'
                }, chip.label)
            )
        ),

        // Message Thread Container with ARIA Live Region for Accessibility
        React.createElement('div', { 
            className: 'flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin',
            'aria-live': 'polite',
            'aria-atomic': 'false'
        },
            conversation.length === 0 
                ? React.createElement('div', { className: 'h-full flex flex-col items-center justify-center text-center p-8 text-slate-400' },
                    React.createElement('div', { className: 'w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-3xl mb-3 border border-indigo-100 dark:border-indigo-900/40' }, '🤟'),
                    React.createElement('h4', { className: 'font-bold text-slate-800 dark:text-slate-200 text-sm mb-1' }, 'Welcome to SignalBridge Copilot'),
                    React.createElement('p', { className: 'text-xs max-w-sm' }, 'Type a message, speak via microphone, or sign in front of the camera. Try typing "/" for quick commands.')
                )
                : conversation.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return React.createElement('div', { 
                        key: idx, 
                        className: `flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`
                    },
                        React.createElement('div', { className: 'flex items-center gap-1.5 px-1' },
                            React.createElement('span', { className: 'text-[10px] font-bold text-slate-400 uppercase tracking-wider' }, 
                                isUser ? 'You' : (msg.provider ? `Copilot (${msg.provider})` : 'Copilot')
                            )
                        ),

                        // Message Content Box
                        React.createElement('div', { 
                            className: `px-4 py-3 rounded-2xl max-w-[90%] text-sm shadow-sm transition-all ${
                                isUser 
                                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-xs' 
                                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-tl-xs'
                            }`
                        },
                            React.createElement('div', { 
                                className: 'prose dark:prose-invert max-w-none text-xs md:text-sm leading-relaxed',
                                dangerouslySetInnerHTML: renderMarkdown(msg.content)
                            }),

                            // Render Learning Card if present
                            msg.card_type === 'learning' && React.createElement('div', { className: 'mt-3 p-3 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl border border-indigo-200 dark:border-indigo-800/60 text-xs' },
                                React.createElement('div', { className: 'flex justify-between font-bold text-indigo-900 dark:text-indigo-200 mb-1' },
                                    React.createElement('span', null, `📘 Learning: ${msg.card_data.phrase}`),
                                    React.createElement('span', { className: 'text-[10px] bg-indigo-200 dark:bg-indigo-900 px-1.5 py-0.5 rounded' }, msg.card_data.difficulty)
                                ),
                                React.createElement('ul', { className: 'list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300 mt-2' },
                                    msg.card_data.steps?.map((step, sIdx) => React.createElement('li', { key: sIdx }, step))
                                )
                            ),

                            // Render Emergency Card if present
                            msg.card_type === 'emergency' && React.createElement('div', { className: 'mt-3 p-3 bg-red-50 dark:bg-red-950/60 rounded-xl border border-red-200 dark:border-red-800/60 text-xs' },
                                React.createElement('div', { className: 'font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5' },
                                    React.createElement('span', null, '🚨 EMERGENCY ALERT DISPATCHED'),
                                    React.createElement('span', { className: 'text-[10px] bg-red-200 dark:bg-red-900 px-1.5 py-0.5 rounded text-red-900 dark:text-red-100' }, msg.card_data.severity)
                                ),
                                React.createElement('p', { className: 'text-red-600 dark:text-red-400 mt-1 font-semibold' }, msg.card_data.phrase)
                            ),

                            // Replay Avatar Control Button
                            !isUser && React.createElement('div', { className: 'mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between' },
                                React.createElement('button', {
                                    onClick: () => handleReplaySign(msg.content),
                                    className: 'text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 transition'
                                }, '🔄 Play 3D Avatar Sequence'),
                                msg.latency_ms && React.createElement('span', { className: 'text-[10px] text-slate-400 font-mono' }, `${msg.latency_ms}ms`)
                            )
                        )
                    );
                }),

            // Typing Indicator
            processing && React.createElement('div', { className: 'flex items-start gap-2' },
                React.createElement('div', { className: 'px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-xs flex items-center gap-1.5 shadow-sm' },
                    React.createElement('span', { className: 'w-2 h-2 bg-indigo-500 rounded-full animate-bounce' }),
                    React.createElement('span', { className: 'w-2 h-2 bg-indigo-500 rounded-full animate-bounce', style: { animationDelay: '0.15s' } }),
                    React.createElement('span', { className: 'w-2 h-2 bg-indigo-500 rounded-full animate-bounce', style: { animationDelay: '0.3s' } }),
                    React.createElement('span', { className: 'text-xs text-slate-400 font-medium ml-2' }, 'Copilot is generating sign mapping...')
                )
            ),
            React.createElement('div', { ref: chatEndRef })
        ),

        // Slash Commands Popup Menu
        showSlashMenu && React.createElement('div', { className: 'mx-4 mb-2 p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl space-y-1 z-30' },
            React.createElement('div', { className: 'px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400' }, 'Slash Commands'),
            SLASH_COMMANDS.map((item, idx) =>
                React.createElement('button', {
                    key: idx,
                    onClick: () => handleSelectSlashCommand(item.cmd),
                    className: 'w-full text-left px-3 py-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/40 flex justify-between items-center text-xs transition'
                },
                    React.createElement('span', { className: 'font-mono font-bold text-indigo-600 dark:text-indigo-400' }, item.cmd),
                    React.createElement('span', { className: 'text-slate-400 text-[11px]' }, item.desc)
                )
            )
        ),

        // Input Controls Area
        React.createElement('div', { className: 'p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60' },
            React.createElement('div', { className: 'relative flex items-center' },
                React.createElement('textarea', {
                    value: inputText,
                    onChange: handleInputChange,
                    onKeyDown: handleKeyDown,
                    placeholder: 'Ask Copilot, type "/" for commands, or speak...',
                    rows: 1,
                    className: 'w-full pr-12 pl-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-sans text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-inner resize-none'
                }),
                React.createElement('button', {
                    onClick: handleSend,
                    disabled: !inputText.trim() || processing,
                    className: `absolute right-2 p-2 rounded-lg transition-all ${
                        inputText.trim() && !processing
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/30'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`
                }, '➔')
            )
        )
    );
}
