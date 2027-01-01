"""Explicitly isolated local/demo API; remote providers and old storage are disabled."""
from typing import Annotated
from uuid import UUID
from fastapi import APIRouter, Header, Query, UploadFile, File, Form
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from app.core.config import settings
from app.services.local_demo import local_store, ApiError, MAX_FILE_BYTES

router=APIRouter(prefix="/api/v1",tags=["local demo"])
SessionId=Annotated[str,StringConstraints(pattern=r"^sess_[0-9a-f]{32}$")]
Tag=Annotated[str,StringConstraints(strip_whitespace=True,min_length=1,max_length=40)]

class Strict(BaseModel):
    model_config=ConfigDict(extra="forbid")

class ChatRequest(Strict):
    session_id:SessionId|None=None
    message:str=Field(min_length=1,max_length=4000)
    use_rag:bool=True
    request_id:UUID|None=None

class FeedbackRequest(Strict):
    session_id:SessionId
    message_id:int=Field(ge=1)
    rating:int=Field(ge=-1,le=5)
    tags:list[Tag]=Field(default_factory=list,max_length=8)
    comment:str|None=Field(default=None,max_length=1000)

def require_demo():
    if settings.chatbot_mode!="local_demo":
        raise ApiError(503,"mode_disabled","Only the isolated local demo is enabled in this release")

def bearer(header):
    if not header or not header.startswith("Bearer "):
        return None
    return header[7:]

@router.post("/sessions")
def create_session():
    require_demo()
    return local_store.create()

@router.delete("/sessions/{session_id}")
def clear_session(session_id:SessionId,authorization:str|None=Header(default=None)):
    require_demo()
    return local_store.close(session_id,bearer(authorization))

@router.post("/chat")
def chat(request:ChatRequest,authorization:str|None=Header(default=None)):
    require_demo()
    if not request.message.strip():
        raise ApiError(422,"invalid_message","Message must not be blank")
    sid=request.session_id
    token=bearer(authorization)
    created=None
    if sid is None:
        if token:
            raise ApiError(422,"invalid_session","Provide session ID with its capability")
        created=local_store.create()
        sid,token=created["session_id"],created["session_token"]
    result=local_store.chat(sid,token,request.message,request.use_rag,str(request.request_id) if request.request_id else None)
    # Backwards-friendly first-turn creation. Later requests always require
    # the capability header and never return the secret again.
    if created:
        result["session_token"]=created["session_token"]
    return result

@router.post("/upload")
async def upload_document(session_id:Annotated[SessionId,Form()],file:UploadFile=File(...),authorization:str|None=Header(default=None)):
    require_demo()
    try:
        content=await file.read(MAX_FILE_BYTES+1)
        return local_store.upload(session_id,bearer(authorization),file.filename,content)
    finally:
        await file.close()

@router.post("/feedback")
def feedback(request:FeedbackRequest,authorization:str|None=Header(default=None)):
    require_demo()
    if request.rating==0:
        raise ApiError(422,"invalid_rating","Use -1 or 1–5 for feedback")
    return local_store.rate_message(request.session_id,bearer(authorization),request.message_id,request.rating,request.tags,request.comment)

@router.get("/history/{session_id}")
def get_history(session_id:SessionId,limit:int=Query(24,ge=1,le=24),offset:int=Query(0,ge=0,le=24),authorization:str|None=Header(default=None)):
    require_demo()
    return local_store.history(session_id,bearer(authorization),limit,offset)

@router.get("/sessions")
def list_sessions(session_id:SessionId,authorization:str|None=Header(default=None)):
    require_demo()
    return local_store.list_one(session_id,bearer(authorization))

@router.get("/documents")
def documents(session_id:SessionId,authorization:str|None=Header(default=None)):
    require_demo()
    return local_store.documents(session_id,bearer(authorization))

# No upload/form parsing or provider call for disabled features.
@router.post("/voice/transcribe")
@router.post("/voice/synthesize")
@router.post("/voice/chat")
def disabled_voice():
    raise ApiError(503,"feature_disabled","Voice and external AI tools are disabled in the local demo")
