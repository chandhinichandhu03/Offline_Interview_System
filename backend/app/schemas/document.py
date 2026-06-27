from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DocumentBase(BaseModel):
    filename: str
    original_filename: str
    file_type: str
    file_size: int

class DocumentResponse(DocumentBase):
    id: int
    user_id: int
    status: str
    chunk_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class ChunkBase(BaseModel):
    content: str
    chunk_index: int

class ChunkResponse(ChunkBase):
    id: int
    document_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class SearchQuery(BaseModel):
    query: str
    top_k: Optional[int] = 5
