"""
Voice Chat Service - Speech-to-Text and Text-to-Speech using OpenAI.
"""

import io
import base64
from typing import Optional, Tuple
from pathlib import Path
import tempfile

from openai import OpenAI

from app.core.config import settings


class VoiceService:
    """Service for speech-to-text and text-to-speech operations."""
    
    def __init__(self):
        """Initialize the voice service with OpenAI client."""
        self._client = None
    
    @property
    def client(self) -> OpenAI:
        """Lazy-load OpenAI client."""
        if self._client is None:
            self._client = OpenAI(api_key=settings.openai_api_key)
        return self._client
    
    async def speech_to_text(
        self, 
        audio_data: bytes, 
        filename: str = "audio.webm",
        language: Optional[str] = None
    ) -> Tuple[str, float]:
        """
        Transcribe audio to text using OpenAI Whisper.
        
        Args:
            audio_data: Audio file bytes
            filename: Original filename (for format detection)
            language: Optional language hint (ISO 639-1 code)
            
        Returns:
            Tuple of (transcribed_text, confidence_score)
        """
        # Create a temporary file for the audio
        suffix = Path(filename).suffix or ".webm"
        
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temp_file:
            temp_file.write(audio_data)
            temp_path = temp_file.name
        
        try:
            with open(temp_path, "rb") as audio_file:
                # Use Whisper for transcription
                transcription = self.client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    language=language,
                    response_format="verbose_json"
                )
            
            # Extract text and confidence
            text = transcription.text
            # Whisper doesn't provide confidence scores directly, 
            # so we estimate based on response
            confidence = 0.95 if text else 0.0
            
            return text, confidence
            
        finally:
            # Clean up temp file
            Path(temp_path).unlink(missing_ok=True)
    
    async def text_to_speech(
        self, 
        text: str, 
        voice: str = "alloy",
        speed: float = 1.0
    ) -> bytes:
        """
        Convert text to speech using OpenAI TTS.
        
        Args:
            text: Text to convert to speech
            voice: Voice to use (alloy, echo, fable, onyx, nova, shimmer)
            speed: Speech speed (0.25 to 4.0)
            
        Returns:
            Audio data as bytes (MP3 format)
        """
        # Validate voice
        valid_voices = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"]
        if voice not in valid_voices:
            voice = "alloy"
        
        # Clamp speed to valid range
        speed = max(0.25, min(4.0, speed))
        
        response = self.client.audio.speech.create(
            model="tts-1",
            voice=voice,
            input=text,
            speed=speed,
            response_format="mp3"
        )
        
        # Get audio bytes
        audio_bytes = response.content
        return audio_bytes
    
    async def text_to_speech_base64(
        self, 
        text: str, 
        voice: str = "alloy",
        speed: float = 1.0
    ) -> str:
        """
        Convert text to speech and return as base64-encoded string.
        
        Args:
            text: Text to convert to speech
            voice: Voice to use
            speed: Speech speed
            
        Returns:
            Base64-encoded audio data
        """
        audio_bytes = await self.text_to_speech(text, voice, speed)
        return base64.b64encode(audio_bytes).decode("utf-8")


# Global voice service instance
voice_service = VoiceService()
