import json
import os
import random

CACHE_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "database", "quiz_cache.json"))

def load_cache():
    if not os.path.exists(CACHE_FILE):
        return {}
    try:
        with open(CACHE_FILE, "r") as f:
            return json.load(f)
    except:
        return {}

def save_cache(cache_data):
    try:
        os.makedirs(os.path.dirname(CACHE_FILE), exist_ok=True)
        with open(CACHE_FILE, "w") as f:
            json.dump(cache_data, f, indent=2)
    except:
        pass

def get_cached_quiz(mode: str, topic: str, difficulty: str, num_questions: int):
    cache = load_cache()
    key = f"{mode.lower()}:{topic.lower().strip()}:{difficulty.lower().strip()}"
    
    if key not in cache:
        # Fallback to any difficulty matching the mode and topic
        prefix = f"{mode.lower()}:{topic.lower().strip()}:"
        fallback_keys = [k for k in cache.keys() if k.startswith(prefix)]
        if fallback_keys:
            key = fallback_keys[0]
        else:
            return None
            
    questions = cache[key]
    if len(questions) >= num_questions:
        selected = random.sample(questions, num_questions)
        # Deep copy to prevent mutating cache elements
        selected_copy = json.loads(json.dumps(selected))
        for i, q in enumerate(selected_copy):
            q["id"] = i + 1
        return selected_copy
    return None

def add_to_cache(mode: str, topic: str, difficulty: str, questions: list):
    if not questions:
        return
    cache = load_cache()
    key = f"{mode.lower()}:{topic.lower().strip()}:{difficulty.lower().strip()}"
    if key not in cache:
        cache[key] = []
        
    existing = {q.get("question", q.get("description", q.get("title", ""))) for q in cache[key]}
    
    for q in questions:
        q_val = q.get("question", q.get("description", q.get("title", "")))
        if q_val and q_val not in existing:
            cache[key].append(q)
            
    save_cache(cache)
