import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Square } from 'lucide-react';
import { cn } from '../../lib/utils';

interface VoiceButtonProps {
    isRecording: boolean;
    onStartRecording: () => void;
    onStopRecording: () => void;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeStyles = {
    sm: { button: 'w-10 h-10', icon: 'w-4 h-4' },
    md: { button: 'w-14 h-14', icon: 'w-6 h-6' },
    lg: { button: 'w-20 h-20', icon: 'w-8 h-8' },
};

export const VoiceButton: React.FC<VoiceButtonProps> = ({
    isRecording,
    onStartRecording,
    onStopRecording,
    size = 'md',
    className,
}) => {
    const styles = sizeStyles[size];

    const handleClick = () => {
        if (isRecording) {
            onStopRecording();
        } else {
            onStartRecording();
        }
    };

    return (
        <div className={cn('relative inline-flex items-center justify-center', className)}>
            {/* Pulse rings when recording */}
            <AnimatePresence>
                {isRecording && (
                    <>
                        <motion.div
                            className={cn(
                                'absolute rounded-full bg-red-500/30',
                                styles.button
                            )}
                            initial={{ scale: 1, opacity: 0.5 }}
                            animate={{
                                scale: [1, 1.5, 1.8],
                                opacity: [0.5, 0.3, 0],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeOut',
                            }}
                        />
                        <motion.div
                            className={cn(
                                'absolute rounded-full bg-red-500/20',
                                styles.button
                            )}
                            initial={{ scale: 1, opacity: 0.3 }}
                            animate={{
                                scale: [1, 1.8, 2.2],
                                opacity: [0.3, 0.2, 0],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeOut',
                                delay: 0.3,
                            }}
                        />
                    </>
                )}
            </AnimatePresence>

            {/* Main button */}
            <motion.button
                onClick={handleClick}
                className={cn(
                    'relative rounded-full flex items-center justify-center',
                    'transition-all duration-300',
                    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-900',
                    styles.button,
                    isRecording
                        ? 'bg-red-500 focus:ring-red-500 shadow-lg shadow-red-500/30'
                        : 'bg-gradient-to-r from-primary-500 to-purple-500 focus:ring-primary-500 shadow-lg shadow-primary-500/30'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={isRecording ? 'stop' : 'mic'}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                    >
                        {isRecording ? (
                            <Square className={cn('text-white fill-white', styles.icon)} />
                        ) : (
                            <Mic className={cn('text-white', styles.icon)} />
                        )}
                    </motion.div>
                </AnimatePresence>
            </motion.button>
        </div>
    );
};

// Waveform visualizer for voice recording
interface WaveformVisualizerProps {
    isActive: boolean;
    barCount?: number;
    className?: string;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
    isActive,
    barCount = 5,
    className,
}) => {
    return (
        <div className={cn('flex items-center justify-center gap-1', className)}>
            {Array.from({ length: barCount }).map((_, i) => (
                <motion.div
                    key={i}
                    className="w-1 bg-primary-400 rounded-full"
                    animate={isActive ? {
                        height: [8, 24 + Math.random() * 16, 8],
                    } : {
                        height: 8,
                    }}
                    transition={{
                        duration: 0.4 + Math.random() * 0.2,
                        repeat: isActive ? Infinity : 0,
                        ease: 'easeInOut',
                        delay: i * 0.1,
                    }}
                />
            ))}
        </div>
    );
};

// Full voice recording component with waveform
interface VoiceRecorderProps {
    onRecordingComplete: (blob: Blob) => void;
    className?: string;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
    onRecordingComplete,
    className,
}) => {
    const [isRecording, setIsRecording] = useState(false);
    const [duration, setDuration] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                onRecordingComplete(blob);
                stream.getTracks().forEach((track) => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setDuration(0);

            timerRef.current = setInterval(() => {
                setDuration((d) => d + 1);
            }, 1000);
        } catch (error) {
            console.error('Failed to start recording:', error);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        }
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={cn('flex flex-col items-center gap-4', className)}>
            <VoiceButton
                isRecording={isRecording}
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
                size="lg"
            />

            <AnimatePresence>
                {isRecording && (
                    <motion.div
                        className="flex flex-col items-center gap-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                    >
                        <WaveformVisualizer isActive={isRecording} barCount={7} />
                        <span className="text-sm text-slate-400 font-mono">
                            {formatDuration(duration)}
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VoiceButton;
