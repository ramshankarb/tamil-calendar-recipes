import os
import json
import re
import urllib.request
import urllib.error

# Event keywords mapping for local fallback parsing
EVENT_KEYWORDS = {
    "amavasai": "Amavasai",
    "amavasya": "Amavasai",
    "ammavaasai": "Amavasai",
    "ammavasai": "Amavasai",
    
    "pournami": "Pournami",
    "purnima": "Pournami",
    "poornima": "Pournami",
    
    "ekadasi": "Ekadasi",
    "ekadashi": "Ekadasi",
    
    "pradosham": "Pradosham",
    "pradosh": "Pradosham",
    
    "krithigai": "Krithigai",
    "krittika": "Krithigai",
    "kiruthigai": "Krithigai",
    
    "shasti": "Shasti",
    "sashti": "Shasti",
    
    "sankatahara": "Sankatahara Chaturthi",
    "chaturthi": "Sankatahara Chaturthi",
    "vinayagar chaturthi": "Sankatahara Chaturthi"
}

def parse_note_locally(text: str) -> dict:
    """
    Robust rule-based regex fallback parser to extract structured recipe data
    from notes when no external LLM API key is available.
    """
    text_lower = text.lower()
    
    # 1. Identify Target Event
    target_event = "Amavasai" # Default fallback
    for kw, event in EVENT_KEYWORDS.items():
        if kw in text_lower:
            target_event = event
            break
            
    # 2. Extract Dish Name
    # Matches patterns like:
    # "prepare [Dish] with"
    # "make [Dish] using"
    # "cook [Dish]"
    # "prepare [Dish] for [Event]"
    # "for [Event], prepare [Dish]"
    dish_name = "Special Dish"
    
    dish_patterns = [
        r"prepare\s+(.*?)\s+with",
        r"prepare\s+(.*?)\s+using",
        r"prepare\s+(.*?)\s+for",
        r"make\s+(.*?)\s+with",
        r"make\s+(.*?)\s+using",
        r"make\s+(.*?)\s+for",
        r"cook\s+(.*?)\s+with",
        r"prepare\s+(.+)$",
        r"make\s+(.+)$",
        r"cook\s+(.+)$"
    ]
    
    # Try to find a match for the dish name
    for pattern in dish_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            potential_dish = match.group(1).strip()
            # Clean up trailing punctuation or helper words
            potential_dish = re.sub(r'^(a|an|the)\s+', '', potential_dish, flags=re.IGNORECASE)
            potential_dish = potential_dish.split(" for ")[0].split(" on ")[0].split(",")[0].strip()
            if potential_dish and len(potential_dish) < 40:
                dish_name = potential_dish.title()
                break
                
    # If the dish name was matched to the event, clean it
    if dish_name.lower() in EVENT_KEYWORDS:
        dish_name = "Special Festival Meal"

    # 3. Extract Ingredients
    ingredients = []
    # Find text after "ingredients", "with", "using", "include"
    ing_match = re.search(r"(?:ingredients|with|using|includes|include)\s+(.+)$", text, re.IGNORECASE)
    if ing_match:
        ing_text = ing_match.group(1).strip()
        # Clean prefix if it captured redundant keywords like "ingredients " or similar
        ing_text = re.sub(r'^(ingredients|with|using|includes|include)\s+', '', ing_text, flags=re.IGNORECASE)
        # Split by commas, "and", or "with"
        parts = re.split(r",|\band\b", ing_text, flags=re.IGNORECASE)
        for part in parts:
            cleaned = part.strip().strip(".!").title()
            if cleaned and len(cleaned) < 30:
                ingredients.append(cleaned)
                
    # Fallback ingredients if empty
    if not ingredients:
        ingredients = ["Rice", "Spices", "Vegetables"]

    # 4. Instructions
    instructions = f"Prepare {dish_name} traditionally for {target_event}."
    
    return {
        "target_event": target_event,
        "dish_name": dish_name,
        "ingredients": ingredients,
        "instructions": instructions,
        "recurrence": "all"
    }

def parse_note_with_llm(text: str) -> dict:
    """
    Parses recipe notes using Google Gemini 1.5 Flash API via direct REST calls.
    Falls back to parse_note_locally if key is not configured.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return parse_note_locally(text)
        
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    
    prompt = f"""
    You are an expert Tamil culinary assistant and system parser.
    Extract structured recipe and calendar rule data from the following text note.
    
    Text Note: "{text}"
    
    You must output a JSON object adhering exactly to this structure:
    {{
      "target_event": "Amavasai" | "Pournami" | "Ekadasi" | "Pradosham" | "Krithigai" | "Shasti" | "Sankatahara Chaturthi",
      "dish_name": "Title of the Dish",
      "ingredients": ["ingredient 1", "ingredient 2", ...],
      "instructions": "Step by step details if present, otherwise summarize cooking info",
      "recurrence": "all"
    }}
    
    Ensure "target_event" is mapped to the nearest match from the list of allowed events:
    - Amavasai
    - Pournami
    - Ekadasi
    - Pradosham
    - Krithigai
    - Shasti
    - Sankatahara Chaturthi
    
    Return ONLY valid, minified JSON. Do not include markdown code block formatting (like ```json).
    """
    
    payload = {
        "contents": [{
            "parts": [{
                "text": prompt
            }]
        }],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    }
    
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            content_text = res_data["candidates"][0]["content"]["parts"][0]["text"].strip()
            return json.loads(content_text)
    except Exception as e:
        print(f"LLM Parsing failed ({e}), falling back to local regex parser.")
        return parse_note_locally(text)
