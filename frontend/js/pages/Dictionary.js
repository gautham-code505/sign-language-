import React, { useState } from 'react';

const DICTIONARY_CATEGORIES = [
    {
        name: "Greetings",
        items: ["Hello", "Hi", "Good Morning", "Good Afternoon", "Good Evening", "Goodbye"]
    },
    {
        name: "Yes / No / OK",
        items: ["Yes", "No", "Maybe", "Okay", "I Understand"]
    },
    {
        name: "Polite Expressions",
        items: ["Thank You", "Please", "Sorry", "Excuse Me", "You're Welcome"]
    },
    {
        name: "Help & Emergency",
        items: ["Help", "Emergency", "Call Doctor", "Call Police", "Call Family", "Danger"]
    },
    {
        name: "Food & Drink",
        items: ["Water", "Food", "Hungry", "Thirsty", "Tea", "Coffee"]
    },
    {
        name: "Family",
        items: ["Mother", "Father", "Brother", "Sister", "Family", "Friend"]
    },
    {
        name: "Daily Activities",
        items: ["Eat", "Drink", "Sleep", "Walk", "Sit", "Stand", "Study", "Work"]
    },
    {
        name: "Emotions",
        items: ["Happy", "Sad", "Angry", "Excited", "Scared", "Tired", "Confused"]
    },
    {
        name: "Useful Sentences",
        items: [
            "I need help.", "I need water.", "I am hungry.", "Please call a doctor.", 
            "Please call my family.", "Thank you for your help.", "I am feeling sick.", 
            "Where is the restroom?", "Please wait.", "Please come here.", 
            "I don't understand.", "Can you repeat that?", "Nice to meet you.", "I am fine."
        ]
    }
];

export default function Dictionary() {
    const [searchTerm, setSearchTerm] = useState('');

    return React.createElement('div', { className: 'p-8 max-w-7xl mx-auto animate-fade-in space-y-8' },
        // Header section
        React.createElement('div', { className: 'text-center space-y-4' },
            React.createElement('h1', { className: 'text-4xl font-display font-black tracking-tight' }, 'Sign Language Dictionary'),
            React.createElement('p', { className: 'text-lg text-slate-500 max-w-2xl mx-auto' }, 
                'Explore the vocabulary supported by SignalBridge AI. Browse through categories or search for specific signs.'
            ),
            React.createElement('div', { className: 'max-w-md mx-auto pt-4' },
                React.createElement('input', {
                    type: 'text',
                    placeholder: 'Search for a sign...',
                    value: searchTerm,
                    onChange: (e) => setSearchTerm(e.target.value),
                    className: 'input-field w-full text-center'
                })
            )
        ),
        
        // Categories grid
        React.createElement('div', { className: 'space-y-12 mt-12' },
            DICTIONARY_CATEGORIES.map(category => {
                const filteredItems = category.items.filter(item => 
                    item.toLowerCase().includes(searchTerm.toLowerCase())
                );

                if (filteredItems.length === 0) return null;

                return React.createElement('div', { key: category.name, className: 'space-y-6' },
                    React.createElement('h2', { className: 'text-2xl font-bold border-b border-slate-200 dark:border-slate-800 pb-2' }, 
                        category.name
                    ),
                    React.createElement('div', { className: 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4' },
                        filteredItems.map(item => 
                            React.createElement('div', { key: item, className: 'card p-4 hover:scale-[1.02] transition-transform cursor-pointer group flex flex-col items-center space-y-3' },
                                // Initial letter placeholder since we don't have individual image assets
                                React.createElement('div', { className: 'w-full aspect-square bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center overflow-hidden border border-indigo-100 dark:border-indigo-800/50 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 transition-colors' },
                                    React.createElement('span', { className: 'text-5xl font-black text-indigo-300 dark:text-indigo-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors' }, 
                                        item.charAt(0).toUpperCase()
                                    )
                                ),
                                React.createElement('span', { className: 'font-semibold text-sm text-center line-clamp-2' }, item)
                            )
                        )
                    )
                );
            })
        )
    );
}
