
import requests
import json

def test_media():
    base_url = "https://mini-project-ai-backend.vercel.app/api/v1/chat"
    headers = {"Content-Type": "application/json"}
    
    print("Test 1: Image Generation")
    payload = {
        "message": "Generate an image of a red cat.",
        "use_rag": False
    }
    try:
        resp = requests.post(base_url, headers=headers, json=payload, timeout=60)
        print(f"Status: {resp.status_code}")
        try:
            data = resp.json()
            print(f"Response: {data.get('answer')}")
            # Print tool outputs nicely
            tool_outputs = data.get('tool_outputs', [])
            for output in tool_outputs:
                print(f"Tool: {output.get('tool')}")
                print(f"Output: {output.get('output')}")
        except:
             print(f"Raw Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")

    print("\nTest 2: Video Generation")
    payload = {
        "message": "Generate a video of a flying car.",
        "use_rag": False
    }
    try:
        resp = requests.post(base_url, headers=headers, json=payload, timeout=60)
        print(f"Status: {resp.status_code}")
        try:
            data = resp.json()
            print(f"Response: {data.get('answer')}")
            tool_outputs = data.get('tool_outputs', [])
            for output in tool_outputs:
                print(f"Tool: {output.get('tool')}")
                print(f"Output: {output.get('output')}")
        except:
             print(f"Raw Response: {resp.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_media()
