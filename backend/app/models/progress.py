from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.db import Base


class Progress(Base):
    __tablename__ = "progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic = Column(String, nullable=False)
    question_title = Column(String, nullable=True)
    difficulty = Column(String, nullable=True)  # easy, medium, hard
    status = Column(String, nullable=False)  # solved, attempted, skipped
    time_spent_minutes = Column(Float, default=0)
    notes = Column(Text, nullable=True)
    logged_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="progress")
