from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.db import init_db
from app.api import auth, documents, rag, questions, interview, roadmap, progress
from app.api import code as code_api
from app.api import simulator

app = FastAPI(title="Offline AI Coding Interview Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(rag.router, prefix="/api/rag", tags=["RAG"])
app.include_router(questions.router, prefix="/api/questions", tags=["Questions"])
app.include_router(interview.router, prefix="/api/interview", tags=["Interview"])
app.include_router(roadmap.router, prefix="/api/roadmap", tags=["Roadmap"])
app.include_router(progress.router, prefix="/api/progress", tags=["Progress"])
app.include_router(code_api.router, prefix="/api/code", tags=["Code Runner"])
app.include_router(simulator.router, prefix="/api/simulator", tags=["Simulator"])

@app.get("/")
def root():
    return {"message": "Welcome to the Offline AI Coding Interview Assistant API"}
