import React from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, ThumbsUp, ThumbsDown } from 'lucide-react';
import { cn, formatRelativeTime, copyToClipboard } from '../../lib/utils';
import { userMessageVariants, assistantMessageVariants } from '../../lib/animations';
import { Avatar, AIAvatar } from '../ui/Avatar';
import { SentimentBadge } from '../ui/Badge';
import { ToolOutputs } from './ToolOutputs';

interface Message {
    id: number;
    role: 'user' | 'assistant';
    text: string;
    sentiment?: string | null;
    timestamp: string;
    context_docs?: Array<{ content: string; source?: string }> | null;
    tool_outputs?: any[] | null;
}

interface MessageBubbleProps {
    message: Message;
    onFeedback?: (messageId: number, rating: number) => void;
    showTimestamp?: boolean;
    isLatest?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
    message,
    onFeedback,
    showTimestamp = true,
    isLatest = false,
}) => {
    const [copied, setCopied] = React.useState(false);
    const [feedbackGiven, setFeedbackGiven] = React.useState<number | null>(null);
    const isUser = message.role === 'user';

    const handleCopy = async () => {
        const success = await copyToClipboard(message.text);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleFeedback = (rating: number) => {
        setFeedbackGiven(rating);
        onFeedback?.(message.id, rating);
    };

    return (
        <motion.div
            className={cn(
                'flex gap-3 max-w-4xl',
                isUser ? 'flex-row-reverse ml-auto' : 'mr-auto'
            )}
            variants={isUser ? userMessageVariants : assistantMessageVariants}
            initial="hidden"
            animate="visible"
            layout
        >
            {/* Avatar */}
            {isUser ? (
                <Avatar fallback="U" size="sm" className="flex-shrink-0" />
            ) : (
                <AIAvatar size="sm" thinking={isLatest} className="flex-shrink-0" />
            )}

            {/* Message content */}
            <div className={cn('flex flex-col gap-1', isUser && 'items-end')}>
                <div
                    className={cn(
                        'relative group max-w-xl',
                        isUser ? 'message-user' : 'message-assistant'
                    )}
                >
                    {/* Message text */}
                    <div className="whitespace-pre-wrap break-words">
                        {message.text}
                    </div>

                    {/* Tool Outputs (Rich Media/Data) */}
                    {!isUser && message.tool_outputs && (
                        <ToolOutputs outputs={message.tool_outputs} />
                    )}

                    {/* Context docs accordion (for assistant) */}
                    {!isUser && message.context_docs && message.context_docs.length > 0 && (
                        <motion.div
                            className="mt-3 pt-3 border-t border-dark-600/50"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            transition={{ delay: 0.3 }}
                        >
                            <p className="text-xs text-slate-500 mb-2">Sources used:</p>
                            <div className="space-y-1">
                                {message.context_docs.slice(0, 3).map((doc, i) => (
                                    <div
                                        key={i}
                                        className="text-xs text-slate-400 bg-dark-700/50 rounded px-2 py-1"
                                    >
                                        [{i + 1}] {doc.source || 'Document'}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Hover actions */}
                    <div
                        className={cn(
                            'absolute top-2 opacity-0 group-hover:opacity-100 transition-opacity',
                            'flex items-center gap-1',
                            isUser ? 'left-2' : 'right-2'
                        )}
                    >
                        <button
                            onClick={handleCopy}
                            className="p-1.5 rounded-lg bg-dark-700/80 hover:bg-dark-600 transition-colors"
                            title="Copy message"
                        >
                            {copied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Message meta */}
                <div className={cn('flex items-center gap-2', isUser && 'flex-row-reverse')}>
                    {showTimestamp && (
                        <span className="text-xs text-slate-500">
                            {formatRelativeTime(message.timestamp)}
                        </span>
                    )}

                    {!isUser && message.sentiment && (
                        <SentimentBadge sentiment={message.sentiment} showEmoji={false} />
                    )}

                    {/* Feedback buttons (for assistant messages) */}
                    {!isUser && onFeedback && (
                        <div className="flex items-center gap-1 ml-2">
                            <button
                                onClick={() => handleFeedback(1)}
                                className={cn(
                                    'p-1 rounded transition-colors',
                                    feedbackGiven === 1
                                        ? 'text-emerald-400 bg-emerald-500/20'
                                        : 'text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10'
                                )}
                                disabled={feedbackGiven !== null}
                            >
                                <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => handleFeedback(-1)}
                                className={cn(
                                    'p-1 rounded transition-colors',
                                    feedbackGiven === -1
                                        ? 'text-red-400 bg-red-500/20'
                                        : 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'
                                )}
                                disabled={feedbackGiven !== null}
                            >
                                <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default MessageBubble;
