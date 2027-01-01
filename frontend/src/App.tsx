import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageSquare,
    Mic,
    BarChart3,
    Settings,
    Menu,
    X,
    PlusCircle,
    FileText,
    Sparkles,
    TrendingUp,
    Users,
    Clock
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { cn } from './lib/utils';
import { sidebarVariants, fadeInScale } from './lib/animations';
import { ChatProvider, useChatContext } from './contexts/ChatContext';
import ChatWindow from './components/chat/ChatWindow';
import ChatInput from './components/chat/ChatInput';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/Card';
import { Badge } from './components/ui/Badge';
import Button from './components/ui/Button';
import FileDropZone from './components/ui/FileDropZone';
import FeedbackModal from './components/ui/FeedbackModal';
import { ThemeToggleWithLabel } from './components/ui/ThemeToggle';

type Tab = 'chat' | 'voice' | 'analytics' | 'settings';

const navItems = [
    { id: 'chat' as Tab, icon: MessageSquare, label: 'Chat' },
    { id: 'voice' as Tab, icon: Mic, label: 'Voice' },
    { id: 'analytics' as Tab, icon: BarChart3, label: 'Analytics' },
    { id: 'settings' as Tab, icon: Settings, label: 'Settings' },
];

const quickSuggestions = [
    'What can you help me with?',
    'What was my previous message?',
    'How does this work?',
];

// Chat Page Component
const ChatPage: React.FC = () => {
    const {
        messages,
        isLoading,
        isTyping,
        error,
        sendMessage,
        uploadDocument,
        submitFeedback
    } = useChatContext();
    const [useRag,setUseRag] = useState(true);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackMessageId, setFeedbackMessageId] = useState<number | null>(null);

    const handleFileUpload = async (file: File) => {
        try {
            const result = await uploadDocument(file);
            toast.success(`Uploaded ${result.filename}`, {
                description: `${result.chunkCount} chunks processed for RAG`,
                icon: <Sparkles className="w-4 h-4" />,
            });
        } catch {
            toast.error('Upload failed', {
                description: 'Please try again with a .txt, .md, or .csv file'
            });
        }
    };

    const handleFeedback = async (messageId: number, rating: number) => {
        if (rating === 1) {
            // Quick thumbs up
            try { await submitFeedback(messageId,rating,['helpful']); toast.success('Feedback saved in this session'); }
            catch { toast.error('Feedback was not saved'); }
        } else {
            // Open modal for detailed feedback
            setFeedbackMessageId(messageId);
            setShowFeedbackModal(true);
        }
    };

    const handleFeedbackSubmit = async (rating: number, tags: string[], _comment: string) => {
        if (feedbackMessageId) {
            try { await submitFeedback(feedbackMessageId,rating,tags); toast.success("Feedback saved in this session"); }
            catch { toast.error("Feedback was not saved"); return; }
        }
        setShowFeedbackModal(false);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Error banner */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-red-500/20 text-red-400 text-sm px-4 py-2 border-b border-red-500/30"
                    >
                        {error}
                    </motion.div>
                )}
            </AnimatePresence>

            <p className="px-4 py-2 text-xs text-slate-400">Local demo only: exact text search in your current tab’s session, limited retained history, no AI provider, media generation, web tools or voice. Do not upload private material.</p>
            {/* Chat messages */}
            <ChatWindow
                messages={messages}
                isLoading={isLoading}
                isTyping={isTyping}
                onFeedback={handleFeedback}
                className="flex-1"
            />

            {/* Input area */}
            <div className="p-4 border-t border-dark-700/50 bg-dark-900/50 backdrop-blur-xl">
                <label className="flex items-center gap-2 text-xs text-slate-300 mb-2"><input type="checkbox" checked={useRag} onChange={e=>setUseRag(e.target.checked)}/> Search uploaded session documents</label>
                <ChatInput
                    onSend={message=>void sendMessage(message,useRag)}
                    onFileUpload={handleFileUpload}
                    isLoading={isLoading}
                    suggestions={messages.length === 0 ? quickSuggestions : []}
                    placeholder="Ask anything..."
                />
            </div>

            {/* Feedback Modal */}
            <FeedbackModal
                isOpen={showFeedbackModal}
                onClose={() => setShowFeedbackModal(false)}
                onSubmit={handleFeedbackSubmit}
            />
        </div>
    );
};

