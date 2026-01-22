import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string;
    alt?: string;
    fallback?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    online?: boolean;
    thinking?: boolean;
    gradient?: boolean;
}

const sizeStyles = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
};

const indicatorSizes = {
    xs: 'w-1.5 h-1.5 border',
    sm: 'w-2 h-2 border',
    md: 'w-2.5 h-2.5 border-2',
    lg: 'w-3 h-3 border-2',
    xl: 'w-4 h-4 border-2',
};

export const Avatar: React.FC<AvatarProps> = ({
    className,
    src,
    alt = 'Avatar',
    fallback,
    size = 'md',
    online,
    thinking = false,
    gradient = false,
    ...props
}) => {
    const [imageError, setImageError] = React.useState(false);

    const getFallbackText = () => {
        if (fallback) return fallback.slice(0, 2).toUpperCase();
        if (alt) return alt.slice(0, 2).toUpperCase();
        return 'AI';
    };

    return (
        <div className={cn('relative inline-flex', className)} {...props}>
            {/* Gradient border wrapper */}
            {gradient && (
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary-500 via-purple-500 to-cyan-500 p-[2px]">
                    <div className="w-full h-full rounded-full bg-dark-900" />
                </div>
            )}

            {/* Thinking pulse effect */}
            {thinking && (
                <>
                    <motion.div
                        className="absolute inset-0 rounded-full bg-primary-500/30"
                        animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.5, 0, 0.5],
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                    />
                    <motion.div
                        className="absolute inset-0 rounded-full bg-primary-500/20"
                        animate={{
                            scale: [1, 1.5, 1],
                            opacity: [0.3, 0, 0.3],
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: 0.3,
                        }}
                    />
                </>
            )}

            {/* Avatar content */}
            <div
                className={cn(
                    'relative flex items-center justify-center rounded-full overflow-hidden',
                    'bg-gradient-to-br from-primary-500/20 to-purple-500/20',
                    'border border-dark-600',
                    gradient && 'border-0 m-[2px]',
                    sizeStyles[size]
                )}
            >
                {src && !imageError ? (
                    <img
                        src={src}
                        alt={alt}
                        className="w-full h-full object-cover"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <span className="font-semibold text-primary-300">
                        {getFallbackText()}
                    </span>
                )}
            </div>

            {/* Online indicator */}
            {online !== undefined && (
                <span
                    className={cn(
                        'absolute bottom-0 right-0 rounded-full',
                        'border-dark-900',
                        indicatorSizes[size],
                        online ? 'bg-emerald-400' : 'bg-slate-500'
                    )}
                >
                    {online && (
                        <motion.span
                            className="absolute inset-0 rounded-full bg-emerald-400"
                            animate={{
                                scale: [1, 1.5, 1],
                                opacity: [1, 0, 1],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                            }}
                        />
                    )}
                </span>
            )}
        </div>
    );
};

// AI Assistant Avatar with special effects
export const AIAvatar: React.FC<Omit<AvatarProps, 'src' | 'fallback'>> = (props) => {
    return (
        <Avatar
            {...props}
            fallback="AI"
            gradient
            className={cn('', props.className)}
        />
    );
};

// User Avatar
export const UserAvatar: React.FC<AvatarProps> = (props) => {
    return (
        <Avatar
            {...props}
            fallback={props.fallback || 'U'}
        />
    );
};

export default Avatar;
