import React, { useState } from 'react';
import { speechService } from '../services/speechService.js';
import { timelineManager } from '../utils/animationTimeline.js';
import Avatar3D from '../components/Avatar3D.js';

const TEMPLATES = {
    Railway: [
        'Where is platform number 5?',
        'I want a ticket to Mumbai.',
        'Is the train delayed?',
        'Where is the waiting room?',
        'When does the next train arrive?',
        'Where can I find a porter?',
        'Is this the train to Delhi?',
        'Where is the restroom?',
        'I lost my ticket.',
        'Where is the ticket counter?'
    ],
    Airport: [
        'Where is the baggage claim?',
        'I need a wheelchair.',
        'Which gate is my flight?',
        'I have lost my luggage.',
        'Where is the check-in counter?',
        'Is the flight on time?',
        'Where is security check?',
        'I need to print my boarding pass.',
        'Where is the nearest exit?',
        'Can I get a window seat?'
    ],
    Bank: [
        'I want to open a new account.',
        'I need to deposit money.',
        'My ATM card is blocked.',
        'Where is the manager cabin?',
        'I want to update my passbook.',
        'What is the interest rate?',
        'I need a loan application.',
        'Where is the cash counter?',
        'I want to withdraw money.',
        'How can I get a credit card?'
    ],
    Police: [
        'I need to file a complaint.',
        'My phone was stolen.',
        'I lost my bag.',
        'I need help immediately.',
        'Someone is following me.',
        'Where is the nearest police station?',
        'I want to report an accident.',
        'Can I get a copy of the FIR?',
        'Please call an ambulance.',
        'I am lost.'
    ],
    GovernmentOffice: [
        'Where is the submission counter?',
        'What documents are required?',
        'I need to renew my ID.',
        'How long will this take?',
        'Where can I get the application form?',
        'Who should I speak to?',
        'Is the manager available?',
        'I need to pay the fee.',
        'Where is the inquiry counter?',
        'My application is pending.'
    ],
    Workplace: [
        'I need leave for two days.',
        'When is the meeting?',
        'Can you repeat that?',
        'Please send me the email.',
        'I have completed the task.',
        'Where is the printer?',
        'I need technical support.',
        'What is the deadline?',
        'Let us schedule a call.',
        'I am not feeling well.'
    ]
};

export default function PublicServiceMode() {
    const [selectedCategory, setSelectedCategory] = useState('Railway');
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [manualCommand, setManualCommand] = useState('');

    const handleSpeakAndSign = (phrase) => {
        if (!phrase.trim()) return;
        speechService.speak(phrase);
        timelineManager.playSequence(phrase);
    };

    const handleManualSubmit = (e) => {
        e.preventDefault();
        handleSpeakAndSign(manualCommand);
        setManualCommand('');
    };

    return React.createElement('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 page-enter flex flex-col' },
        React.createElement('div', { className: `max-w-7xl mx-auto w-full p-6 flex flex-col lg:flex-row gap-8 ${isFullScreen ? 'hidden' : ''}` },
            
            // Left Side: Categories and Templates
            React.createElement('div', { className: 'flex-1 lg:flex-[2] flex flex-col gap-6' },
                React.createElement('div', null,
                    React.createElement('h1', { className: 'text-2xl font-display font-black text-slate-900 dark:text-white mb-2' }, 'Public Service Mode'),
                    React.createElement('p', { className: 'text-sm text-slate-500' }, 'Pre-built communication templates for essential services.')
                ),
                
                // Categories
                React.createElement('div', { className: 'flex gap-2 overflow-x-auto pb-2 scrollbar-hide' },
                    Object.keys(TEMPLATES).map(cat => (
                        React.createElement('button', {
                            key: cat,
                            onClick: () => setSelectedCategory(cat),
                            className: `px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                                selectedCategory === cat 
                                    ? 'bg-indigo-600 text-white shadow-sm' 
                                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`
                        }, cat.replace(/([A-Z])/g, ' $1').trim())
                    ))
                ),

                // Manual Input
                React.createElement('form', { 
                    onSubmit: handleManualSubmit,
                    className: 'flex gap-3 mt-2'
                },
                    React.createElement('input', {
                        type: 'text',
                        value: manualCommand,
                        onChange: (e) => setManualCommand(e.target.value),
                        placeholder: 'Type a custom command here...',
                        className: 'flex-1 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors'
                    }),
                    React.createElement('button', {
                        type: 'submit',
                        className: 'px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm'
                    }, 'Send & Sign')
                ),

                // Phrases Grid
                React.createElement('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-2' },
                    TEMPLATES[selectedCategory].map((phrase, idx) => (
                        React.createElement('button', {
                            key: idx,
                            onClick: () => handleSpeakAndSign(phrase),
                            className: 'card p-4 text-left hover:border-indigo-300 dark:hover:border-indigo-700 transition-all active:scale-[0.98] group'
                        },
                            React.createElement('p', { className: 'font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-sm' }, phrase),
                            React.createElement('span', { className: 'text-[10px] text-slate-400 mt-2 block font-bold uppercase tracking-wider' }, 'Tap to Speak & Sign')
                        )
                    ))
                )
            ),
            
            // Right Side: 3D Avatar output
            React.createElement('div', { className: 'flex-1 lg:flex-[1] min-h-[400px] card overflow-hidden relative' },
                React.createElement(Avatar3D, { 
                    isFullScreen, 
                    toggleFullScreen: () => setIsFullScreen(!isFullScreen) 
                }),
                React.createElement('div', { className: 'absolute bottom-4 left-4 right-4 text-center pointer-events-none' },
                    React.createElement('p', { className: 'bg-black/50 backdrop-blur text-white text-xs px-3 py-1.5 rounded-full inline-block font-medium' },
                        'Avatar will demonstrate selected phrase'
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
