import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface ReactionBarProps {
    onReact: (emoji: string) => void;
    reactions?: { [emoji: string]: number };
    userReaction?: string | null;
    className?: string;
}

const emojis = ['👍', '👎', '❤️', '😂', '🤔', '🎉'];

export const ReactionBar: React.FC<ReactionBarProps> = ({
    onReact,
    reactions = {},
    userReaction,
    className,
}) => {
    return (
        <motion.div
            className={cn(
                'flex items-center gap-1 p-1 rounded-full',
                'bg-dark-800/90 backdrop-blur-sm border border-dark-700',
                'shadow-lg',
                className
            )}
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
            {emojis.map((emoji) => {
                const count = reactions[emoji] || 0;
                const isSelected = userReaction === emoji;

                return (
                    <motion.button
                        key={emoji}
                        onClick={() => onReact(emoji)}
                        className={cn(
                            'relative flex items-center gap-1 px-2 py-1 rounded-full',
                            'transition-colors',
                            isSelected
                                ? 'bg-primary-500/20'
                                : 'hover:bg-white/5'
                        )}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <motion.span
                            className="text-lg"
                            animate={isSelected ? {
                                scale: [1, 1.3, 1],
                                rotate: [0, 10, -10, 0],
                            } : {}}
                            transition={{ duration: 0.3 }}
                        >
                            {emoji}
                        </motion.span>
                        {count > 0 && (
                            <motion.span
                                className="text-xs text-slate-400"
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                {count}
                            </motion.span>
                        )}
                    </motion.button>
                );
            })}
        </motion.div>
    );
};

// Compact version for inline use
interface ReactionButtonProps {
    emoji: string;
    count?: number;
    isSelected?: boolean;
    onClick: () => void;
}

export const ReactionButton: React.FC<ReactionButtonProps> = ({
    emoji,
    count = 0,
    isSelected = false,
    onClick,
}) => {
    return (
        <motion.button
            onClick={onClick}
            className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-sm',
                'border transition-colors',
                isSelected
                    ? 'bg-primary-500/20 border-primary-500/50'
                    : 'bg-dark-700/50 border-dark-600 hover:border-dark-500'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <span>{emoji}</span>
            {count > 0 && <span className="text-slate-400">{count}</span>}
        </motion.button>
    );
};

export default ReactionBar;
