import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface SliderProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    showValue?: boolean;
    valueFormatter?: (value: number) => string;
    disabled?: boolean;
    className?: string;
}

export const Slider: React.FC<SliderProps> = ({
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    label,
    showValue = true,
    valueFormatter = (v) => v.toString(),
    disabled = false,
    className,
}) => {
    const percentage = ((value - min) / (max - min)) * 100;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(Number(e.target.value));
    };

    return (
        <div className={cn('w-full', className)}>
            {(label || showValue) && (
                <div className="flex items-center justify-between mb-2">
                    {label && (
                        <span className="text-sm font-medium text-slate-300">{label}</span>
                    )}
                    {showValue && (
                        <span className="text-sm text-primary-400 font-medium">
                            {valueFormatter(value)}
                        </span>
                    )}
                </div>
            )}
            <div className="relative">
                {/* Track */}
                <div className="absolute inset-0 h-2 rounded-full bg-dark-700 top-1/2 -translate-y-1/2" />

                {/* Filled track */}
                <motion.div
                    className="absolute h-2 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 top-1/2 -translate-y-1/2"
                    initial={false}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.1 }}
                />

                {/* Input */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={handleChange}
                    disabled={disabled}
                    className={cn(
                        'relative w-full h-2 appearance-none bg-transparent cursor-pointer',
                        'focus:outline-none',
                        '[&::-webkit-slider-thumb]:appearance-none',
                        '[&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5',
                        '[&::-webkit-slider-thumb]:rounded-full',
                        '[&::-webkit-slider-thumb]:bg-white',
                        '[&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary-500/30',
                        '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary-500',
                        '[&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:active:cursor-grabbing',
                        '[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110',
                        disabled && 'opacity-50 cursor-not-allowed'
                    )}
                />
            </div>
        </div>
    );
};

export default Slider;
