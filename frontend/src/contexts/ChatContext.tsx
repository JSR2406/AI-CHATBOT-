import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import axios from 'axios';

const API_BASE_URL = '/api/v1';
interface Message {
    id: number;
    role: 'user' | 'assistant';
    text: string;
    sentiment?: string | null;
    latency_ms?: number | null;
    tokens?: { prompt: number; completion: number; total: number } | null;
    timestamp: string;
    context_docs?: Array<{ content: string; source?: string }> | null;
    tool_outputs?: any[] | null;
}
interface Capability { id: string; token: string }
interface ChatContextType {
    messages: Message[];
    sessionId: string | null;
    documentCount: number;
    isLoading: boolean;
    isTyping: boolean;
    error: string | null;
    sendMessage: (message: string, useRag?: boolean) => Promise<void>;
    uploadDocument: (file: File) => Promise<{ chunkCount: number; filename: string }>;
    submitFeedback: (messageId: number, rating: number, tags?: string[]) => Promise<void>;
    loadHistory: (sessionId: string) => Promise<void>;
    clearChat: () => Promise<void>;
}
const ChatContext = createContext<ChatContextType | null>(null);
export const useChatContext = () => {
    const context = useContext(ChatContext);
    if (!context) throw new Error('useChatContext must be used within a ChatProvider');
    return context;
};
const headers = (session: Capability) => ({ Authorization: `Bearer ${session.token}` });
const messageFor = (err: unknown, fallback: string) =>
    axios.isAxiosError(err) && typeof err.response?.data?.detail === 'string' ? err.response.data.detail : fallback;

export const ChatProvider: React.FC<{children:React.ReactNode}> = ({ children }) => {
    const [messages,setMessages] = useState<Message[]>([]);
    const [sessionId,setSessionId] = useState<string|null>(null);
    const [documentCount,setDocumentCount] = useState(0);
    const [isLoading,setIsLoading] = useState(false);
    const [isTyping,setIsTyping] = useState(false);
    const [error,setError] = useState<string|null>(null);
    // Capability stays in the mounted tab only, never localStorage or a URL.
    const cap = useRef<Capability|null>(null);
    const epoch = useRef(0);
    const busy = useRef(false);
    const pending = useRef<{key:string; id:string}|null>(null);

    const ensure = useCallback(async (generation:number):Promise<Capability> => {
        if (cap.current) return cap.current;
        const {data}=await axios.post(`${API_BASE_URL}/sessions`);
        const session={id:data.session_id,token:data.session_token};
        if (epoch.current!==generation) {
            void axios.delete(`${API_BASE_URL}/sessions/${session.id}`,{headers:headers(session)}).catch(()=>{});
            throw Error('Session cleared');
        }
        cap.current=session;setSessionId(session.id);return session;
    },[]);

    const sendMessage = useCallback(async (text:string,useRag=true) => {
        if (busy.current) return;
        text=text.trim();
        if (!text || text.length>4000) {setError('Enter a message of 1–4000 characters');return;}
        const generation=epoch.current;
        busy.current=true;setIsLoading(true);setIsTyping(true);setError(null);
        try {
            const session=await ensure(generation);
            if (epoch.current!==generation) return;
            const key=JSON.stringify([session.id,text,useRag]);
            if (pending.current?.key!==key) pending.current={key,id:crypto.randomUUID()};
            const {data}=await axios.post(`${API_BASE_URL}/chat`,{
                session_id:session.id,message:text,use_rag:useRag,request_id:pending.current.id,
            },{headers:headers(session)});
            if (epoch.current!==generation) return;
            // Server is the source of retained history and stable message IDs.
            const history=await axios.get(`${API_BASE_URL}/history/${session.id}`,{headers:headers(session)});
            if (epoch.current!==generation) return;
            setMessages(history.data.messages);
            pending.current=null;
            if (!history.data.messages.some((m:Message)=>m.id===data.message_id))
                setError('Response is no longer retained; start a new turn.');
        } catch (err) {
            if (epoch.current===generation) setError(messageFor(err,'Failed to send message. Retry the same input or start a new chat.'));
        } finally {
            if (epoch.current===generation) {busy.current=false;setIsLoading(false);setIsTyping(false);}
        }
    },[ensure]);

    const uploadDocument = useCallback(async (file:File) => {
        if (busy.current) throw Error('Another session request is in progress');
        if (!file.size || file.size>40000) throw Error('Choose a UTF-8 text file up to 40,000 bytes');
        const generation=epoch.current;
        busy.current=true;setIsLoading(true);setError(null);
        try {
            const session=await ensure(generation);
            if (epoch.current!==generation) throw Error("Session cleared");
            const body=new FormData();
            body.append('session_id',session.id);body.append('file',file);
            const {data}=await axios.post(`${API_BASE_URL}/upload`,body,{headers:headers(session)});
            if (epoch.current!==generation) throw Error('Session cleared');
            if (!data.replayed) setDocumentCount(n=>n+1);
            return {chunkCount:data.chunk_count,filename:data.filename};
        } catch (err) {
            if (epoch.current===generation) setError(messageFor(err,'Failed to index document'));
            throw err;
        } finally {
            if (epoch.current===generation) {busy.current=false;setIsLoading(false);}
        }
    },[ensure]);

    const submitFeedback=useCallback(async (messageId:number,rating:number,tags?:string[]) => {
        const session=cap.current;
        if (!session) throw Error('No active session');
        await axios.post(`${API_BASE_URL}/feedback`,{session_id:session.id,message_id:messageId,rating,tags:tags??[]},
            {headers:headers(session)});
    },[]);

    const loadHistory=useCallback(async (sid:string) => {
        const session=cap.current;
        if (busy.current || !session || session.id!==sid) {setError('Session unavailable in this tab');return;}
        const generation=epoch.current;
        busy.current=true;setIsLoading(true);setError(null);
        try {
            const {data}=await axios.get(`${API_BASE_URL}/history/${sid}`,{headers:headers(session)});
            if (epoch.current===generation) setMessages(data.messages);
        } catch (err) {
            if (epoch.current===generation) setError(messageFor(err,'Failed to load history'));
        } finally {
            if (epoch.current===generation) {busy.current=false;setIsLoading(false);}
        }
    },[]);

    const clearChat=useCallback(async()=>{
        const old=cap.current;
        const generation=++epoch.current;
        cap.current=null;pending.current=null;busy.current=false;
        setMessages([]);setSessionId(null);setDocumentCount(0);setError(null);setIsLoading(false);setIsTyping(false);
        if (old) {
            try { await axios.delete(`${API_BASE_URL}/sessions/${old.id}`,{headers:headers(old)}); }
            catch (err) { if (epoch.current===generation && !(axios.isAxiosError(err) && err.response?.status===404)) setError('Previous session could not be cleared on the server; it expires automatically.'); }
        }
    },[]);
    return <ChatContext.Provider value={{messages,sessionId,documentCount,isLoading,isTyping,error,sendMessage,uploadDocument,submitFeedback,loadHistory,clearChat}}>{children}</ChatContext.Provider>;
};
export default ChatContext;
