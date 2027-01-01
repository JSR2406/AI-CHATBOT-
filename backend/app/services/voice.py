"""Legacy voice service fail-closed: no recordings, temporary files or provider calls."""
class VoiceService:
    async def speech_to_text(self,*args,**kwargs):
        raise RuntimeError("External voice service disabled")
    async def text_to_speech(self,*args,**kwargs):
        raise RuntimeError("External voice service disabled")
    async def text_to_speech_base64(self,*args,**kwargs):
        raise RuntimeError("External voice service disabled")

voice_service=VoiceService()
