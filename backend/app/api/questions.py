import json
import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.db import get_db
from app.models.user import User
from app.models.question import Question
from app.auth.middleware import get_current_user
from app.schemas.rag import QuestionGenerateRequest, QuestionResponse
from app.rag.llm import ollama_client
from app.services.cache import get_cached_quiz, add_to_cache

router = APIRouter()

# In-memory set of recently generated titles per user (reset on restart)
_recent_titles: dict = {}

@router.post("/generate", response_model=QuestionResponse)
async def generate_question(
    request: QuestionGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    uid = str(current_user.id)
    recent = _recent_titles.get(uid, set())

    # Fetch last 20 question titles this user has seen, to avoid repeats
    past_questions = db.query(Question.title).filter(
        Question.user_id == current_user.id,
        Question.topic == request.topic
    ).order_by(Question.created_at.desc()).limit(20).all()
    exclude_titles = recent | {q.title for q in past_questions}

    # Try local cache first but skip if it matches an excluded title
    cached_list = get_cached_quiz("coding", request.topic, request.difficulty, 1)
    if cached_list:
        data = cached_list[0]
        if data.get("title") not in exclude_titles:
            db_question = Question(
                user_id=current_user.id,
                topic=request.topic,
                difficulty=request.difficulty,
                title=data.get("title", "Generated Question"),
                problem_statement=data.get("description", data.get("problem_statement", "")),
                input_format=data.get("input_format"),
                output_format=data.get("output_format"),
                constraints=data.get("constraints"),
                hint=data.get("hint"),
                solution=data.get("solution").get("python") if isinstance(data.get("solution"), dict) else data.get("solution"),
                time_complexity=data.get("time_complexity"),
                space_complexity=data.get("space_complexity"),
                tags=data.get("tags", [])
            )
            db.add(db_question)
            db.commit()
            db.refresh(db_question)
            _recent_titles.setdefault(uid, set()).add(data.get("title", ""))
            return db_question

    # Pick a random sub-focus within the topic to force variety
    sub_focuses = [
        "using a completely different approach than standard textbook examples",
        "involving real-world application",
        "with a creative twist on the classical problem",
        "that tests edge cases often missed by beginners",
        "inspired by competitive programming",
        "focused on time-space tradeoff optimization",
    ]
    random_seed = random.randint(1000, 9999)
    sub_focus = random.choice(sub_focuses)
    exclude_hint = ""
    if exclude_titles:
        titles_str = ", ".join(f'"{t}"' for t in list(exclude_titles)[:8])
        exclude_hint = f" Do NOT generate any of these already-seen titles: [{titles_str}]."

    # Fallback to LLM generation
    system_prompt = """You are an expert coding interview question designer with 10+ years experience at top tech companies.
Generate a UNIQUE, CREATIVE coding interview question. Make it specific and interesting.
Respond ONLY with a valid JSON object matching this schema, no markdown blocks, no other text:
{
  "title": "Question Title",
  "problem_statement": "Detailed problem statement...",
  "input_format": "Input description...",
  "output_format": "Output description...",
  "constraints": "Constraints...",
  "hint": "A helpful hint...",
  "solution": "Python solution code...",
  "time_complexity": "O(...)",
  "space_complexity": "O(...)",
  "tags": ["tag1", "tag2"]
}"""

    prompt = f"Generate a unique {request.difficulty} difficulty coding question about {request.topic}, {sub_focus}.{exclude_hint} Use seed={random_seed} for uniqueness. Return only JSON."
    
    response_text = await ollama_client.generate(prompt, system_prompt=system_prompt)
    
    try:
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        data = json.loads(response_text)
        
        # Add to cache for future requests (wrap in standard shape for 'coding' mode)
        cache_item = {
            "title": data.get("title"),
            "description": data.get("problem_statement"),
            "input_format": data.get("input_format"),
            "output_format": data.get("output_format"),
            "constraints": data.get("constraints"),
            "hint": data.get("hint"),
            "solution": {"python": data.get("solution")},
            "starter_code": {"python": "def solution():\n    pass"},
            "time_complexity": data.get("time_complexity"),
            "space_complexity": data.get("space_complexity"),
            "tags": data.get("tags", [])
        }
        # Do NOT cache LLM responses — prevents repetition across users
        # add_to_cache("coding", request.topic, request.difficulty, [cache_item])
        
        db_question = Question(
            user_id=current_user.id,
            topic=request.topic,
            difficulty=request.difficulty,
            title=data.get("title", "Generated Question"),
            problem_statement=data.get("problem_statement", ""),
            input_format=data.get("input_format"),
            output_format=data.get("output_format"),
            constraints=data.get("constraints"),
            hint=data.get("hint"),
            solution=data.get("solution"),
            time_complexity=data.get("time_complexity"),
            space_complexity=data.get("space_complexity"),
            tags=data.get("tags", [])
        )
        
        db.add(db_question)
        db.commit()
        db.refresh(db_question)
        
        # Track this title so next generate call avoids it
        _recent_titles.setdefault(uid, set()).add(data.get("title", ""))
        
        return db_question
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse LLM response. Please try again.")

@router.get("/", response_model=List[QuestionResponse])
def get_questions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Question).filter(Question.user_id == current_user.id).order_by(Question.created_at.desc()).all()
