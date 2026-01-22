import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    description?: string;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeStyles = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-5' },
    lg: { track: 'w-14 h-7', thumb: 'w-6 h-6', translate: 'translate-x-7' },
};

export const Switch: React.FC<SwitchProps> = ({
    checked,
    onChange,
    label,
    description,
    disabled = false,
    size = 'md',
    className,
}) => {
    const styles = sizeStyles[size];

    return (
        <label
            className={cn(
                'flex items-center gap-3 cursor-pointer',
                disabled && 'opacity-50 cursor-not-allowed',
                className
            )}
        >
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                onClick={() => !disabled && onChange(!checked)}
                className={cn(
                    'relative inline-flex shrink-0 rounded-full',
                    'transition-colors duration-200 ease-in-out',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
                    styles.track,
                    checked ? 'bg-gradient-to-r from-primary-500 to-purple-500' : 'bg-dark-600'
                )}
            >
                <motion.span
                    className={cn(
                        'pointer-events-none inline-block rounded-full bg-white shadow-lg',
                        'ring-0 transition-shadow',
                        styles.thumb
                    )}
                    initial={false}
                    animate={{
                        x: checked ? (size === 'sm' ? 16 : size === 'md' ? 20 : 28) : 2,
                    }}
                    transition={{
                        type: 'spring',
                        stiffness: 500,
                        damping: 30,
                    }}
                    style={{ marginTop: size === 'sm' ? 2 : size === 'md' ? 2 : 2 }}
                />
            </button>
            {(label || description) && (
                <div className="flex flex-col">
                    {label && (
                        <span className="text-sm font-medium text-white">{label}</span>
                    )}
                    {description && (
                        <span className="text-xs text-slate-400">{description}</span>
                    )}
                </div>
            )}
        </label>
    );
};

export default Switch;
