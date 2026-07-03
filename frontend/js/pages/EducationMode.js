import React, { useState } from 'react';
import Avatar3D from '../components/Avatar3D.js';
import SpeechToText from '../components/SpeechToText.js';
import WebcamFeed from '../components/WebcamFeed.js';
import { timelineManager } from '../utils/animationTimeline.js';
import { speechService } from '../services/speechService.js';
import { t } from '../utils/i18n.js';

export default function EducationMode() {
    const [lectureNotes, setLectureNotes] = useState([]);
    const [vocabulary, setVocabulary] = useState([]);
    const [isFullScreen, setIsFullScreen] = useState(false);

    const handleTeacherSpeech = (text) => {
        if (!text.trim()) return;
        
        // Add to lecture notes
        setLectureNotes(prev => [...prev, text]);
        
        // Map to avatar
        timelineManager.playSequence(text);
        
        // Extract long words for vocabulary builder
        const words = text.split(' ');
        const longWords = words.filter(w => w.length > 6 && !vocabulary.includes(w.toLowerCase()));
        if (longWords.length > 0) {
            setVocabulary(prev => [...new Set([...prev, ...longWords.map(w => w.toLowerCase())])]);
        }
    };

    const handleStudentSign = (result) => {
        if (result && result.gesture && result.confidence > 0.6) {
            speechService.speak(result.gesture);
        }
    };

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter flex flex-col' },
        React.createElement('div', { className: `flex-1 w-full max-w-7xl mx-auto p-4 flex flex-col lg:flex-row gap-6 ${isFullScreen ? 'hidden' : ''}` },
            
            // Left Side: Student Input & Teacher Output
            React.createElement('div', { className: 'flex-1 lg:flex-[2] flex flex-col gap-4' },
                React.createElement('div', { className: 'card p-4 text-center' },
                    React.createElement('h2', { className: 'text-lg font-bold font-display tracking-tight' }, '📚 Education Mode'),
                    React.createElement('p', { className: 'text-xs text-slate-500' }, 'Interactive classroom accessibility tool')
                ),
                
                // 3D Avatar (Teacher's speech translated to ISL)
                React.createElement('div', { className: 'flex-1 min-h-[300px] relative rounded-xl overflow-hidden shadow-sm' },
                    React.createElement(Avatar3D, { 
                        isFullScreen, 
                        toggleFullScreen: () => setIsFullScreen(!isFullScreen) 
                    }),
                    React.createElement('div', { className: 'absolute top-3 left-3 bg-black/50 backdrop-blur text-white text-[10px] px-2 py-1 rounded font-bold tracking-wider' },
                        'TEACHER TO SIGN'
                    )
                ),

                // Teacher Mic Input
                React.createElement('div', { className: 'card p-4' },
                    React.createElement('h3', { className: 'text-xs font-bold text-slate-500 uppercase tracking-widest mb-2' }, 'Teacher Mic'),
                    React.createElement(SpeechToText, { onTranscription: handleTeacherSpeech })
                ),

                // Student Camera Input (Sign to Speech)
                React.createElement('div', { className: 'card overflow-hidden relative' },
                    React.createElement('div', { className: 'absolute top-3 left-3 z-10 bg-black/50 backdrop-blur text-white text-[10px] px-2 py-1 rounded font-bold tracking-wider' },
                        'STUDENT TO SPEECH'
                    ),
                    React.createElement(WebcamFeed, { onGestureDetected: handleStudentSign, isActive: true })
                )
            ),
            
            // Right Side: Notes & Vocab
            React.createElement('div', { className: 'flex-1 lg:flex-[1] flex flex-col gap-4' },
                // Lecture Notes
                React.createElement('div', { className: 'card flex-1 p-4 flex flex-col' },
                    React.createElement('h3', { className: 'text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex justify-between' }, 
                        React.createElement('span', null, '📝 Lecture Notes'),
                        React.createElement('button', { 
                            onClick: () => setLectureNotes([]),
                            className: 'text-indigo-500 hover:underline'
                        }, 'Clear')
                    ),
                    React.createElement('div', { className: 'flex-1 overflow-y-auto space-y-2' },
                        lectureNotes.length === 0 
                            ? React.createElement('p', { className: 'text-sm text-slate-400 italic text-center mt-10' }, 'Waiting for teacher to speak...')
                            : lectureNotes.map((note, idx) => (
                                React.createElement('div', { key: idx, className: 'p-2 bg-slate-100 dark:bg-slate-900 rounded-lg text-sm text-slate-700 dark:text-slate-300' }, note)
                            ))
                    )
                ),
                
                // Vocabulary Builder
                React.createElement('div', { className: 'card p-4 max-h-[30vh] flex flex-col' },
                    React.createElement('h3', { className: 'text-xs font-bold text-slate-500 uppercase tracking-widest mb-3' }, '🧠 Vocab Builder'),
                    React.createElement('div', { className: 'flex flex-wrap gap-2 overflow-y-auto' },
                        vocabulary.length === 0 
                            ? React.createElement('p', { className: 'text-xs text-slate-400 italic' }, 'New words will appear here.')
                            : vocabulary.map((word, idx) => (
                                React.createElement('span', { key: idx, className: 'px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded text-xs font-bold' },
                                    word
                                )
                            ))
                    )
                )
            )
        ),
        
        isFullScreen && React.createElement('div', { className: 'fixed inset-0 z-[100]' },
            React.createElement(Avatar3D, { 
                isFullScreen, 
                toggleFullScreen: () => setIsFullScreen(false) 
            })
        )
    );
}
