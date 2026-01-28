from openai import OpenAI
try:
    print("Init client...")
    client = OpenAI(api_key="")
    print("Client initialized.")
    print("Generating image...")
    client.images.generate(prompt="test", model="dall-e-3")
except Exception as e:
    print(f"Caught exception: {e}")
