from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class QuestionBase(BaseModel):
    topic: str
    difficulty: str
    title: str
    problem_statement: str
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    constraints: Optional[str] = None
    hint: Optional[str] = None
    solution: Optional[str] = None
    time_complexity: Optional[str] = None
    space_complexity: Optional[str] = None
    tags: List[str] = []

class QuestionResponse(QuestionBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class QuestionGenerateRequest(BaseModel):
    topic: str
    difficulty: str

class AlgorithmExplainRequest(BaseModel):
    algorithm_name: str

class CodeAnalyzeRequest(BaseModel):
    code: str
