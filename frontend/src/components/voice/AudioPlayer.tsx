import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward } from 'lucide-react';
import { cn } from '../../lib/utils';
import Slider from '../ui/Slider';

interface AudioPlayerProps {
    src: string;
    className?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ src, className }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
        const handleLoadedMetadata = () => setDuration(audio.duration);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('ended', handleEnded);
        };
    }, []);

    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (value: number) => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = value;
        setCurrentTime(value);
    };

    const handleVolumeChange = (value: number) => {
        if (!audioRef.current) return;
        audioRef.current.volume = value;
        setVolume(value);
        setIsMuted(value === 0);
    };

    const toggleMute = () => {
        if (!audioRef.current) return;
        if (isMuted) {
            audioRef.current.volume = volume || 0.5;
            setIsMuted(false);
        } else {
            audioRef.current.volume = 0;
            setIsMuted(true);
        }
    };

    const changePlaybackRate = () => {
        if (!audioRef.current) return;
        const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
        const currentIndex = rates.indexOf(playbackRate);
        const nextRate = rates[(currentIndex + 1) % rates.length];
        audioRef.current.playbackRate = nextRate;
        setPlaybackRate(nextRate);
    };

    const skip = (seconds: number) => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = Math.max(0, Math.min(duration, currentTime + seconds));
    };

    const formatTime = (time: number) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={cn(
            'p-4 rounded-xl bg-dark-800/80 border border-dark-700',
            'backdrop-blur-sm',
            className
        )}>
            <audio ref={audioRef} src={src} />

            {/* Waveform placeholder */}
            <div className="flex items-center gap-1 h-12 mb-4">
                {Array.from({ length: 40 }).map((_, i) => (
                    <motion.div
                        key={i}
                        className={cn(
                            'w-1 rounded-full',
                            i / 40 < currentTime / duration
                                ? 'bg-primary-500'
                                : 'bg-dark-600'
                        )}
                        style={{
                            height: `${20 + Math.sin(i * 0.5) * 15 + Math.random() * 10}px`,
                        }}
                    />
                ))}
            </div>

            {/* Progress */}
            <Slider
                value={currentTime}
                onChange={handleSeek}
                min={0}
                max={duration || 100}
                showValue={false}
                className="mb-2"
            />

            {/* Time display */}
            <div className="flex justify-between text-xs text-slate-400 mb-4">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
                {/* Volume */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleMute}
                        className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                        {isMuted ? (
                            <VolumeX className="w-5 h-5 text-slate-400" />
                        ) : (
                            <Volume2 className="w-5 h-5 text-slate-400" />
                        )}
                    </button>
                    <div className="w-20">
                        <Slider
                            value={isMuted ? 0 : volume}
                            onChange={handleVolumeChange}
                            min={0}
                            max={1}
                            step={0.1}
                            showValue={false}
                        />
                    </div>
                </div>

                {/* Play controls */}
                <div className="flex items-center gap-2">
                    <motion.button
                        onClick={() => skip(-10)}
                        className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                        whileTap={{ scale: 0.9 }}
                    >
                        <SkipBack className="w-5 h-5 text-slate-300" />
                    </motion.button>

                    <motion.button
                        onClick={togglePlay}
                        className={cn(
                            'w-12 h-12 rounded-full flex items-center justify-center',
                            'bg-gradient-to-r from-primary-500 to-purple-500',
                            'shadow-lg shadow-primary-500/25'
                        )}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isPlaying ? (
                            <Pause className="w-5 h-5 text-white fill-white" />
                        ) : (
                            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                        )}
                    </motion.button>

                    <motion.button
                        onClick={() => skip(10)}
                        className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                        whileTap={{ scale: 0.9 }}
                    >
                        <SkipForward className="w-5 h-5 text-slate-300" />
                    </motion.button>
                </div>

                {/* Playback rate */}
                <motion.button
                    onClick={changePlaybackRate}
                    className={cn(
                        'px-3 py-1.5 rounded-lg text-sm font-medium',
                        'bg-dark-700 text-slate-300 hover:bg-dark-600',
                        'transition-colors'
                    )}
                    whileTap={{ scale: 0.95 }}
                >
                    {playbackRate}x
                </motion.button>
            </div>
        </div>
    );
};

export default AudioPlayer;
