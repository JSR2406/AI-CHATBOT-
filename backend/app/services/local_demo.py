"""Bounded ephemeral session store for the explicitly local chatbot demo.

No remote SDKs, database connection, embeddings or external tools.
"""
from collections import OrderedDict
from dataclasses import dataclass, field
from datetime import datetime, timezone
from hashlib import sha256
import re
import secrets
from threading import RLock
from time import monotonic
from uuid import uuid4

TTL_SECONDS = 30 * 60
MAX_SESSIONS = 64
MAX_HISTORY = 24
MAX_HISTORY_CHARS = 24_000
MAX_DOCS = 3
MAX_FILE_BYTES = 40_000
MAX_CONTEXT_CHUNKS = 3
MAX_REQUESTS_PER_MINUTE = 30
MAX_MESSAGE_CHARS = 4000

class ApiError(Exception):
    def __init__(self, status, code, message):
        super().__init__(message)
        self.status, self.code, self.message = status, code, message

def utc():
    return datetime.now(timezone.utc).isoformat()

def token_hash(token):
    return sha256(token.encode("utf-8")).hexdigest()

def terms(text):
    stop = {"the","a","an","is","to","for","of","in","and","or","what","when","where","how","can","you","me","please","was","it","about","tell","this","that","are","my"}
    return {w for w in re.findall(r"\w+",text.casefold()) if len(w)>2 and w not in stop}

@dataclass
class DemoSession:
    id: str
    digest: str
    created_at: str
    last_seen: float
    messages: list = field(default_factory=list)
    documents: list = field(default_factory=list)
    feedback: dict = field(default_factory=dict)
    replays: OrderedDict = field(default_factory=OrderedDict)
    request_times: list = field(default_factory=list)
    next_id: int = 1
    history_truncated: bool = False

