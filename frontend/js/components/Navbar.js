/**
 * SignalBridge AI — Navbar Component
 */

import React, { useState, useEffect } from 'react';
import { NAV_LINKS } from '../utils/constants.js';

export default function Navbar({ currentPath, onNavigate }) {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isActive = (path) => {
        if (path === '/') return currentPath === '/';
        return currentPath.startsWith(path);
    };

    return React.createElement('nav', {
        className: `navbar ${scrolled || currentPath !== '/' ? 'scrolled' : ''} px-4 py-3`,
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto flex items-center justify-between' },
            // Logo
            React.createElement('a', {
                href: '#',
                onClick: (e) => { e.preventDefault(); onNavigate('/'); },
                className: 'flex items-center gap-2 group'
            },
                React.createElement('div', {
                    className: 'w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow'
                }, 'SB'),
                React.createElement('span', {
                    className: `font-bold text-lg ${scrolled || currentPath !== '/' ? 'text-slate-900' : 'text-white'} transition-colors`
                }, 'SignalBridge'),
                React.createElement('span', {
                    className: 'text-xs font-medium px-1.5 py-0.5 rounded-md bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-blue-600 border border-blue-200/50'
                }, 'AI')
            ),

            // Desktop nav links
            React.createElement('div', { className: 'hidden md:flex items-center gap-1' },
                NAV_LINKS.map(link =>
                    React.createElement('a', {
                        key: link.path,
                        href: '#',
                        onClick: (e) => { e.preventDefault(); onNavigate(link.path); },
                        className: `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                            isActive(link.path)
                                ? 'bg-blue-50 text-blue-600'
                                : `${scrolled || currentPath !== '/' ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100' : 'text-white/80 hover:text-white hover:bg-white/10'}`
                        }`,
                    }, 
                    link.label === 'Emergency' 
                        ? React.createElement('span', { className: 'flex items-center gap-1' }, '🚨 ', link.label)
                        : link.label
                    )
                )
            ),

            // Mobile menu button
            React.createElement('button', {
                className: `md:hidden p-2 rounded-lg ${scrolled || currentPath !== '/' ? 'text-slate-700' : 'text-white'}`,
                onClick: () => setMenuOpen(!menuOpen),
                'aria-label': 'Toggle menu',
                id: 'mobile-menu-toggle'
            },
                React.createElement('svg', { width: 24, height: 24, fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
                    menuOpen
                        ? React.createElement('path', { d: 'M6 18L18 6M6 6l12 12' })
                        : React.createElement('path', { d: 'M4 6h16M4 12h16M4 18h16' })
                )
            )
        ),

        // Mobile menu
        menuOpen && React.createElement('div', {
            className: 'md:hidden mt-2 mx-4 p-3 rounded-2xl glass shadow-lg border border-white/20 fade-in-up'
        },
            NAV_LINKS.map(link =>
                React.createElement('a', {
                    key: link.path,
                    href: '#',
                    onClick: (e) => { e.preventDefault(); onNavigate(link.path); setMenuOpen(false); },
                    className: `block px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive(link.path)
                            ? 'bg-blue-50 text-blue-600'
                            : 'text-slate-700 hover:bg-slate-50'
                    }`,
                }, link.label)
            )
        )
    );
}