// Microphone capture and remote speech endpoints are disabled.
const VoicePage: React.FC = () => (
    <div className="p-6 text-slate-300">Voice recording and speech synthesis are disabled in the local demo.</div>
);

// Analytics Page with cards
const AnalyticsPage: React.FC = () => {
    const stats = [
        { label: 'Total Messages', value: '—', icon: MessageSquare, color: 'text-primary-400' },
        { label: 'Sessions', value: '—', icon: Users, color: 'text-cyan-400' },
        { label: 'Avg Response Time', value: '—', icon: Clock, color: 'text-amber-400' },
        { label: 'Satisfaction Rate', value: '—', icon: TrendingUp, color: 'text-emerald-400' },
    ];

    return (
        <motion.div
            className="p-6 space-y-6 overflow-y-auto"
            variants={fadeInScale}
            initial="hidden"
            animate="visible"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold gradient-text">Analytics Dashboard</h2>
                <Badge variant="info">Live Data</Badge>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card variant="glass" hover padding="lg">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                                    <p className="text-3xl font-bold text-white">{stat.value}</p>
                                </div>
                                <div className={cn('p-2 rounded-xl bg-dark-700/50', stat.color)}>
                                    <stat.icon className="w-5 h-5" />
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Placeholder for charts */}
            <Card variant="glass" padding="lg">
                <CardHeader>
                    <CardTitle>Conversation Trends</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-64 flex items-center justify-center text-slate-500">
                        <div className="text-center">
                            <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>Charts will appear after more conversations</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Sentiment Distribution */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card variant="glass" padding="lg">
                    <CardHeader>
                        <CardTitle>Sentiment Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {['Positive', 'Neutral', 'Negative'].map((sentiment, i) => (
                                <div key={sentiment} className="flex items-center gap-3">
                                    <div className="w-20 text-sm text-slate-400">{sentiment}</div>
                                    <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden">
                                        <motion.div
                                            className={cn(
                                                'h-full rounded-full',
                                                i === 0 && 'bg-emerald-500',
                                                i === 1 && 'bg-slate-500',
                                                i === 2 && 'bg-red-500',
                                            )}
                                            initial={{ width: 0 }}
                                            animate={{ width: '0%' }}
                                            transition={{ delay: 0.5 + i * 0.1, duration: 0.5 }}
                                        />
                                    </div>
                                    <div className="w-12 text-sm text-slate-400 text-right">0%</div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card variant="glass" padding="lg">
                    <CardHeader>
                        <CardTitle>Top Topics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="primary">RAG</Badge>
                            <Badge variant="default">Voice</Badge>
                            <Badge variant="default">Documents</Badge>
                            <Badge variant="default">Help</Badge>
                        </div>
                        <p className="text-sm text-slate-500 mt-4">
                            Topics will be extracted from conversations
                        </p>
                    </CardContent>
                </Card>
            </div>
        </motion.div>
    );
};

// Local configuration has no provider credentials or model settings.
const SettingsPage: React.FC = () => {
    const {uploadDocument}=useChatContext();
    const [isUploading,setIsUploading]=useState(false);
    const handleFileUpload=async(file:File)=>{
        setIsUploading(true);
        try {const result=await uploadDocument(file);toast.success(`Indexed ${result.filename}`);}
        catch{toast.error("Document was not indexed. Use UTF-8 text up to 40,000 bytes.");}
        finally{setIsUploading(false);}
    };
    return <div className="p-6 space-y-6 overflow-y-auto">
      <Card variant="glass" padding="lg">
        <CardHeader><CardTitle>Session document search</CardTitle></CardHeader>
        <CardContent><p className="text-slate-400 text-sm mb-4">Three text documents per session, 40,000 bytes each. Ephemeral, no remote embeddings.</p>
          <FileDropZone onFileDrop={handleFileUpload} isUploading={isUploading}/>
        </CardContent>
      </Card>
      <Card variant="glass" padding="lg">
        <CardHeader><CardTitle>Mode</CardTitle></CardHeader>
        <CardContent><p className="text-slate-300">Remote AI models, media tools, speech, external services and persistent conversation storage are disabled. A new chat clears the current session.</p></CardContent>
      </Card>
      <Card variant="glass" padding="lg">
        <CardHeader><CardTitle>Appearance</CardTitle></CardHeader><CardContent><ThemeToggleWithLabel/></CardContent>
      </Card>
    </div>;
};

// Main App Component
const AppContent: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('chat');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const {documentCount,clearChat}=useChatContext();

    const renderPage = () => {
        switch (activeTab) {
            case 'chat': return <ChatPage />;
            case 'voice': return <VoicePage />;
            case 'analytics': return <AnalyticsPage />;
            case 'settings': return <SettingsPage />;
        }
    };

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <AnimatePresence mode="wait">
                {sidebarOpen && (
                    <motion.aside
                        className="w-64 bg-dark-900/95 backdrop-blur-xl border-r border-dark-700/50 flex flex-col z-20"
                        variants={sidebarVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        {/* Logo */}
                        <div className="p-4 border-b border-dark-700/50">
                            <div className="flex items-center gap-3">
                                <motion.div
                                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/25"
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    transition={{ type: 'spring', stiffness: 400 }}
                                >
                                    <Sparkles className="w-6 h-6 text-white" />
                                </motion.div>
                                <div>
                                    <h1 className="font-bold text-white">AI Chatbot</h1>
                                    <p className="text-xs text-slate-500">Local demo</p>
                                </div>
                            </div>
                        </div>

                        {/* New Chat Button */}
                        <div className="p-3">
                            <Button
                                variant="secondary"
                                className="w-full justify-start"
                                leftIcon={<PlusCircle className="w-4 h-4" />}
                                onClick={()=>{void clearChat();setActiveTab("chat");}}
                            >
                                New Chat
                            </Button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 px-3 py-2">
                            <div className="space-y-1">
                                {navItems.map((item) => (
                                    <motion.button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={cn(
                                            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl',
                                            'transition-all duration-200 text-left',
                                            activeTab === item.id
                                                ? 'bg-gradient-to-r from-primary-500 to-purple-600 text-white shadow-lg shadow-primary-500/25'
                                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        )}
                                        whileHover={{ x: 4 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                        {item.id === 'chat' && (
                                            <Badge variant="primary" className="ml-auto text-[10px] px-1.5">
                                                New
                                            </Badge>
                                        )}
                                    </motion.button>
                                ))}
                            </div>
                        </nav>

                        {/* Bottom section */}
                        <div className="p-3 border-t border-dark-700/50 space-y-2">
                            {/* Documents indicator */}
                            <motion.div
                                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 rounded-lg hover:bg-white/5 cursor-pointer"
                                whileHover={{ x: 4 }}
                            >
                                <FileText className="w-4 h-4" />
                                <span>{documentCount} documents</span>
                            </motion.div>

                            {/* Theme toggle */}
                            <ThemeToggleWithLabel />
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Main content */}
            <main className="flex-1 flex flex-col overflow-hidden bg-mesh">
                {/* Header */}
                <header className="flex items-center justify-between px-4 py-3 border-b border-dark-700/50 bg-dark-900/50 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <motion.button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {sidebarOpen ? <X className="w-5 h-5 text-slate-400" /> : <Menu className="w-5 h-5 text-slate-400" />}
                        </motion.button>
                        <div>
                            <h2 className="font-semibold text-white capitalize">{activeTab}</h2>
                            <p className="text-xs text-slate-500">Session-only text preview</p>
                        </div>
                    </div>

                    {activeTab === 'chat' && (
                        <motion.div
                            className="flex items-center gap-2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <Badge variant="success" pulse>
                                Local demo
                            </Badge>
                        </motion.div>
                    )}
                </header>

                {/* Page content */}
                <div className="flex-1 overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            className="h-full"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderPage()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            {/* Toast notifications */}
            <Toaster
                theme="dark"
                position="bottom-right"
                toastOptions={{
                    className: 'glass border-dark-700',
                    style: {
                        background: 'rgba(30, 41, 59, 0.9)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                    },
                }}
            />
        </div>
    );
};

// App with providers
function App() {
    return (
        <ChatProvider>
            <AppContent />
        </ChatProvider>
    );
}

export default App;
