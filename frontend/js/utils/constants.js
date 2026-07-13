/**
 * SignalBridge AI — Constants
 */

export const APP_NAME = 'SignalBridge AI';
export const API_BASE = '/api';

export const EMERGENCY_PHRASES = [
    { phrase: 'Need Doctor', icon: '🏥', severity: 'critical', description: 'Request immediate medical attention' },
    { phrase: 'Need Ambulance', icon: '🚑', severity: 'critical', description: 'Call emergency medical transport' },
    { phrase: 'Chest Pain', icon: '💔', severity: 'critical', description: 'Report cardiac symptoms' },
    { phrase: 'Emergency', icon: '🆘', severity: 'high', description: 'General emergency alert' },
    { phrase: 'Help', icon: '🤚', severity: 'high', description: 'Request immediate assistance' },
];

export const SUPPORTED_GESTURES = [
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
    'I need help.', 'I need water.', 'I am hungry.', 'Please call a doctor.', 'Please call my family.', 'Thank you for your help.', 'I am feeling sick.', 'Where is the restroom?', 'Please wait.', 'Please come here.', "I don't understand.", 'Can you repeat that?', 'Nice to meet you.', 'I am fine.'
];

export const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'ta', name: 'Tamil' },
    { code: 'hi', name: 'Hindi' },
];

export const NAV_LINKS = [
    { path: '/', label: 'Home' },
    { path: '/translator', label: 'AI Assistant' },
    { path: '/hospital', label: 'Hospital' },
    { path: '/education', label: 'Education' },
    { path: '/public', label: 'Public Services' },
    { path: '/dictionary', label: 'Dictionary' },
    { path: '/studio', label: 'Gesture Studio' },
    { path: '/emergency', label: 'Emergency' },
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/settings', label: 'Settings' }
];

// MediaPipe hand landmark indices
export const HAND_LANDMARKS = {
    WRIST: 0,
    THUMB_CMC: 1, THUMB_MCP: 2, THUMB_IP: 3, THUMB_TIP: 4,
    INDEX_MCP: 5, INDEX_PIP: 6, INDEX_DIP: 7, INDEX_TIP: 8,
    MIDDLE_MCP: 9, MIDDLE_PIP: 10, MIDDLE_DIP: 11, MIDDLE_TIP: 12,
    RING_MCP: 13, RING_PIP: 14, RING_DIP: 15, RING_TIP: 16,
    PINKY_MCP: 17, PINKY_PIP: 18, PINKY_DIP: 19, PINKY_TIP: 20,
};

// Hand connections for drawing
export const HAND_CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [0,9],[9,10],[10,11],[11,12],
    [0,13],[13,14],[14,15],[15,16],
    [0,17],[17,18],[18,19],[19,20],
    [5,9],[9,13],[13,17]
];