class LocalDemoStore:
    def __init__(self, clock=monotonic):
        self.clock = clock
        self.lock = RLock()
        self.sessions = {}

    def _purge(self):
        now = self.clock()
        for sid in list(self.sessions):
            if now - self.sessions[sid].last_seen >= TTL_SECONDS:
                del self.sessions[sid]

    def create(self):
        with self.lock:
            self._purge()
            if len(self.sessions) >= MAX_SESSIONS:
                raise ApiError(429,"session_capacity","Local demo session capacity reached; retry later")
            token = secrets.token_urlsafe(32)
            sid = "sess_" + uuid4().hex
            self.sessions[sid] = DemoSession(sid,token_hash(token),utc(),self.clock())
            return {"session_id":sid,"session_token":token,"mode":"local_demo","expires_after_idle_seconds":TTL_SECONDS}

    def _authorized(self, sid, token, *, rate=False):
        self._purge()
        if not token:
            raise ApiError(401,"session_token_required","Session capability required")
        s = self.sessions.get(sid)
        if (not s or not isinstance(token,str) or len(token)>128
                or not secrets.compare_digest(s.digest,token_hash(token))):
            raise ApiError(404,"session_unavailable","Session unavailable or expired")
        now = self.clock()
        if rate:
            s.request_times = [t for t in s.request_times if now-t<60]
            if len(s.request_times)>=MAX_REQUESTS_PER_MINUTE:
                raise ApiError(429,"session_rate_limit","Local demo session request limit reached")
            s.request_times.append(now)
        s.last_seen = now
        return s

    def close(self,sid,token):
        with self.lock:
            s=self._authorized(sid,token)
            del self.sessions[s.id]
            return {"status":"cleared","mode":"local_demo"}

    def _answer(self,s,message,use_rag):
        query = message.casefold().strip().rstrip("?!")
        if query in {"what was my previous message","repeat my last message","what did i just say","previous message"}:
            prior = next((row["text"] for row in reversed(s.messages) if row["role"]=="user"),None)
            if prior:
                return "Previous retained user message: "+prior[:1200]+(" … [preview limited]" if len(prior)>1200 else ""),[]
            return "There is no previous retained user message in this session.",[]
        if query in {"help","what can you help me with","how does this work"}:
            return ("Local demo: I can show matching excerpts from your session's uploaded text files and recall your previous retained user message. "
                    "No remote model, voice, image, video, web or external tools are connected."),[]
        if use_rag:
            query_terms = terms(message)
            scored = []
            for doc in s.documents:
                for i, chunk in enumerate(doc["chunks"]):
                    overlap = len(query_terms & terms(chunk))
                    if overlap:
                        scored.append((overlap,doc["id"],i,doc["filename"],chunk))
            scored.sort(key=lambda row:(-row[0],row[1],row[2]))
            context = [{"content":chunk,"source":filename,"metadata":{"chunk":i+1,"method":"lexical_overlap"}}
                       for _,_,i,filename,chunk in scored[:MAX_CONTEXT_CHUNKS]]
            if context:
                answer = "Matching excerpts from your uploaded text (not a verified answer):\n\n" + "\n\n".join(
                    f"[{d['source']}, chunk {d['metadata']['chunk']}] {d['content']}" for d in context)
                return answer,context
        return ("Local demo: no matching session evidence was found. Upload a text document, ask about its wording, "
                "or ask for your previous message. Remote AI and external tools are disabled."),[]

    def _append(self,s,role,text,context=None):
        row = {"id":s.next_id,"role":role,"text":text,"timestamp":utc()}
        s.next_id += 1
        if context:
            row["context_docs"]=context
        s.messages.append(row)
        return row

    def _trim(self,s):
        while len(s.messages)>MAX_HISTORY or sum(len(m["text"]) for m in s.messages)>MAX_HISTORY_CHARS:
            del s.messages[:2]
            s.history_truncated=True
        keep={m["id"] for m in s.messages}
        s.feedback={k:v for k,v in s.feedback.items() if k in keep}
        for k in list(s.replays):
            if s.replays[k][1]["message_id"] not in keep:
                del s.replays[k]

    def chat(self,sid,token,message,use_rag,request_id=None):
        if not isinstance(message,str) or not message.strip() or len(message)>MAX_MESSAGE_CHARS:
            raise ApiError(422,"invalid_message","Message must contain 1–4000 characters")
        with self.lock:
            s=self._authorized(sid,token,rate=True)
            signature=sha256((str(use_rag)+"\0"+message).encode()).hexdigest()
            if request_id and request_id in s.replays:
                previous,result=s.replays[request_id]
                if previous!=signature:
                    raise ApiError(409,"request_id_conflict","Request ID was already used for different input")
                return {**result,"replayed":True}
            started=monotonic()
            answer,context=self._answer(s,message,use_rag)
            user=self._append(s,"user",message)
            assistant=self._append(s,"assistant",answer,context)
            self._trim(s)
            result={"session_id":sid,"user_message_id":user["id"],"message_id":assistant["id"],
                    "answer":answer,"context_docs":context,"tool_outputs":[],
                    "sentiment":None,"tokens":None,"latency_ms":int((monotonic()-started)*1000),
                    "mode":"local_demo","replayed":False}
            if request_id:
                s.replays[request_id]=(signature,result)
                while len(s.replays)>MAX_HISTORY//2:s.replays.popitem(last=False)
            return result

    def upload(self,sid,token,filename,content):
        with self.lock:
            s=self._authorized(sid,token,rate=True)
            if not isinstance(filename,str):
                raise ApiError(422,"invalid_filename","Provide a supported text filename")
            # Do not accept path fragments/control characters.
            if (not 1<=len(filename)<=120 or "/" in filename or "\\" in filename
                    or any(ord(c)<32 for c in filename) or not filename.casefold().endswith((".txt",".md",".csv",".text"))):
                raise ApiError(422,"invalid_filename","Only simple .txt, .md or .csv filenames are supported")
            if not content or len(content)>MAX_FILE_BYTES:
                raise ApiError(413,"file_size","Text file must contain 1–40000 bytes")
            try:
                text=content.decode("utf-8")
            except UnicodeDecodeError:
                raise ApiError(422,"invalid_encoding","Upload a UTF-8 text file") from None
            if not text.strip() or "\x00" in text:
                raise ApiError(422,"invalid_document","Document contains no supported text")
            digest=sha256(content).hexdigest()
            previous=next((d for d in s.documents if d["hash"]==digest),None)
            if previous:
                return {"document_id":previous["id"],"filename":previous["filename"],"chunk_count":len(previous["chunks"]),
                        "message":"Already indexed in this session","mode":"local_demo","replayed":True}
            if len(s.documents)>=MAX_DOCS:
                raise ApiError(429,"document_capacity","Maximum three documents per session")
            chunks=[text[i:i+600].strip() for i in range(0,len(text),520)]
            chunks=[c for c in chunks if c]
            doc={"id":s.next_id,"filename":filename,"hash":digest,"chunks":chunks,"created_at":utc()}
            s.next_id+=1
            s.documents.append(doc)
            return {"document_id":doc["id"],"filename":filename,"chunk_count":len(chunks),
                    "message":"Indexed for local session-only search","mode":"local_demo","replayed":False}

    def history(self,sid,token,limit,offset):
        with self.lock:
            s=self._authorized(sid,token,rate=True)
            return {"session_id":sid,"messages":[dict(m) for m in s.messages[offset:offset+limit]],
                    "total_count":len(s.messages),"history_truncated":s.history_truncated,"mode":"local_demo"}

    def list_one(self,sid,token):
        with self.lock:
            s=self._authorized(sid,token,rate=True)
            return {"sessions":[{"session_id":sid,"created_at":s.created_at,"title":None,"message_count":len(s.messages)}],
                    "mode":"local_demo"}

    def documents(self,sid,token):
        with self.lock:
            s=self._authorized(sid,token,rate=True)
            return {"documents":[{"id":d["id"],"filename":d["filename"],"chunk_count":len(d["chunks"]),"created_at":d["created_at"]}
                                 for d in s.documents],"mode":"local_demo"}

    def rate_message(self,sid,token,message_id,rating,tags,comment):
        with self.lock:
            s=self._authorized(sid,token,rate=True)
            if not any(m["id"]==message_id and m["role"]=="assistant" for m in s.messages):
                raise ApiError(404,"message_unavailable","Assistant message unavailable in this session")
            entry={"id":message_id,"message_id":message_id,"rating":rating,"tags":tags,"created_at":utc(),"comment":comment}
            s.feedback[message_id]=entry
            return {k:v for k,v in entry.items() if k!="comment"}

local_store=LocalDemoStore()
