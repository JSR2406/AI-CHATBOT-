import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { buttonVariants } from '../../lib/animations';

interface ButtonProps extends HTMLMotionProps<'button'> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg' | 'icon';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    children?: React.ReactNode;
}

const variantStyles = {
    primary: 'bg-gradient-to-r from-primary-500 via-primary-600 to-purple-600 text-white shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30',
    secondary: 'bg-dark-700 text-slate-100 border border-dark-600 hover:bg-dark-600 hover:border-dark-500',
    ghost: 'bg-transparent text-slate-300 hover:bg-white/5 hover:text-white',
    danger: 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30',
};

const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3 text-base rounded-xl gap-2.5',
    icon: 'p-2.5 rounded-xl',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = 'primary',
            size = 'md',
            isLoading = false,
            leftIcon,
            rightIcon,
            children,
            disabled,
            ...props
        },
        ref
    ) => {
        return (
            <motion.button
                ref={ref}
                className={cn(
                    'relative inline-flex items-center justify-center font-medium',
                    'transition-all duration-200 ease-out',
                    'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-dark-900',
                    'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
                    'overflow-hidden',
                    variantStyles[variant],
                    sizeStyles[size],
                    className
                )}
                variants={buttonVariants}
                initial="initial"
                whileHover={!disabled ? "hover" : undefined}
                whileTap={!disabled ? "tap" : undefined}
                disabled={disabled || isLoading}
                {...props}
            >
                {/* Ripple effect container */}
                <span className="absolute inset-0 overflow-hidden rounded-xl">
                    <span className="ripple-effect" />
                </span>

                {/* Content */}
                <span className="relative flex items-center gap-2">
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : leftIcon ? (
                        <span className="flex-shrink-0">{leftIcon}</span>
                    ) : null}
                    {children}
                    {rightIcon && !isLoading && (
                        <span className="flex-shrink-0">{rightIcon}</span>
                    )}
                </span>
            </motion.button>
        );
    }
);

Button.displayName = 'Button';

export default Button;
