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
import Translator from './pages/Translator.js';
import Emergency from './pages/Emergency.js';
import Dashboard from './pages/Dashboard.js';
import Settings from './pages/Settings.js';

import { logEmergency } from './services/api.js';
import { speechService } from './services/speechService.js';

function App() {
    const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
    const [emergencyAlert, setEmergencyAlert] = useState(null);

    const navigate = useCallback((path) => {
        setCurrentPath(path);
        window.history.pushState({}, '', path);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    // Handle browser back/forward
    React.useEffect(() => {
        const handlePopState = () => {
            setCurrentPath(window.location.pathname || '/');
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const handleEmergency = useCallback(async (phrase) => {
        const severity = ['Need Doctor', 'Need Ambulance', 'Chest Pain'].includes(phrase)
            ? 'critical' : 'high';

        setEmergencyAlert({ phrase, severity });

        // Speak emergency phrase
        speechService.speakEmergency(phrase);

        // Log to backend
        try {
            await logEmergency(phrase, severity);
        } catch (e) {
            console.error('Failed to log emergency:', e);
        }

        // Auto-dismiss after 15 seconds
        setTimeout(() => setEmergencyAlert(null), 15000);
    }, []);

    const dismissEmergency = useCallback(() => {
        setEmergencyAlert(null);
        speechService.stopSpeaking();
    }, []);

    // Route to page
    const renderPage = () => {
        switch (currentPath) {
            case '/':
                return React.createElement(Landing, { onNavigate: navigate });
            case '/translator':
                return React.createElement(Translator, { onEmergency: handleEmergency });
            case '/emergency':
                return React.createElement(Emergency, {});
            case '/dashboard':
                return React.createElement(Dashboard, {});
            case '/settings':
                return React.createElement(Settings, {});
            default:
                return React.createElement(Landing, { onNavigate: navigate });
        }
    };

    const showFooter = currentPath !== '/translator';

    return React.createElement('div', { className: 'min-h-screen flex flex-col' },
        // Emergency banner (global)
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
        showFooter && React.createElement(Footer)
    );
}

// ── Mount ───────────────────────────────────────────────

const rootEl = document.getElementById('root');
if (rootEl) {
    const root = createRoot(rootEl);
    root.render(React.createElement(App));
    console.log('🚀 SignalBridge AI loaded successfully');
}
