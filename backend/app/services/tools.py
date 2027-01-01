"""Legacy external tools are intentionally unavailable in the isolated demo."""
class ToolsService:
    async def get_weather(self, location):
        return {"error":"external_tools_disabled"}
    async def get_market_data(self, symbol):
        return {"error":"external_tools_disabled"}
    async def generate_image(self, prompt):
        return {"error":"external_tools_disabled"}
    async def generate_video(self, prompt):
        return {"error":"external_tools_disabled"}

tools_service=ToolsService()
