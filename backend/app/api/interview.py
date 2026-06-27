from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.user import User
from app.models.interview import Interview
from app.auth.middleware import get_current_user

router = APIRouter()

@router.post("/start")
def start_interview(
    interview_type: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_interview = Interview(
        user_id=current_user.id,
        interview_type=interview_type,
        status="active",
        current_question_index=0,
        total_questions=5
    )
    db.add(db_interview)
    db.commit()
    db.refresh(db_interview)
    
    return db_interview

@router.get("/history")
def get_interview_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Interview).filter(Interview.user_id == current_user.id).order_by(Interview.started_at.desc()).all()
