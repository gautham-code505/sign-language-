/**
 * SignalBridge AI — Navbar Component
 * Premium navigation with glassmorphism, proper dark mode toggle, and mobile drawer.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { NAV_LINKS } from '../utils/constants.js';
import { t } from '../utils/i18n.js';

export default function Navbar({ currentPath, onNavigate }) {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        setIsDark(document.documentElement.classList.contains('dark'));
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isActive = (path) => {
        if (path === '/') return currentPath === '/';
        return currentPath.startsWith(path);
    };

    const toggleTheme = useCallback(() => {
        const newIsDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
        setIsDark(newIsDark);
    }, []);

    const isHeroPage = currentPath === '/' && !scrolled;

    return React.createElement('nav', {
        className: `navbar ${scrolled || currentPath !== '/' ? 'scrolled' : ''} px-4 py-3`,
        role: 'navigation',
        'aria-label': 'Main navigation',
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto flex items-center justify-between' },
            // Logo
            React.createElement('a', {
                href: '#',
                onClick: (e) => { e.preventDefault(); onNavigate('/'); },
                className: 'flex items-center gap-2.5 group',
                'aria-label': 'SignalBridge AI — Home'
            },
                React.createElement('div', {
                    className: 'w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow'
                }, 'SB'),
                React.createElement('span', {
                    className: `font-display font-bold text-base tracking-tight ${isHeroPage ? 'text-white' : 'text-slate-900 dark:text-white'} transition-colors`
                }, 'SignalBridge'),
                React.createElement('span', {
                    className: 'text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-200/30 dark:border-indigo-500/20'
                }, 'AI')
            ),

            // Desktop nav links & Dark Mode
            React.createElement('div', { className: 'hidden md:flex items-center gap-1' },
                NAV_LINKS.map(link =>
                    React.createElement('a', {
                        key: link.path,
                        href: '#',
                        onClick: (e) => { e.preventDefault(); onNavigate(link.path); },
                        className: `px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                            isActive(link.path)
                                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400'
                                : `${isHeroPage ? 'text-white/70 hover:text-white hover:bg-white/8' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/5'}`
                        }`,
                    },
                    link.label === 'Emergency'
                        ? React.createElement('span', { className: 'flex items-center gap-1' }, '🚨 ', t(link.label))
                        : t(link.label)
                    )
                ),
                // Divider
                React.createElement('div', {
                    className: `w-px h-5 mx-2 ${isHeroPage ? 'bg-white/15' : 'bg-slate-200 dark:bg-white/10'}`
                }),
                // Dark mode toggle
                React.createElement('button', {
                    onClick: toggleTheme,
                    className: `p-2 rounded-lg transition-all duration-200 ${
                        isHeroPage
                            ? 'text-white/70 hover:text-white hover:bg-white/8'
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/5'
                    }`,
                    'aria-label': isDark ? 'Switch to light mode' : 'Switch to dark mode',
                    id: 'dark-mode-toggle'
                },
                    React.createElement('svg', {
                        width: 18, height: 18, viewBox: '0 0 24 24',
                        fill: 'none', stroke: 'currentColor', strokeWidth: 2,
                        strokeLinecap: 'round', strokeLinejoin: 'round'
                    },
                        isDark
                            ? React.createElement('g', null,
                                React.createElement('circle', { cx: 12, cy: 12, r: 5 }),
                                React.createElement('path', { d: 'M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42' })
                            )
                            : React.createElement('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })
                    )
                )
            ),

            // Mobile menu button
            React.createElement('div', { className: 'flex items-center gap-1.5 md:hidden' },
                React.createElement('button', {
                    onClick: toggleTheme,
                    className: `p-2 rounded-lg ${isHeroPage ? 'text-white/70' : 'text-slate-600 dark:text-slate-400'}`,
                    'aria-label': isDark ? 'Switch to light mode' : 'Switch to dark mode',
                },
                    React.createElement('svg', {
                        width: 18, height: 18, viewBox: '0 0 24 24',
                        fill: 'none', stroke: 'currentColor', strokeWidth: 2
                    },
                        isDark
                            ? React.createElement('circle', { cx: 12, cy: 12, r: 5 })
                            : React.createElement('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })
                    )
                ),
                React.createElement('button', {
                    className: `p-2 rounded-lg ${isHeroPage ? 'text-white/70' : 'text-slate-600 dark:text-slate-400'}`,
                    onClick: () => setMenuOpen(!menuOpen),
                    'aria-label': menuOpen ? 'Close menu' : 'Open menu',
                    'aria-expanded': menuOpen,
                    id: 'mobile-menu-toggle'
                },
                    React.createElement('svg', { width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' },
                        menuOpen
                            ? React.createElement('path', { d: 'M6 18L18 6M6 6l12 12' })
                            : React.createElement('path', { d: 'M4 6h16M4 12h16M4 18h16' })
                    )
                )
            )
        ),

        // Mobile menu drawer
        menuOpen && React.createElement('div', {
            className: 'md:hidden mt-2 mx-3 p-2 rounded-2xl glass shadow-xl border border-white/20 fade-in-up'
        },
            NAV_LINKS.map(link =>
                React.createElement('a', {
                    key: link.path,
                    href: '#',
                    onClick: (e) => { e.preventDefault(); onNavigate(link.path); setMenuOpen(false); },
                    className: `block px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive(link.path)
                            ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`,
                }, t(link.label))
            )
        )
    );
}
