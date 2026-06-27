# Offline AI Coding Interview Assistant

A fully offline Retrieval-Augmented Generation (RAG) based Coding Interview Assistant.

## Features

- **Local LLM**: Uses `Ollama` for running local models (like `mistral`).
- **Local Embeddings**: Uses `SentenceTransformers` (`all-MiniLM-L6-v2`) locally to generate vector embeddings.
- **Offline Vector Store**: Uses `FAISS` to store embeddings and quickly search over uploaded documents.
- **RAG QA Chat**: Upload your DSA notes (PDF, TXT, DOCX), and the AI will answer your coding questions based on your notes!
- **Data Privacy**: No API Keys. No cloud services. 100% runs on your machine.
- **Tech Stack**: React + Tailwind CSS + FastAPI + SQLAlchemy + SQLite.

## Prerequisites

1. **Node.js** (v18+)
2. **Python** (v3.10+)
3. **Ollama**: Download and install from [ollama.com](https://ollama.com/).

## Setup Instructions

### 1. Install & Run Ollama
Open a terminal and run:
```bash
ollama serve
```
Then, open another terminal and pull the LLM model:
```bash
ollama pull mistral
```

### 2. Start the Application

### mac/os
bash /Users/ashokkumar/Downloads/offline_coding_interview_assistant/start.sh

# Windows:
call \Users\ashokkumar\Downloads\offline_coding_interview_assistant\start.bat

### 3. Usage
- Go to `http://localhost:5173` to access the application.
- Register a new account.
- Navigate to the **Knowledge Base** tab and upload a PDF or TXT file with Data Structures and Algorithms notes.
- Navigate to the **Ask Assistant** tab and ask coding questions. The assistant will retrieve relevant context from your notes and provide an answer.

---

> **Note**: The first time you upload a document, the application will download the `all-MiniLM-L6-v2` embedding model (~90MB). Please ensure you have internet access on the very first run. After that, it is fully offline.

# mac/os
bash /Users/ashokkumar/Downloads/offline_coding_assistant/start.sh

    
#   Windows: 
bash C:\Users\ashokkumar\Downloads\offline_coding_assistant\start.sh
