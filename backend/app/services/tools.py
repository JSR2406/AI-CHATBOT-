"""
Tools Service - External integrations for Weather, Finance, and Media Generation.
"""

import requests
# import yfinance as yf (moved to avoid load error)
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.core.config import settings
from openai import OpenAI

class ToolsService:
    def __init__(self):
        self._client = None
    
    @property
    def client(self) -> OpenAI:
        if self._client is None:
            self._client = OpenAI(api_key=settings.openai_api_key)
        return self._client

    async def get_weather(self, location: str) -> Dict[str, Any]:
        """Fetch weather data for a location."""
        # Using a public/free API (wttr.in) for basic weather without needing a key
        # For a production app, we would use OpenWeatherMap
        try:
            url = f"https://wttr.in/{location}?format=j1"
            response = requests.get(url, timeout=10)
            if response.status_code == 200:
                data = response.json()
                current = data['current_condition'][0]
                return {
                    "location": location,
                    "temperature": current['temp_C'],
                    "condition": current['weatherDesc'][0]['value'],
                    "humidity": current['humidity'],
                    "wind_speed": current['windspeedKmph'],
                    "unit": "Celsius"
                }
            return {"error": f"Could not fetch weather for {location}"}
        except Exception as e:
            return {"error": str(e)}

    async def get_market_data(self, symbol: str) -> Dict[str, Any]:
        """Fetch market data for a symbol (stocks/crypto)."""
        try:
            import yfinance as yf
            ticker = yf.Ticker(symbol)
            info = ticker.fast_info
            history = ticker.history(period="1d")
            
            if history.empty:
                return {"error": f"No data found for symbol {symbol}"}
                
            current_price = history['Close'].iloc[-1]
            prev_close = history['Open'].iloc[-1]
            change = current_price - prev_close
            percent_change = (change / prev_close) * 100
            
            return {
                "symbol": symbol,
                "name": symbol.upper(), # yfinance fast_info sometimes misses longName
                "price": round(float(current_price), 2),
                "currency": "USD",
                "change": round(float(change), 2),
                "percent_change": round(float(percent_change), 2),
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            return {"error": str(e)}

    async def generate_image(self, prompt: str) -> Dict[str, Any]:
        """Generate an image using Pollinations.ai (Free & FAST)."""
        try:
            import urllib.parse
            import random
            
            # Enhance prompt for better quality
            seed = random.randint(1, 10000)
            encoded_prompt = urllib.parse.quote(prompt)
            
            # Pollinations URL pattern
            image_url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?seed={seed}&width=1024&height=1024&nologo=true"
            
            return {
                "type": "image",
                "url": image_url,
                "prompt": prompt,
                "provider": "pollinations.ai"
            }
        except Exception as e:
            return {"error": str(e)}

    async def generate_video(self, prompt: str) -> Dict[str, Any]:
        """Generate a video preview using Pollinations.ai (Free)."""
        try:
            import urllib.parse
            import random
            
            # Enhance prompt to look more cinematic for video preview
            video_prompt = f"cinematic movie scene, 4k, high quality, {prompt}"
            seed = random.randint(1, 10000)
            encoded_prompt = urllib.parse.quote(video_prompt)
            
            # Use wide aspect ratio for video look (16:9) -> 1024x576 approx
            image_url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?seed={seed}&width=1280&height=720&nologo=true"
            
            return {
                "type": "video",
                "url": image_url,
                "prompt": prompt,
                "provider": "Pollinations.ai (Preview)"
            }
        except Exception as e:
            return {"error": str(e)}
tools_service = ToolsService()
