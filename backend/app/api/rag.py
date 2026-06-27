import json
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import AsyncGenerator

from app.database.db import get_db
from app.models.user import User
from app.auth.middleware import get_current_user
from app.schemas.rag import AlgorithmExplainRequest, CodeAnalyzeRequest
from app.schemas.document import SearchQuery
from app.rag import rag_pipeline, vector_store
from app.models.document import Chunk

router = APIRouter()

@router.post("/ask")
async def ask_question(
    query: SearchQuery,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    async def event_generator():
        try:
            async for chunk in rag_pipeline.answer_query(db, query.query):
                yield f"data: {json.dumps({'content': chunk})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.post("/explain-algorithm")
async def explain_algorithm(
    request: AlgorithmExplainRequest,
    current_user: User = Depends(get_current_user)
):
    async def event_generator():
        try:
            async for chunk in rag_pipeline.explain_algorithm(request.algorithm_name):
                yield f"data: {json.dumps({'content': chunk})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.post("/analyze-code")
async def analyze_code(
    request: CodeAnalyzeRequest,
    current_user: User = Depends(get_current_user)
):
    async def event_generator():
        try:
            async for chunk in rag_pipeline.analyze_code(request.code):
                yield f"data: {json.dumps({'content': chunk})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.post("/search")
def search_knowledge_base(
    query: SearchQuery,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    results = vector_store.search(query.query, query.top_k)
    
    if not results:
        return []
        
    chunk_ids = [r[0] for r in results]
    chunks = db.query(Chunk).filter(Chunk.id.in_(chunk_ids)).all()
    
    response = []
    for chunk in chunks:
        # Get score from results
        score = next((r[1] for r in results if r[0] == chunk.id), 0)
        response.append({
            "chunk_id": chunk.id,
            "document_id": chunk.document_id,
            "filename": chunk.document.original_filename if chunk.document else "Unknown",
            "content": chunk.content,
            "score": score
        })
        
    return response
