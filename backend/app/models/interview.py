from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.db import Base


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    interview_type = Column(String, nullable=False)  # dsa, frontend, backend, python, system-design
    status = Column(String, default="active")  # active, completed
    current_question_index = Column(Integer, default=0)
    total_questions = Column(Integer, default=5)
    score = Column(Float, nullable=True)
    questions = Column(JSON, default=list)  # list of question objects
    answers = Column(JSON, default=list)    # list of answer objects
    evaluations = Column(JSON, default=list)  # list of evaluation objects
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    owner = relationship("User", back_populates="interviews")
