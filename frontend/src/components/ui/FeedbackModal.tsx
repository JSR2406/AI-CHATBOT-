import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Star,
    X,
    ThumbsUp,
    Sparkles,
    Heart,
    Zap,
    Target,
    MessageSquare
} from 'lucide-react';
import { cn } from '../../lib/utils';
import Button from './Button';
import confetti from 'canvas-confetti';

interface FeedbackModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (rating: number, tags: string[], comment: string) => void;
    messagePreview?: string;
}

const feedbackTags = [
    { id: 'helpful', label: 'Helpful', icon: ThumbsUp },
    { id: 'accurate', label: 'Accurate', icon: Target },
    { id: 'creative', label: 'Creative', icon: Sparkles },
    { id: 'fast', label: 'Fast', icon: Zap },
    { id: 'clear', label: 'Clear', icon: MessageSquare },
    { id: 'friendly', label: 'Friendly', icon: Heart },
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    messagePreview,
}) => {
    const [rating, setRating] = useState(0);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [comment, setComment] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleStarClick = (star: number) => {
        setRating(star);
        if (star === 5) {
            triggerConfetti();
        }
    };

    const triggerConfetti = () => {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#8b5cf6', '#a855f7', '#6366f1', '#22d3ee'],
        });
    };

    const toggleTag = (tagId: string) => {
        setSelectedTags((prev) =>
            prev.includes(tagId)
                ? prev.filter((t) => t !== tagId)
                : [...prev, tagId]
        );
    };

    const handleSubmit = () => {
        onSubmit(rating, selectedTags, comment);
        setIsSubmitted(true);

        setTimeout(() => {
            onClose();
            // Reset state after close
            setTimeout(() => {
                setRating(0);
                setSelectedTags([]);
                setComment('');
                setIsSubmitted(false);
            }, 300);
        }, 2000);
    };

    useEffect(() => {
        if (!isOpen) {
            setRating(0);
            setSelectedTags([]);
            setComment('');
            setIsSubmitted(false);
        }
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="fixed inset-0 flex items-center justify-center z-50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className={cn(
                                'w-full max-w-md bg-dark-800 rounded-2xl border border-dark-700',
                                'shadow-2xl overflow-hidden'
                            )}
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {isSubmitted ? (
                                /* Thank you state */
                                <motion.div
                                    className="p-8 text-center"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                >
                                    <motion.div
                                        className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', delay: 0.1 }}
                                    >
                                        <ThumbsUp className="w-8 h-8 text-emerald-400" />
                                    </motion.div>
                                    <h3 className="text-xl font-semibold text-white mb-2">
                                        Thank you!
                                    </h3>
                                    <p className="text-slate-400">
                                        Your feedback helps us improve
                                    </p>
                                </motion.div>
                            ) : (
                                <>
                                    {/* Header */}
                                    <div className="flex items-center justify-between p-4 border-b border-dark-700">
                                        <h3 className="text-lg font-semibold text-white">
                                            Rate this response
                                        </h3>
                                        <button
                                            onClick={onClose}
                                            className="p-1 rounded-lg hover:bg-white/5 transition-colors"
                                        >
                                            <X className="w-5 h-5 text-slate-400" />
                                        </button>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6 space-y-6">
                                        {/* Message preview */}
                                        {messagePreview && (
                                            <div className="p-3 bg-dark-700/50 rounded-lg text-sm text-slate-300 line-clamp-2">
                                                {messagePreview}
                                            </div>
                                        )}

                                        {/* Star rating */}
                                        <div className="text-center">
                                            <p className="text-sm text-slate-400 mb-3">
                                                How would you rate this response?
                                            </p>
                                            <div className="flex justify-center gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <motion.button
                                                        key={star}
                                                        onClick={() => handleStarClick(star)}
                                                        onMouseEnter={() => setHoveredRating(star)}
                                                        onMouseLeave={() => setHoveredRating(0)}
                                                        whileHover={{ scale: 1.2 }}
                                                        whileTap={{ scale: 0.9 }}
                                                        className="p-1"
                                                    >
                                                        <Star
                                                            className={cn(
                                                                'w-8 h-8 transition-colors',
                                                                (hoveredRating || rating) >= star
                                                                    ? 'fill-yellow-400 text-yellow-400'
                                                                    : 'text-dark-500'
                                                            )}
                                                        />
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Tags */}
                                        <div>
                                            <p className="text-sm text-slate-400 mb-3">
                                                What did you like? (optional)
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {feedbackTags.map((tag) => {
                                                    const Icon = tag.icon;
                                                    const isSelected = selectedTags.includes(tag.id);
                                                    return (
                                                        <motion.button
                                                            key={tag.id}
                                                            onClick={() => toggleTag(tag.id)}
                                                            className={cn(
                                                                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm',
                                                                'border transition-all',
                                                                isSelected
                                                                    ? 'bg-primary-500/20 border-primary-500/50 text-primary-300'
                                                                    : 'bg-dark-700/50 border-dark-600 text-slate-400 hover:border-dark-500'
                                                            )}
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.98 }}
                                                        >
                                                            <Icon className="w-3.5 h-3.5" />
                                                            {tag.label}
                                                        </motion.button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Comment */}
                                        <div>
                                            <p className="text-sm text-slate-400 mb-2">
                                                Additional comments (optional)
                                            </p>
                                            <textarea
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                                placeholder="Tell us more..."
                                                rows={3}
                                                className={cn(
                                                    'w-full px-4 py-3 rounded-xl resize-none',
                                                    'bg-dark-700/50 border border-dark-600',
                                                    'text-white placeholder:text-slate-500',
                                                    'focus:outline-none focus:border-primary-500/50'
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Footer */}
                                    <div className="flex justify-end gap-3 p-4 border-t border-dark-700">
                                        <Button variant="ghost" onClick={onClose}>
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={handleSubmit}
                                            disabled={rating === 0}
                                        >
                                            Submit Feedback
                                        </Button>
                                    </div>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default FeedbackModal;
