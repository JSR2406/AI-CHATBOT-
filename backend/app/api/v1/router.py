"""
API v1 Router - Chat, Upload, Feedback, and History endpoints.
"""

import uuid
import time
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.db_models import Session as DBSession, Message, Feedback, Document
from app.models.schemas import (
    ChatRequest, ChatResponse, ContextDocument,
    FeedbackRequest, FeedbackResponse,
    DocumentUploadResponse,
    HistoryResponse, MessageResponse
)
from app.services.rag import rag_service
from app.services.sentiment import sentiment_service


router = APIRouter(prefix="/api/v1", tags=["v1"])


def get_or_create_session(db: Session, session_id: Optional[str] = None) -> DBSession:
    """Get existing session or create a new one."""
    if session_id:
        db_session = db.query(DBSession).filter(DBSession.session_key == session_id).first()
        if db_session:
            return db_session
    
    # Create new session
    new_session = DBSession(
        session_key=f"sess_{uuid.uuid4().hex[:12]}",
        is_active=True
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    """
    Chat endpoint with dynamic tool calling and RAG support.
    """
    start_time = time.time()
    
    # Get or create session
    db_session = get_or_create_session(db, request.session_id)
    
    # Analyze user message sentiment
    user_sentiment = sentiment_service.analyze(request.message)
    
    # Store user message
    user_message = Message(
        session_id=db_session.id,
        role="user",
        text=request.message,
        sentiment=user_sentiment["sentiment"],
        sentiment_score=user_sentiment["score"]
    )
    db.add(user_message)
    db.commit()
    
    # Generate AI response with tools and RAG
    try:
        result = await rag_service.chat(
            query=request.message, 
            use_rag=request.use_rag
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")
    
    # Analyze AI response sentiment
    ai_sentiment = sentiment_service.analyze(result["answer"])
    
    # Calculate total latency
    total_latency = int((time.time() - start_time) * 1000)
    
    # Store AI message
    ai_message = Message(
        session_id=db_session.id,
        role="assistant",
        text=result["answer"],
        sentiment=ai_sentiment["sentiment"],
        sentiment_score=ai_sentiment["score"],
        latency_ms=total_latency,
        tokens=result.get("tokens"),
        context_docs=result.get("context_docs")
    )
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)
    
    # Prepare context docs response
    context_docs = None
    if result.get("context_docs"):
        context_docs = [
            ContextDocument(
                content=doc["content"],
                source=doc.get("source"),
                score=doc.get("score")
            )
            for doc in result["context_docs"]
        ]
    
    return ChatResponse(
        session_id=db_session.session_key,
        message_id=ai_message.id,
        answer=result["answer"],
        context_docs=context_docs,
        tool_outputs=result.get("tool_outputs"),
        sentiment=ai_sentiment["sentiment"],
        sentiment_score=ai_sentiment["score"],
        latency_ms=total_latency,
        tokens=result.get("tokens")
    )


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload and ingest a document for RAG.
    
    Supports: .txt, .md, .pdf (text extraction)
    """
    # Validate file type
    allowed_extensions = {".txt", ".md", ".text", ".csv"}
    file_ext = "." + file.filename.split(".")[-1].lower() if "." in file.filename else ""
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Read file content
    try:
        content = await file.read()
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="Could not decode file. Ensure it's UTF-8 encoded.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading file: {str(e)}")
    
    if not text.strip():
        raise HTTPException(status_code=400, detail="File is empty")
    
    # Ingest document
    try:
        chunk_count, content_hash = rag_service.ingest_document(
            text=text,
            metadata={"source": file.filename, "type": file_ext}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Document ingestion failed: {str(e)}")
    
    # Store document record
    document = Document(
        filename=file.filename,
        content_hash=content_hash,
        chunk_count=chunk_count,
        metadata={"size_bytes": len(content), "type": file_ext}
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    
    return DocumentUploadResponse(
        document_id=document.id,
        filename=file.filename,
        chunk_count=chunk_count,
        message=f"Successfully ingested {chunk_count} chunks from {file.filename}"
    )


@router.post("/feedback", response_model=FeedbackResponse)
async def submit_feedback(
    request: FeedbackRequest,
    db: Session = Depends(get_db)
):
    """
    Submit feedback for a message.
    """
    # Verify message exists
    message = db.query(Message).filter(Message.id == request.message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    
    # Check if feedback already exists
    existing = db.query(Feedback).filter(Feedback.message_id == request.message_id).first()
    if existing:
        # Update existing feedback
        existing.rating = request.rating
        existing.tags = request.tags
        existing.comment = request.comment
        db.commit()
        db.refresh(existing)
        return FeedbackResponse(
            id=existing.id,
            message_id=existing.message_id,
            rating=existing.rating,
            tags=existing.tags,
            created_at=existing.created_at
        )
    
    # Create new feedback
    feedback = Feedback(
        message_id=request.message_id,
        rating=request.rating,
        tags=request.tags,
        comment=request.comment
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    
    return FeedbackResponse(
        id=feedback.id,
        message_id=feedback.message_id,
        rating=feedback.rating,
        tags=feedback.tags,
        created_at=feedback.created_at
    )


@router.get("/history/{session_id}", response_model=HistoryResponse)
async def get_history(
    session_id: str,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """
    Get chat history for a session.
    """
    # Find session
    db_session = db.query(DBSession).filter(DBSession.session_key == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Get messages
    messages = (
        db.query(Message)
        .filter(Message.session_id == db_session.id)
        .order_by(Message.timestamp.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    
    # Get total count
    total_count = db.query(Message).filter(Message.session_id == db_session.id).count()
    
    return HistoryResponse(
        session_id=session_id,
        messages=[
            MessageResponse(
                id=msg.id,
                role=msg.role,
                text=msg.text,
                sentiment=msg.sentiment,
                latency_ms=msg.latency_ms,
                tokens=msg.tokens,
                timestamp=msg.timestamp
            )
            for msg in messages
        ],
        total_count=total_count
    )


@router.get("/sessions")
async def list_sessions(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """List recent sessions."""
    sessions = (
        db.query(DBSession)
        .filter(DBSession.is_active == True)
        .order_by(DBSession.created_at.desc())
        .limit(limit)
        .all()
    )
    
    return {
        "sessions": [
            {
                "session_id": s.session_key,
                "title": s.title,
                "created_at": s.created_at,
                "message_count": len(s.messages)
            }
            for s in sessions
        ]
    }


@router.get("/documents")
async def list_documents(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """List ingested documents."""
    documents = (
        db.query(Document)
        .order_by(Document.created_at.desc())
        .limit(limit)
        .all()
    )
    
    return {
        "documents": [
            {
                "id": doc.id,
                "filename": doc.filename,
                "chunk_count": doc.chunk_count,
                "created_at": doc.created_at
            }
            for doc in documents
        ]
    }


# ============= Voice Chat Endpoints =============

from app.services.voice import voice_service
from pydantic import BaseModel

class VoiceTranscriptionResponse(BaseModel):
    text: str
    confidence: float

class TextToSpeechRequest(BaseModel):
    text: str
    voice: str = "alloy"
    speed: float = 1.0

class TextToSpeechResponse(BaseModel):
    audio_base64: str
    format: str = "mp3"

class VoiceChatResponse(BaseModel):
    session_id: str
    message_id: int
    transcription: str
    answer: str
    audio_base64: str
    sentiment: Optional[str] = None
    latency_ms: int


@router.post("/voice/transcribe", response_model=VoiceTranscriptionResponse)
async def transcribe_audio(
    audio: UploadFile = File(...),
    language: Optional[str] = None
):
    """
    Transcribe audio to text using OpenAI Whisper.
    
    Accepts audio files (webm, wav, mp3, m4a, etc.)
    """
    # Validate file type
    allowed_extensions = {".webm", ".wav", ".mp3", ".m4a", ".ogg", ".flac"}
    filename = audio.filename or "audio.webm"
    file_ext = "." + filename.split(".")[-1].lower() if "." in filename else ".webm"
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Read audio data
    audio_data = await audio.read()
    
    if len(audio_data) == 0:
        raise HTTPException(status_code=400, detail="Audio file is empty")
    
    # Transcribe
    try:
        text, confidence = await voice_service.speech_to_text(
            audio_data=audio_data,
            filename=filename,
            language=language
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")
    
    return VoiceTranscriptionResponse(text=text, confidence=confidence)


@router.post("/voice/synthesize", response_model=TextToSpeechResponse)
async def synthesize_speech(request: TextToSpeechRequest):
    """
    Convert text to speech using OpenAI TTS.
    
    Available voices: alloy, echo, fable, onyx, nova, shimmer
    Speed range: 0.25 to 4.0
    """
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    if len(request.text) > 4096:
        raise HTTPException(status_code=400, detail="Text exceeds maximum length of 4096 characters")
    
    try:
        audio_base64 = await voice_service.text_to_speech_base64(
            text=request.text,
            voice=request.voice,
            speed=request.speed
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Speech synthesis failed: {str(e)}")
    
    return TextToSpeechResponse(audio_base64=audio_base64)


@router.post("/voice/chat", response_model=VoiceChatResponse)
async def voice_chat(
    audio: UploadFile = File(...),
    session_id: Optional[str] = None,
    use_rag: bool = True,
    voice: str = "alloy",
    speed: float = 1.0,
    db: Session = Depends(get_db)
):
    """
    Complete voice chat flow:
    1. Transcribe audio to text
    2. Process through chat AI (with optional RAG)
    3. Convert response to speech
    4. Return both text and audio
    """
    start_time = time.time()
    
    # Step 1: Transcribe audio
    audio_data = await audio.read()
    filename = audio.filename or "audio.webm"
    
    try:
        transcription, _ = await voice_service.speech_to_text(
            audio_data=audio_data,
            filename=filename
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")
    
    if not transcription.strip():
        raise HTTPException(status_code=400, detail="Could not transcribe audio. Please try again.")
    
    # Step 2: Get or create session
    db_session = get_or_create_session(db, session_id)
    
    # Analyze sentiment
    user_sentiment = sentiment_service.analyze(transcription)
    
    # Store user message
    user_message = Message(
        session_id=db_session.id,
        role="user",
        text=transcription,
        sentiment=user_sentiment["sentiment"],
        sentiment_score=user_sentiment["score"]
    )
    db.add(user_message)
    db.commit()
    
    # Generate AI response with tools and RAG
    try:
        result = await rag_service.chat(
            query=transcription, 
            use_rag=use_rag
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")
    
    answer_text = result["answer"]
    
    # Analyze AI sentiment
    ai_sentiment = sentiment_service.analyze(answer_text)
    
    # Store AI message
    total_latency = int((time.time() - start_time) * 1000)
    ai_message = Message(
        session_id=db_session.id,
        role="assistant",
        text=answer_text,
        sentiment=ai_sentiment["sentiment"],
        sentiment_score=ai_sentiment["score"],
        latency_ms=total_latency,
        tokens=result.get("tokens"),
        context_docs=result.get("context_docs")
    )
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)
    
    # Step 3: Convert response to speech
    try:
        audio_base64 = await voice_service.text_to_speech_base64(
            text=answer_text,
            voice=voice,
            speed=speed
        )
    except Exception as e:
        # If TTS fails, return without audio
        audio_base64 = ""
    
    return VoiceChatResponse(
        session_id=db_session.session_key,
        message_id=ai_message.id,
        transcription=transcription,
        answer=answer_text,
        audio_base64=audio_base64,
        sentiment=ai_sentiment["sentiment"],
        latency_ms=int((time.time() - start_time) * 1000)
    )
