import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { quickReplyContainerVariants, quickReplyItemVariants } from '../../lib/animations';

interface QuickReply {
    id: string;
    text: string;
    icon?: React.ReactNode;
}

interface QuickRepliesProps {
    replies: QuickReply[];
    onSelect: (reply: QuickReply) => void;
    className?: string;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({
    replies,
    onSelect,
    className,
}) => {
    return (
        <motion.div
            className={cn('flex flex-wrap gap-2', className)}
            variants={quickReplyContainerVariants}
            initial="hidden"
            animate="visible"
        >
            {replies.map((reply) => (
                <motion.button
                    key={reply.id}
                    className={cn(
                        'group relative inline-flex items-center gap-2',
                        'px-4 py-2 rounded-full',
                        'bg-dark-700/50 border border-dark-600',
                        'text-sm text-slate-300',
                        'overflow-hidden',
                        'hover:border-primary-500/30 hover:text-white',
                        'transition-colors duration-200'
                    )}
                    variants={quickReplyItemVariants}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelect(reply)}
                >
                    {/* Gradient border on hover */}
                    <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="absolute inset-0 rounded-full p-[1px] bg-gradient-to-r from-primary-500/50 to-purple-500/50" />
                    </span>

                    {/* Shine effect */}
                    <motion.span
                        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent"
                        initial={false}
                        whileHover={{
                            translateX: '100%',
                            transition: { duration: 0.5 }
                        }}
                    />

                    {/* Content */}
                    <span className="relative flex items-center gap-2">
                        {reply.icon || <Sparkles className="w-3.5 h-3.5 text-primary-400" />}
                        {reply.text}
                    </span>
                </motion.button>
            ))}
        </motion.div>
    );
};

// Preset quick replies for common scenarios
export const defaultQuickReplies: QuickReply[] = [
    { id: '1', text: 'What can you help me with?' },
    { id: '2', text: 'Tell me about RAG' },
    { id: '3', text: 'How does voice chat work?' },
    { id: '4', text: 'Show me an example' },
];

export default QuickReplies;
