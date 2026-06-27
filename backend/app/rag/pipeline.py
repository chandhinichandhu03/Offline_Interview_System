from typing import AsyncGenerator
from sqlalchemy.orm import Session
from app.rag.vectorstore import vector_store
from app.rag.llm import ollama_client
from app.models.document import Chunk

class RAGPipeline:
    def __init__(self):
        pass

    def retrieve_context(self, db: Session, query: str, top_k: int = 5) -> str:
        results = vector_store.search(query, top_k)
        
        if not results:
            return ""
            
        chunk_ids = [r[0] for r in results]
        chunks = db.query(Chunk).filter(Chunk.id.in_(chunk_ids)).all()
        
        context_parts = []
        for i, chunk in enumerate(chunks):
            context_parts.append(f"--- Document Snippet {i+1} ---\n{chunk.content}")
            
        return "\n\n".join(context_parts)

    async def answer_query(self, db: Session, query: str) -> AsyncGenerator[str, None]:
        context = self.retrieve_context(db, query)
        
        system_prompt = """You are an expert AI Coding Interview Assistant. 
You help students prepare for Data Structures and Algorithms (DSA) interviews.
Answer the user's question clearly, concisely, and accurately.
If context snippets are provided below, use them to inform your answer. 
If the context is irrelevant to the question, you may ignore it and use your own knowledge.
Provide code examples in Python by default unless asked otherwise.
Always provide Time and Space Complexity for algorithms."""

        if context:
            prompt = f"Context Information:\n{context}\n\nUser Question:\n{query}\n\nAnswer:"
        else:
            prompt = f"User Question:\n{query}\n\nAnswer:"

        async for chunk in ollama_client.generate_stream(prompt, system_prompt=system_prompt):
            yield chunk

    async def explain_algorithm(self, algorithm_name: str) -> AsyncGenerator[str, None]:
        system_prompt = "You are an expert AI Coding Interview Assistant."
        prompt = f"""Please explain the {algorithm_name} algorithm.
Format your response exactly with these headings:
### Definition
### How it Works
### Visualization / Dry Run (use simple text/ascii if needed)
### Time & Space Complexity
### Implementation (Python)
### Common Interview Questions where this applies"""

        async for chunk in ollama_client.generate_stream(prompt, system_prompt=system_prompt):
            yield chunk

    async def analyze_code(self, code: str) -> AsyncGenerator[str, None]:
        system_prompt = "You are an expert AI Code Reviewer and Interviewer."
        prompt = f"""Please analyze the following code snippet.
        
Code:
```python
{code}
```

Format your response exactly with these headings:
### Line-by-line Explanation
### Time Complexity
### Space Complexity
### Optimization Suggestions (if any)"""

        async for chunk in ollama_client.generate_stream(prompt, system_prompt=system_prompt):
            yield chunk

rag_pipeline = RAGPipeline()
