"""Local/demo FastAPI app. No DB startup, remote SDK or provider dependency."""
from fastapi import FastAPI, Request
from starlette.exceptions import HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.api.v1.router import router
from app.services.local_demo import ApiError

MAX_REQUEST_BYTES=65_536

def error_response(status,code,message):
    return JSONResponse({"error":{"code":code,"message":message},"detail":message},status_code=status,
                        headers={"Cache-Control":"no-store"})

class LocalBodyLimit:
    """Buffer at most 64 KiB before parsers, also for chunked requests."""
    def __init__(self,app):
        self.app=app
    async def __call__(self,scope,receive,send):
        if scope["type"]!="http" or not scope.get("path","").startswith("/api/v1"):
            await self.app(scope,receive,send);return
        if scope.get("path","").startswith("/api/v1/voice/"):
            await error_response(503,"feature_disabled","Voice and external AI tools are disabled in the local demo")(scope,receive,send)
            return
        values=[v for k,v in scope.get("headers",[]) if k==b"content-length"]
        if values:
            try:
                if len(values)!=1 or int(values[0])<0:
                    raise ValueError()
                too_large=int(values[0])>MAX_REQUEST_BYTES
            except (ValueError,TypeError):
                await error_response(400,"invalid_length","Invalid content length")(scope,receive,send);return
            if too_large:
                await error_response(413,"request_too_large","Request exceeds 64 KiB")(scope,receive,send);return
        parts=[]; total=0
        while True:
            message=await receive()
            if message["type"]=="http.disconnect":return
            if message["type"]!="http.request":continue
            data=message.get("body",b"")
            total+=len(data)
            if total>MAX_REQUEST_BYTES:
                await error_response(413,"request_too_large","Request exceeds 64 KiB")(scope,receive,send);return
            if data:parts.append(data)
            if not message.get("more_body",False):break
        body=b"".join(parts)
        sent=False
        async def bounded_receive():
            nonlocal sent
            if not sent:
                sent=True
                return {"type":"http.request","body":body,"more_body":False}
            return await receive()
        async def private_send(message):
            if message["type"]=="http.response.start":
                headers=[(k,v) for k,v in message.get("headers",[]) if k.lower()!=b"cache-control"]
                message={**message,"headers":headers+[(b"cache-control",b"no-store")]}
            await send(message)
        await self.app(scope,bounded_receive,private_send)

app=FastAPI(title=settings.app_name,description="Isolated, ephemeral local text-demo; external providers disabled",
            version="1.1.0",docs_url="/docs",redoc_url="/redoc")
app.add_middleware(LocalBodyLimit)
app.add_middleware(CORSMiddleware,allow_origins=[
    "http://localhost:3000","http://localhost:5173","http://127.0.0.1:3000","http://127.0.0.1:5173"],
    allow_credentials=False,allow_methods=["GET","POST","DELETE","OPTIONS"],
    allow_headers=["Authorization","Content-Type"])

@app.exception_handler(ApiError)
async def local_error(request:Request,error:ApiError):
    return error_response(error.status,error.code,error.message)

@app.exception_handler(RequestValidationError)
async def invalid_request(request:Request,error:RequestValidationError):
    return error_response(422,"invalid_request","Request fields are invalid or exceed their limits")

@app.exception_handler(HTTPException)
async def http_error(request:Request,error:HTTPException):
    return error_response(error.status_code,"request_failed","Request could not be completed")

@app.exception_handler(Exception)
async def internal_error(request:Request,error:Exception):
    return error_response(500,"internal_error","Local demo request failed")

@app.get("/")
@app.get("/health")
def health():
    enabled=settings.chatbot_mode=="local_demo"
    return {"status":"healthy" if enabled else "disabled","mode":"local_demo" if enabled else "disabled",
            "remote_providers":False,"persistent_storage":False}

app.include_router(router)
