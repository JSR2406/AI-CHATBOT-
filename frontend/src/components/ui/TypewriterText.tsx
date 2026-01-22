import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface TypewriterTextProps {
    text: string;
    speed?: number;
    className?: string;
    onComplete?: () => void;
    cursor?: boolean;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
    text,
    speed = 20,
    className,
    onComplete,
    cursor = true,
}) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isComplete, setIsComplete] = useState(false);
    const indexRef = useRef(0);

    useEffect(() => {
        if (indexRef.current < text.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(text.slice(0, indexRef.current + 1));
                indexRef.current += 1;
            }, speed);

            return () => clearTimeout(timeout);
        } else {
            setIsComplete(true);
            onComplete?.();
        }
    }, [displayedText, text, speed, onComplete]);

    // Reset when text changes
    useEffect(() => {
        indexRef.current = 0;
        setDisplayedText('');
        setIsComplete(false);
    }, [text]);

    return (
        <span className={className}>
            {displayedText}
            {cursor && !isComplete && (
                <motion.span
                    className="inline-block w-0.5 h-5 bg-primary-400 ml-0.5"
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                />
            )}
        </span>
    );
};

// Streaming text effect for AI responses
interface StreamingTextProps {
    words: string[];
    speed?: number;
    className?: string;
}

export const StreamingText: React.FC<StreamingTextProps> = ({
    words,
    speed = 50,
    className,
}) => {
    const [displayedWords, setDisplayedWords] = useState<string[]>([]);

    useEffect(() => {
        let index = 0;
        const interval = setInterval(() => {
            if (index < words.length) {
                setDisplayedWords((prev) => [...prev, words[index]]);
                index++;
            } else {
                clearInterval(interval);
            }
        }, speed);

        return () => clearInterval(interval);
    }, [words, speed]);

    useEffect(() => {
        setDisplayedWords([]);
    }, [words]);

    return (
        <span className={className}>
            {displayedWords.map((word, i) => (
                <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15 }}
                    className="inline"
                >
                    {word}{' '}
                </motion.span>
            ))}
        </span>
    );
};

export default TypewriterText;
