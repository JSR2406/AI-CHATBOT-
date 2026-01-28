
from app.services.tools import tools_service
import asyncio
import os

# Mock settings just to test the logic flow
os.environ["OPENAI_API_KEY"] = "dummy-key-for-test"

async def test_tools():
    print("Testing Image Generation Tool...")
    result = await tools_service.generate_image("A futuristic city on Mars")
    print(f"Image Result: {result}")
    
    print("\nTesting Video Generation Tool...")
    result = await tools_service.generate_video("A robot dancing")
    print(f"Video Result: {result}")

if __name__ == "__main__":
    asyncio.run(test_tools())
