import { useState, useRef, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = '/api/v1';

interface VoiceChatResult {
    sessionId: string;
    messageId: number;
    transcription: string;
    answer: string;
    audioBase64: string;
    sentiment: string | null;
    latencyMs: number;
}

interface UseVoiceChatOptions {
    voice?: string;
    speed?: number;
    useRag?: boolean;
    sessionId?: string | null;
    onTranscriptionStart?: () => void;
    onTranscriptionComplete?: (text: string) => void;
    onResponseStart?: () => void;
    onResponseComplete?: (result: VoiceChatResult) => void;
    onError?: (error: string) => void;
}

export function useVoiceChat(options: UseVoiceChatOptions = {}) {
    const {
        voice = 'alloy',
        speed = 1.0,
        useRag = true,
        sessionId = null,
        onTranscriptionStart,
        onTranscriptionComplete,
        onResponseStart,
        onResponseComplete,
        onError,
    } = options;

    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [transcription, setTranscription] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

    // Start recording
    const startRecording = useCallback(async () => {
        try {
            setError(null);
            setTranscription(null);

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    sampleRate: 16000,
                }
            });

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported('audio/webm')
                    ? 'audio/webm'
                    : 'audio/mp4',
            });

            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());

                // Process the recording
                const audioBlob = new Blob(audioChunksRef.current, {
                    type: mediaRecorder.mimeType
                });

                await processVoiceChat(audioBlob);
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsRecording(true);

        } catch (err: any) {
            const errorMsg = err.message || 'Failed to access microphone';
            setError(errorMsg);
            onError?.(errorMsg);
        }
    }, [onError]);

    // Stop recording
    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    }, [isRecording]);

    // Process voice chat
    const processVoiceChat = useCallback(async (audioBlob: Blob) => {
        setIsProcessing(true);
        onTranscriptionStart?.();

        try {
            // Create form data
            const formData = new FormData();
            const extension = audioBlob.type.includes('webm') ? 'webm' : 'mp4';
            formData.append('audio', audioBlob, `recording.${extension}`);
            if (sessionId) {
                formData.append('session_id', sessionId);
            }
            formData.append('use_rag', String(useRag));
            formData.append('voice', voice);
            formData.append('speed', String(speed));

            // Send to backend
            const response = await axios.post<{
                session_id: string;
                message_id: number;
                transcription: string;
                answer: string;
                audio_base64: string;
                sentiment: string | null;
                latency_ms: number;
            }>(`${API_BASE_URL}/voice/chat`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const result: VoiceChatResult = {
                sessionId: response.data.session_id,
                messageId: response.data.message_id,
                transcription: response.data.transcription,
                answer: response.data.answer,
                audioBase64: response.data.audio_base64,
                sentiment: response.data.sentiment,
                latencyMs: response.data.latency_ms,
            };

            setTranscription(result.transcription);
            onTranscriptionComplete?.(result.transcription);
            onResponseStart?.();

            // Play audio response
            if (result.audioBase64) {
                await playAudioResponse(result.audioBase64);
            }

            onResponseComplete?.(result);
            return result;

        } catch (err: any) {
            const errorMsg = err.response?.data?.detail || 'Voice chat failed';
            setError(errorMsg);
            onError?.(errorMsg);
        } finally {
            setIsProcessing(false);
        }
    }, [sessionId, useRag, voice, speed, onTranscriptionStart, onTranscriptionComplete, onResponseStart, onResponseComplete, onError]);

    // Play audio response
    const playAudioResponse = useCallback(async (base64Audio: string) => {
        return new Promise<void>((resolve) => {
            try {
                // Create audio element
                const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
                audioPlayerRef.current = audio;

                audio.onplay = () => setIsPlaying(true);
                audio.onended = () => {
                    setIsPlaying(false);
                    resolve();
                };
                audio.onerror = () => {
                    setIsPlaying(false);
                    resolve();
                };

                audio.play();
            } catch (err) {
                setIsPlaying(false);
                resolve();
            }
        });
    }, []);

    // Stop audio playback
    const stopPlayback = useCallback(() => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.pause();
            audioPlayerRef.current.currentTime = 0;
            setIsPlaying(false);
        }
    }, []);

    // Transcribe audio only (without chat)
    const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<string | null> => {
        setIsProcessing(true);

        try {
            const formData = new FormData();
            const extension = audioBlob.type.includes('webm') ? 'webm' : 'mp4';
            formData.append('audio', audioBlob, `recording.${extension}`);

            const response = await axios.post<{ text: string; confidence: number }>(
                `${API_BASE_URL}/voice/transcribe`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            setTranscription(response.data.text);
            return response.data.text;
        } catch (err: any) {
            const errorMsg = err.response?.data?.detail || 'Transcription failed';
            setError(errorMsg);
            return null;
        } finally {
            setIsProcessing(false);
        }
    }, []);

    // Synthesize speech from text
    const synthesizeSpeech = useCallback(async (text: string): Promise<string | null> => {
        setIsProcessing(true);

        try {
            const response = await axios.post<{ audio_base64: string; format: string }>(
                `${API_BASE_URL}/voice/synthesize`,
                { text, voice, speed }
            );

            await playAudioResponse(response.data.audio_base64);
            return response.data.audio_base64;
        } catch (err: any) {
            const errorMsg = err.response?.data?.detail || 'Speech synthesis failed';
            setError(errorMsg);
            return null;
        } finally {
            setIsProcessing(false);
        }
    }, [voice, speed, playAudioResponse]);

    return {
        // State
        isRecording,
        isProcessing,
        isPlaying,
        transcription,
        error,

        // Actions
        startRecording,
        stopRecording,
        stopPlayback,
        transcribeAudio,
        synthesizeSpeech,
        playAudioResponse,

        // Clear
        clearError: () => setError(null),
        clearTranscription: () => setTranscription(null),
    };
}

export default useVoiceChat;
