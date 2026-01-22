import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

interface TooltipProps {
    content: React.ReactNode;
    children: React.ReactNode;
    side?: 'top' | 'bottom' | 'left' | 'right';
    sideOffset?: number;
    delay?: number;
    className?: string;
}

const sideStyles = {
    top: {
        position: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
        arrow: 'top-full left-1/2 -translate-x-1/2 border-t-dark-700 border-x-transparent border-b-transparent',
    },
    bottom: {
        position: 'top-full left-1/2 -translate-x-1/2 mt-2',
        arrow: 'bottom-full left-1/2 -translate-x-1/2 border-b-dark-700 border-x-transparent border-t-transparent',
    },
    left: {
        position: 'right-full top-1/2 -translate-y-1/2 mr-2',
        arrow: 'left-full top-1/2 -translate-y-1/2 border-l-dark-700 border-y-transparent border-r-transparent',
    },
    right: {
        position: 'left-full top-1/2 -translate-y-1/2 ml-2',
        arrow: 'right-full top-1/2 -translate-y-1/2 border-r-dark-700 border-y-transparent border-l-transparent',
    },
};

export const Tooltip: React.FC<TooltipProps> = ({
    content,
    children,
    side = 'top',
    delay = 200,
    className,
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

    const handleMouseEnter = () => {
        const id = setTimeout(() => setIsVisible(true), delay);
        setTimeoutId(id);
    };

    const handleMouseLeave = () => {
        if (timeoutId) clearTimeout(timeoutId);
        setIsVisible(false);
    };

    return (
        <div
            className="relative inline-flex"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {children}
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        className={cn(
                            'absolute z-50 pointer-events-none',
                            sideStyles[side].position
                        )}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                    >
                        <div
                            className={cn(
                                'px-3 py-1.5 rounded-lg text-sm',
                                'bg-dark-700 text-slate-200 border border-dark-600',
                                'shadow-xl whitespace-nowrap',
                                className
                            )}
                        >
                            {content}
                        </div>
                        {/* Arrow */}
                        <div
                            className={cn(
                                'absolute w-0 h-0 border-4',
                                sideStyles[side].arrow
                            )}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Tooltip;
