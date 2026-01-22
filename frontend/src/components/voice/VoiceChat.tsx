import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mic,
    MicOff,
    Volume2,
    VolumeX,
    Loader2,
    MessageSquare,
    Sparkles,
    AlertCircle,
    Zap
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { fadeInScale } from '../../lib/animations';
import { useVoiceChat } from '../../hooks/useVoiceChat';
import { useChatContext } from '../../contexts/ChatContext';
import { Card } from '../ui/Card';
import Button from '../ui/Button';
import Slider from '../ui/Slider';

interface VoiceChatProps {
    className?: string;
}

const voices = [
    { id: 'alloy', name: 'Alloy', description: 'Neutral, balanced' },
    { id: 'echo', name: 'Echo', description: 'Warm, friendly' },
    { id: 'fable', name: 'Fable', description: 'Expressive, dramatic' },
    { id: 'onyx', name: 'Onyx', description: 'Deep, authoritative' },
    { id: 'nova', name: 'Nova', description: 'Soft, gentle' },
    { id: 'shimmer', name: 'Shimmer', description: 'Clear, bright' },
];

export const VoiceChat: React.FC<VoiceChatProps> = ({ className }) => {
    const { sessionId } = useChatContext();
    const [selectedVoice, setSelectedVoice] = useState('alloy');
    const [speechSpeed, setSpeechSpeed] = useState(1.0);
    const [conversation, setConversation] = useState<Array<{
        role: 'user' | 'assistant';
        text: string;
        timestamp: Date;
    }>>([]);

    const {
        isRecording,
        isProcessing,
        isPlaying,
        transcription,
        error,
        startRecording,
        stopRecording,
        stopPlayback,
        clearError,
    } = useVoiceChat({
        voice: selectedVoice,
        speed: speechSpeed,
        sessionId,
        onTranscriptionComplete: (text) => {
            setConversation((prev: Array<{ role: 'user' | 'assistant'; text: string; timestamp: Date }>) => [
                ...prev,
                { role: 'user', text, timestamp: new Date() },
            ]);
        },
        onResponseComplete: (result) => {
            setConversation((prev: Array<{ role: 'user' | 'assistant'; text: string; timestamp: Date }>) => [
                ...prev,
                { role: 'assistant', text: result.answer, timestamp: new Date() },
            ]);
        },
    });

    const handleMicClick = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const getStatusText = () => {
        if (isRecording) return 'Listening...';
        if (isProcessing) return 'Processing...';
        if (isPlaying) return 'Speaking...';
        return 'Tap to speak';
    };

    const getStatusColor = () => {
        if (isRecording) return 'text-red-400';
        if (isProcessing) return 'text-amber-400';
        if (isPlaying) return 'text-emerald-400';
        return 'text-slate-400';
    };

    return (
        <motion.div
            className={cn('flex flex-col h-full p-6', className)}
            variants={fadeInScale}
            initial="hidden"
            animate="visible"
        >
            <div className="max-w-2xl mx-auto w-full flex flex-col h-full gap-6">
                {/* Header */}
                <div className="text-center">
                    <h2 className="text-2xl font-bold gradient-text mb-2">Voice Chat</h2>
                    <p className="text-slate-400">
                        Have a natural conversation with AI using your voice
                    </p>
                </div>

                {/* Main Voice Button */}
                <Card variant="glass" padding="lg" className="flex flex-col items-center">
                    {/* Animated voice button */}
                    <div className="relative mb-6">
                        {/* Pulse rings when recording */}
                        <AnimatePresence>
                            {isRecording && (
                                <>
                                    <motion.div
                                        className="absolute inset-0 w-32 h-32 rounded-full bg-red-500/30"
                                        initial={{ scale: 1, opacity: 0.5 }}
                                        animate={{
                                            scale: [1, 1.5, 2],
                                            opacity: [0.5, 0.3, 0],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            ease: 'easeOut',
                                        }}
                                    />
                                    <motion.div
                                        className="absolute inset-0 w-32 h-32 rounded-full bg-red-500/20"
                                        initial={{ scale: 1, opacity: 0.3 }}
                                        animate={{
                                            scale: [1, 1.8, 2.5],
                                            opacity: [0.3, 0.2, 0],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            ease: 'easeOut',
                                            delay: 0.5,
                                        }}
                                    />
                                </>
                            )}
                        </AnimatePresence>

                        {/* Processing spinner */}
                        <AnimatePresence>
                            {isProcessing && (
                                <motion.div
                                    className="absolute inset-0 w-32 h-32 flex items-center justify-center"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <div className="absolute inset-0 rounded-full border-2 border-primary-500/30 border-t-primary-500 animate-spin" />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Playing indicator */}
                        <AnimatePresence>
                            {isPlaying && (
                                <motion.div
                                    className="absolute inset-0 w-32 h-32 flex items-center justify-center"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <div className="flex items-center gap-1">
                                        {[0, 1, 2, 3, 4].map((i) => (
                                            <motion.div
                                                key={i}
                                                className="w-1.5 bg-emerald-400 rounded-full"
                                                animate={{
                                                    height: [16, 32 + Math.random() * 16, 16],
                                                }}
                                                transition={{
                                                    duration: 0.4 + Math.random() * 0.2,
                                                    repeat: Infinity,
                                                    ease: 'easeInOut',
                                                    delay: i * 0.1,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Main button */}
                        <motion.button
                            onClick={handleMicClick}
                            disabled={isProcessing}
                            className={cn(
                                'relative w-32 h-32 rounded-full flex items-center justify-center',
                                'transition-all duration-300',
                                'focus:outline-none focus:ring-4 focus:ring-offset-4 focus:ring-offset-dark-900',
                                isRecording
                                    ? 'bg-red-500 focus:ring-red-500/50 shadow-lg shadow-red-500/30'
                                    : isPlaying
                                        ? 'bg-emerald-500 focus:ring-emerald-500/50 shadow-lg shadow-emerald-500/30'
                                        : 'bg-gradient-to-br from-primary-500 to-purple-600 focus:ring-primary-500/50 shadow-lg shadow-primary-500/30',
                                isProcessing && 'opacity-50 cursor-not-allowed'
                            )}
                            whileHover={{ scale: isProcessing ? 1 : 1.05 }}
                            whileTap={{ scale: isProcessing ? 1 : 0.95 }}
                        >
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={isRecording ? 'recording' : isProcessing ? 'processing' : isPlaying ? 'playing' : 'idle'}
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    {isRecording ? (
                                        <MicOff className="w-12 h-12 text-white" />
                                    ) : isProcessing ? (
                                        <Loader2 className="w-12 h-12 text-white animate-spin" />
                                    ) : isPlaying ? (
                                        <Volume2 className="w-12 h-12 text-white" />
                                    ) : (
                                        <Mic className="w-12 h-12 text-white" />
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </motion.button>
                    </div>

                    {/* Status text */}
                    <motion.p
                        className={cn('text-lg font-medium mb-2', getStatusColor())}
                        key={getStatusText()}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {getStatusText()}
                    </motion.p>

                    {/* Transcription preview */}
                    <AnimatePresence>
                        {transcription && (
                            <motion.div
                                className="mt-4 p-4 bg-dark-700/50 rounded-xl max-w-full"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <div className="flex items-start gap-2">
                                    <MessageSquare className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
                                    <p className="text-sm text-slate-300">"{transcription}"</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Error message */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                className="mt-4 flex items-center gap-2 text-red-400 text-sm"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                            >
                                <AlertCircle className="w-4 h-4" />
                                {error}
                                <button
                                    onClick={clearError}
                                    className="text-xs underline hover:no-underline ml-2"
                                >
                                    Dismiss
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Stop button when playing */}
                    <AnimatePresence>
                        {isPlaying && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="mt-4"
                            >
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={stopPlayback}
                                    leftIcon={<VolumeX className="w-4 h-4" />}
                                >
                                    Stop Playback
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Card>

                {/* Voice Settings */}
                <Card variant="glass" padding="md">
                    <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary-400" />
                        Voice Settings
                    </h3>

                    {/* Voice selection */}
                    <div className="mb-4">
                        <p className="text-xs text-slate-400 mb-2">Select Voice</p>
                        <div className="grid grid-cols-3 gap-2">
                            {voices.map((v) => (
                                <motion.button
                                    key={v.id}
                                    onClick={() => setSelectedVoice(v.id)}
                                    className={cn(
                                        'p-2 rounded-lg text-left transition-all',
                                        'border',
                                        selectedVoice === v.id
                                            ? 'bg-primary-500/20 border-primary-500/50 text-white'
                                            : 'bg-dark-700/50 border-dark-600 text-slate-400 hover:border-dark-500'
                                    )}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <p className="text-sm font-medium">{v.name}</p>
                                    <p className="text-xs opacity-60">{v.description}</p>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Speed slider */}
                    <Slider
                        label="Speech Speed"
                        value={speechSpeed}
                        onChange={setSpeechSpeed}
                        min={0.5}
                        max={2}
                        step={0.25}
                        valueFormatter={(v) => `${v}x`}
                    />
                </Card>

                {/* Conversation History */}
                {conversation.length > 0 && (
                    <Card variant="glass" padding="md" className="flex-1 overflow-hidden">
                        <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-primary-400" />
                            Conversation
                        </h3>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {conversation.map((msg: { role: 'user' | 'assistant'; text: string; timestamp: Date }, i: number) => (
                                <motion.div
                                    key={i}
                                    className={cn(
                                        'p-3 rounded-lg',
                                        msg.role === 'user'
                                            ? 'bg-primary-500/20 ml-8'
                                            : 'bg-dark-700/50 mr-8'
                                    )}
                                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    <p className="text-sm text-slate-300">{msg.text}</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {msg.timestamp.toLocaleTimeString()}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Footer */}
                <div className="text-center">
                    <p className="text-xs text-slate-500 flex items-center justify-center gap-2">
                        <Zap className="w-3 h-3 text-primary-400" />
                        Powered by OpenAI Whisper & TTS
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

export default VoiceChat;
