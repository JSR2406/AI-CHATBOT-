import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    size?: 'sm' | 'md' | 'lg';
    pulse?: boolean;
    icon?: React.ReactNode;
}

const variantStyles = {
    default: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    primary: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
    success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    warning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    error: 'bg-red-500/20 text-red-300 border-red-500/30',
    info: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
} as const;

type BadgeVariant = keyof typeof variantStyles;

const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
};

export const Badge: React.FC<BadgeProps> = ({
    className,
    variant = 'default',
    size = 'md',
    pulse = false,
    icon,
    children,
    ...props
}) => {
    return (
        <motion.span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full font-medium border',
                'transition-colors duration-200',
                variantStyles[variant],
                sizeStyles[size],
                className
            )}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            {...props as any}
        >
            {pulse && (
                <span className="relative flex h-2 w-2">
                    <span
                        className={cn(
                            'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
                            variant === 'success' && 'bg-emerald-400',
                            variant === 'warning' && 'bg-amber-400',
                            variant === 'error' && 'bg-red-400',
                            variant === 'primary' && 'bg-primary-400',
                            variant === 'info' && 'bg-cyan-400',
                            variant === 'default' && 'bg-slate-400'
                        )}
                    />
                    <span
                        className={cn(
                            'relative inline-flex rounded-full h-2 w-2',
                            variant === 'success' && 'bg-emerald-400',
                            variant === 'warning' && 'bg-amber-400',
                            variant === 'error' && 'bg-red-400',
                            variant === 'primary' && 'bg-primary-400',
                            variant === 'info' && 'bg-cyan-400',
                            variant === 'default' && 'bg-slate-400'
                        )}
                    />
                </span>
            )}
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
        </motion.span>
    );
};

// Animated sentiment badge with color transitions
interface SentimentBadgeProps {
    sentiment: 'positive' | 'negative' | 'neutral' | string | null;
    showEmoji?: boolean;
}

export const SentimentBadge: React.FC<SentimentBadgeProps> = ({ sentiment, showEmoji = true }) => {
    const getVariant = () => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return 'success';
            case 'negative': return 'error';
            default: return 'default';
        }
    };

    const getEmoji = () => {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return '😊';
            case 'negative': return '😔';
            default: return '😐';
        }
    };

    if (!sentiment) return null;

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={sentiment}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
                <Badge variant={getVariant()} size="sm">
                    {showEmoji && <span>{getEmoji()}</span>}
                    {sentiment}
                </Badge>
            </motion.div>
        </AnimatePresence>
    );
};

export default Badge;
