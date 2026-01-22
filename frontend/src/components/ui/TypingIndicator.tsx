import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface TypingIndicatorProps {
    className?: string;
    text?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
    className,
    text = 'AI is thinking...',
}) => {
    return (
        <motion.div
            className={cn(
                'inline-flex items-center gap-3 px-4 py-3',
                'bg-dark-800/80 rounded-2xl rounded-bl-md',
                'border border-dark-700/50',
                className
            )}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
            {/* Bouncing dots */}
            <div className="flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                    <motion.span
                        key={i}
                        className="w-2 h-2 bg-primary-400 rounded-full"
                        animate={{
                            y: [0, -8, 0],
                        }}
                        transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.15,
                        }}
                    />
                ))}
            </div>

            {/* Text with shimmer */}
            <span className="text-sm text-slate-400 relative overflow-hidden">
                {text}
                <motion.span
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    animate={{
                        x: ['-100%', '100%'],
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            </span>
        </motion.div>
    );
};

// Minimal dots-only version
export const TypingDots: React.FC<{ className?: string }> = ({ className }) => {
    return (
        <div className={cn('flex items-center gap-1', className)}>
            {[0, 1, 2].map((i) => (
                <motion.span
                    key={i}
                    className="w-1.5 h-1.5 bg-slate-400 rounded-full"
                    animate={{
                        y: [0, -4, 0],
                        opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 0.15,
                    }}
                />
            ))}
        </div>
    );
};

export default TypingIndicator;
