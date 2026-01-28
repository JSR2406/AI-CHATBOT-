import requests
import json

url = "https://mini-project-ai-backend.vercel.app/api/v1/chat"
payload = {
    "message": "Write a haiku about a robot appearing human, and provide the output strictly as a JSON object with keys 'title', 'haiku', and 'explanation'.",
    "use_rag": False
}
headers = {"Content-Type": "application/json"}

try:
    resp = requests.post(url, json=payload, headers=headers, timeout=30)
    print(f"Status: {resp.status_code}")
    if resp.status_code == 200:
        print(f"Response: {resp.json().get('answer')}")
    else:
        print(f"Error Body: {resp.text}")
except Exception as e:
    print(f"Request failed: {e}")
