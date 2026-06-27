from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database.db import get_db
from app.models.user import User
from app.models.progress import Progress
from app.auth.middleware import get_current_user
from pydantic import BaseModel

router = APIRouter()

class ProgressLogRequest(BaseModel):
    topic: str
    question_title: str = None
    difficulty: str = None
    status: str
    time_spent_minutes: float = 0
    notes: str = None

@router.get("/")
def get_progress(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Progress).filter(Progress.user_id == current_user.id).order_by(Progress.logged_at.desc()).all()

@router.post("/log")
def log_progress(
    request: ProgressLogRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_progress = Progress(
        user_id=current_user.id,
        topic=request.topic,
        question_title=request.question_title,
        difficulty=request.difficulty,
        status=request.status,
        time_spent_minutes=request.time_spent_minutes,
        notes=request.notes
    )
    db.add(db_progress)
    db.commit()
    db.refresh(db_progress)
    return db_progress
