import os
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List

from app.database.db import get_db
from app.models.user import User
from app.models.document import Document, Chunk
from app.schemas.document import DocumentResponse
from app.auth.middleware import get_current_user
from app.config import settings
from app.rag import extract_text, chunk_text, vector_store

router = APIRouter()

def process_document_background(db: Session, doc_id: int, file_path: str, file_type: str):
    db_doc = db.query(Document).filter(Document.id == doc_id).first()
    if not db_doc:
        return

    try:
        # Extract text
        text = extract_text(file_path, file_type)
        if not text:
            raise ValueError("No text extracted from document")

        # Chunk text
        chunks_str = chunk_text(text)
        if not chunks_str:
            raise ValueError("No chunks created from document")

        # Save chunks to DB
        db_chunks = []
        for i, chunk_content in enumerate(chunks_str):
            db_chunk = Chunk(
                document_id=doc_id,
                content=chunk_content,
                chunk_index=i
            )
            db.add(db_chunk)
            db_chunks.append(db_chunk)
        
        db.commit()

        # Generate embeddings and add to FAISS
        chunk_ids = [c.id for c in db_chunks]
        vector_store.add_chunks(chunks_str, chunk_ids)

        # Update document status
        db_doc.status = "ready"
        db_doc.chunk_count = len(chunks_str)
        db.commit()

    except Exception as e:
        print(f"Error processing document {doc_id}: {e}")
        db_doc.status = "error"
        db.commit()


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate file type
    filename = file.filename
    ext = filename.split(".")[-1].lower()
    if ext not in ["pdf", "txt", "docx", "doc"]:
        raise HTTPException(status_code=400, detail="Unsupported file format. Use PDF, TXT, or DOCX.")

    # Save file
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    unique_filename = f"{uuid.uuid4()}_{filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    file_size = os.path.getsize(file_path)

    # Create document record
    db_doc = Document(
        user_id=current_user.id,
        filename=unique_filename,
        original_filename=filename,
        file_type=ext,
        file_size=file_size,
        status="processing"
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)

    # Start background processing
    background_tasks.add_task(process_document_background, db, db_doc.id, file_path, ext)

    return db_doc

@router.get("/", response_model=List[DocumentResponse])
def get_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Document).filter(Document.user_id == current_user.id).all()

@router.delete("/{doc_id}")
def delete_document(doc_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db_doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == current_user.id).first()
    if not db_doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    file_path = os.path.join(settings.UPLOAD_DIR, db_doc.filename)
    if os.path.exists(file_path):
        os.remove(file_path)
        
    db.delete(db_doc)
    db.commit()
    
    return {"message": "Document deleted successfully"}
