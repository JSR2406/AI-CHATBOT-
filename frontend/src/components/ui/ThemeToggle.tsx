import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ThemeToggleProps {
    className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
    const [isDark, setIsDark] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('theme');
        if (stored) {
            setIsDark(stored === 'dark');
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    return (
        <motion.button
            className={cn(
                'relative p-2.5 rounded-xl',
                'bg-dark-700/50 border border-dark-600',
                'hover:bg-dark-600 hover:border-dark-500',
                'transition-colors',
                className
            )}
            onClick={() => setIsDark(!isDark)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={isDark ? 'dark' : 'light'}
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                >
                    {isDark ? (
                        <Moon className="w-5 h-5 text-slate-300" />
                    ) : (
                        <Sun className="w-5 h-5 text-amber-400" />
                    )}
                </motion.div>
            </AnimatePresence>
        </motion.button>
    );
};

// Full theme toggle with label
export const ThemeToggleWithLabel: React.FC<ThemeToggleProps> = ({ className }) => {
    const [isDark, setIsDark] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('theme');
        if (stored) {
            setIsDark(stored === 'dark');
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    return (
        <button
            className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl',
                'text-slate-400 hover:text-white hover:bg-white/5',
                'transition-colors',
                className
            )}
            onClick={() => setIsDark(!isDark)}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={isDark ? 'dark' : 'light'}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    {isDark ? (
                        <Moon className="w-5 h-5" />
                    ) : (
                        <Sun className="w-5 h-5 text-amber-400" />
                    )}
                </motion.div>
            </AnimatePresence>
            <span className="font-medium">
                {isDark ? 'Dark' : 'Light'} Mode
            </span>
        </button>
    );
};

export default ThemeToggle;
