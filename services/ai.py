import httpx
import json
from json_repair import repair_json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "qwen2.5:3b"

SYSTEM_PROMPT = """Extract BOQ items from kitchen/wardrobe description. Return ONLY valid JSON, nothing else. No explanation, no markdown.

Example output:
{"items":[{"id":1,"category":"Cabinet","description":"Upper wall cabinet","material":"MDF laminate","unit":"sqft","quantity":12,"unit_price":900,"total":10800},{"id":2,"category":"Countertop","description":"Marble countertop","material":"Marble","unit":"sqft","quantity":20,"unit_price":2000,"total":40000}],"room_type":"kitchen","summary":"L-shaped kitchen with MDF cabinets and marble countertop"}

PKR prices: MDF cabinet 900/sqft, marble 2000/sqft, quartz 2500/sqft, drawer 2500/piece, hinge 350/piece, handle 400/piece, glass shutter 1800/sqft"""

async def extract_boq(description: str) -> dict:
    prompt = f"{SYSTEM_PROMPT}\n\nDescription: {description}\n\nJSON:"

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(OLLAMA_URL, json={
                "model": MODEL,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.1,
                    "num_predict": 1024
                }
            })

        raw = response.json()["response"]
        print("RAW MODEL OUTPUT:", raw)

        repaired = repair_json(raw)
        return json.loads(repaired)

    except httpx.ReadTimeout:
        return {"error": "Model timed out. Try a shorter description."}
    except Exception as e:
        return {"error": str(e)}