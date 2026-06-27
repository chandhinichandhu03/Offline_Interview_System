import json
from fastapi import APIRouter, Depends, HTTPException
from app.models.user import User
from app.auth.middleware import get_current_user
from app.rag.llm import ollama_client
from pydantic import BaseModel

router = APIRouter()

class RoadmapRequest(BaseModel):
    level: str  # beginner, intermediate, advanced

@router.post("/generate")
async def generate_roadmap(
    request: RoadmapRequest,
    current_user: User = Depends(get_current_user)
):
    system_prompt = """You are an expert Data Structures and Algorithms instructor.
Generate a structured learning roadmap.
Respond ONLY with a valid JSON object matching this schema:
{
  "weeks": [
    {
      "week_number": 1,
      "topic": "Arrays",
      "description": "Learn array manipulation and two pointers.",
      "concepts": ["Two Pointers", "Sliding Window"],
      "practice_questions": ["Two Sum", "Best Time to Buy and Sell Stock"]
    }
  ]
}"""

    prompt = f"Generate a 4-week DSA roadmap for a {request.level} student."
    
    response_text = await ollama_client.generate(prompt, system_prompt=system_prompt)
    
    try:
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        data = json.loads(response_text)
        return data
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse LLM response.")
