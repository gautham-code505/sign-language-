/**
 * SignalBridge AI — App Root
 * React application entry point with client-side routing.
 */

import React, { useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';

// Components
import Navbar from './components/Navbar.js';
import Footer from './components/Footer.js';
import EmergencyBanner from './components/EmergencyBanner.js';

// Pages
import Landing from './pages/Landing.js';
import Assistant from './pages/Assistant.js';
import Emergency from './pages/Emergency.js';
import Dashboard from './pages/Dashboard.js';
import Settings from './pages/Settings.js';
import GestureStudio from './pages/GestureStudio.js';
import HospitalMode from './pages/HospitalMode.js';
import EducationMode from './pages/EducationMode.js';
import PublicServiceMode from './pages/PublicServiceMode.js';
import Dictionary from './pages/Dictionary.js';

import { logEmergency, getSettings } from './services/api.js';
import { speechService } from './services/speechService.js';
import { setLanguage } from './utils/i18n.js';
import { initAccessibility } from './utils/accessibility.js';

// ── Shared Siren Utilities ──────────────────────────────
let emergencyOscillators = [];
let audioCtx = null;

function playSiren() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        stopSiren();

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(880, audioCtx.currentTime + 0.5);
        osc.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 1.0);

        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        let sweepInterval = setInterval(() => {
            if (audioCtx.state === 'suspended') return;
            osc.frequency.setValueAtTime(440, audioCtx.currentTime);
            osc.frequency.linearRampToValueAtTime(880, audioCtx.currentTime + 0.5);
            osc.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 1.0);
        }, 1000);

        gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);
        osc.start();
        emergencyOscillators.push({ osc, gainNode, interval: sweepInterval });
    } catch (e) {
        console.error("AudioContext failed to play siren:", e);
    }
}

function stopSiren() {
    emergencyOscillators.forEach(({ osc, gainNode, interval }) => {
        try {
            clearInterval(interval);
            osc.stop();
            osc.disconnect();
            gainNode.disconnect();
        } catch (e) {}
    });
    emergencyOscillators = [];
}

// ── App Component ───────────────────────────────────────

function App() {
    const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
    const [emergencyAlert, setEmergencyAlert] = useState(null);
    const [countdown, setCountdown] = useState(15);
    const countdownTimerRef = React.useRef(null);

    const navigate = useCallback((path) => {
        setCurrentPath(path);
        window.history.pushState({}, '', path);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    // Handle browser back/forward and load initial settings
    React.useEffect(() => {
        const handlePopState = () => {
            setCurrentPath(window.location.pathname || '/');
        };
        window.addEventListener('popstate', handlePopState);

        // Load theme from localStorage or system preference
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        }

        initAccessibility();

        // Load settings to apply language
        getSettings().then(data => {
            if (data) {
                if (data.high_contrast === 1) {
                    document.body.classList.add('high-contrast');
                }
                if (data.language) {
                    setLanguage(data.language);
                }
                if (data.speech_language) {
                    speechService.setLanguage(data.speech_language);
                }
            }
        }).catch(() => {});

        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const handleEmergency = useCallback(async (phrase) => {
        const severity = ['Need Doctor', 'Need Ambulance', 'Chest Pain'].includes(phrase)
            ? 'critical' : 'high';

        setEmergencyAlert({ phrase, severity });
        setCountdown(15);
        
        // Play audio alert and text-to-speech
        playSiren();
        speechService.speakEmergency(phrase);

        // Start countdown
        if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(countdownTimerRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        // Log to database
        try {
            await logEmergency(phrase, severity);
        } catch (e) {
            console.error('Failed to log emergency:', e);
        }
    }, []);

    const dismissEmergency = useCallback(() => {
        setEmergencyAlert(null);
        stopSiren();
        speechService.stopSpeaking();
        if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
        }
    }, []);

    // Route to page
    const renderPage = () => {
        switch (currentPath) {
            case '/':
                return React.createElement(Landing, { onNavigate: navigate });
            case '/translator':
                return React.createElement(Assistant, { onEmergency: handleEmergency });
            case '/emergency':
                return React.createElement(Emergency, {});
            case '/dashboard':
                return React.createElement(Dashboard, {});
            case '/studio':
                return React.createElement(GestureStudio, {});
            case '/hospital':
                return React.createElement(HospitalMode, { onEmergency: handleEmergency });
            case '/education':
                return React.createElement(EducationMode, {});
            case '/public':
                return React.createElement(PublicServiceMode, {});
            case '/dictionary':
                return React.createElement(Dictionary, {});
            case '/settings':
                return React.createElement(Settings, {});
            default:
                return React.createElement(Landing, { onNavigate: navigate });
        }
    };

    const showFooter = currentPath !== '/translator';

    return React.createElement('div', { className: 'min-h-screen flex flex-col' },
        // Emergency banner (global top bar)
        React.createElement(EmergencyBanner, {
            phrase: emergencyAlert?.phrase,
            severity: emergencyAlert?.severity,
            onDismiss: dismissEmergency,
        }),

        // Navbar
        React.createElement(Navbar, {
            currentPath,
            onNavigate: navigate,
        }),

        // Main content
        React.createElement('main', { className: 'flex-1' },
            renderPage()
        ),

        // Footer
        showFooter && React.createElement(Footer),

        // Full-screen emergency overlay
        emergencyAlert && React.createElement('div', {
            className: 'fixed inset-0 z-[200] flex flex-col items-center justify-center p-6 text-center text-white bg-slate-950/95'
        },
            React.createElement('div', { className: 'absolute inset-0 border-[6px] border-red-500 animate-pulse pointer-events-none' }),
            React.createElement('div', { className: 'max-w-md bg-slate-900/80 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl space-y-5 animate-scale-up' },
                React.createElement('div', { className: 'w-16 h-16 mx-auto rounded-2xl bg-red-500/20 flex items-center justify-center text-4xl animate-bounce' }, '🚨'),
                React.createElement('h2', { className: 'text-2xl font-display font-black tracking-tight' }, 'CRITICAL EMERGENCY'),
                React.createElement('p', { className: 'text-xl font-bold text-red-400' }, `"${emergencyAlert.phrase}"`),
                React.createElement('p', { className: 'text-slate-400 text-xs leading-relaxed' }, 
                    'Alert logged and announced. Simulating broadcast to emergency services and designated contacts.'
                ),
                React.createElement('div', { className: 'bg-white/[0.06] px-4 py-2.5 rounded-lg text-sm font-semibold border border-white/[0.06]' },
                    countdown > 0 ? `Sending notifications in ${countdown}s` : '✓ Notifications dispatched'
                ),
                React.createElement('button', {
                    onClick: dismissEmergency,
                    className: 'w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99]'
                }, '✕ Cancel / Mute Alarm')
            )
        )
    );
}

// ── Mount ───────────────────────────────────────────────

const rootEl = document.getElementById('root');
if (rootEl) {
    const root = createRoot(rootEl);
    root.render(React.createElement(App));
    console.log('🚀 SignalBridge AI v2.0 loaded');
}
