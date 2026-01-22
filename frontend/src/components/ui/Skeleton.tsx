import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
    width?: string | number;
    height?: string | number;
    lines?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
    className,
    variant = 'text',
    width,
    height,
    lines = 1,
    ...props
}) => {
    const variantStyles = {
        text: 'h-4 rounded-md',
        circular: 'rounded-full',
        rectangular: 'rounded-none',
        rounded: 'rounded-xl',
    };

    const style: React.CSSProperties = {
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
    };

    if (lines > 1) {
        return (
            <div className={cn('space-y-2', className)} {...props}>
                {Array.from({ length: lines }).map((_, i) => (
                    <div
                        key={i}
                        className={cn(
                            'shimmer',
                            variantStyles[variant],
                            i === lines - 1 && 'w-3/4' // Last line shorter
                        )}
                        style={i === lines - 1 ? { ...style, width: '75%' } : style}
                    />
                ))}
            </div>
        );
    }

    return (
        <div
            className={cn('shimmer', variantStyles[variant], className)}
            style={style}
            {...props}
        />
    );
};

// Skeleton for message bubbles
export const MessageSkeleton: React.FC<{ isUser?: boolean }> = ({ isUser = false }) => {
    return (
        <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
            <Skeleton variant="circular" width={40} height={40} />
            <div className={cn('flex-1 max-w-[70%]', isUser && 'flex flex-col items-end')}>
                <Skeleton variant="rounded" height={60} className="mb-2" />
                <Skeleton variant="text" width={80} />
            </div>
        </div>
    );
};

// Skeleton for chat list
export const ChatListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
    return (
        <div className="space-y-4">
            {Array.from({ length: count }).map((_, i) => (
                <MessageSkeleton key={i} isUser={i % 2 === 0} />
            ))}
        </div>
    );
};

// Skeleton for sidebar items
export const SidebarItemSkeleton: React.FC = () => {
    return (
        <div className="flex items-center gap-3 p-3">
            <Skeleton variant="circular" width={32} height={32} />
            <div className="flex-1">
                <Skeleton variant="text" width="80%" className="mb-1" />
                <Skeleton variant="text" width="50%" height={12} />
            </div>
        </div>
    );
};

// Skeleton for analytics card
export const AnalyticsCardSkeleton: React.FC = () => {
    return (
        <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
                <Skeleton variant="text" width={120} />
                <Skeleton variant="circular" width={32} height={32} />
            </div>
            <Skeleton variant="text" width={80} height={32} className="mb-2" />
            <Skeleton variant="text" width={100} height={14} />
        </div>
    );
};

export default Skeleton;
