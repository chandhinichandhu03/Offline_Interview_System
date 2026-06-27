import os
import json
import faiss
import numpy as np
from typing import List, Dict, Any, Tuple
from app.config import settings
from app.rag.embeddings import embedding_engine

class VectorStore:
    def __init__(self):
        self.index_path = settings.FAISS_INDEX_FILE
        self.metadata_path = settings.CHUNK_METADATA_FILE
        self.dim = settings.EMBEDDING_DIM
        self.index = None
        self.metadata = {}  # Map FAISS ID to chunk database ID
        self.next_id = 0
        self._load()

    def _load(self):
        os.makedirs(settings.VECTORSTORE_PATH, exist_ok=True)
        if os.path.exists(self.index_path):
            self.index = faiss.read_index(self.index_path)
            if os.path.exists(self.metadata_path):
                with open(self.metadata_path, 'r') as f:
                    self.metadata = {int(k): v for k, v in json.load(f).items()}
                    if self.metadata:
                        self.next_id = max(self.metadata.keys()) + 1
        else:
            self.index = faiss.IndexFlatL2(self.dim)
            self.index = faiss.IndexIDMap(self.index)
            self.metadata = {}
            self.next_id = 0

    def _save(self):
        faiss.write_index(self.index, self.index_path)
        with open(self.metadata_path, 'w') as f:
            json.dump(self.metadata, f)

    def add_chunks(self, texts: List[str], chunk_ids: List[int]) -> List[int]:
        if not texts or not chunk_ids or len(texts) != len(chunk_ids):
            return []

        embeddings = embedding_engine.encode(texts)
        
        faiss_ids = np.arange(self.next_id, self.next_id + len(texts), dtype=np.int64)
        self.index.add_with_ids(embeddings, faiss_ids)

        for i, chunk_id in enumerate(chunk_ids):
            self.metadata[int(faiss_ids[i])] = chunk_id

        self.next_id += len(texts)
        self._save()
        
        return faiss_ids.tolist()

    def search(self, query: str, top_k: int = 5) -> List[Tuple[int, float]]:
        """Returns list of (chunk_db_id, distance)"""
        if self.index is None or self.index.ntotal == 0:
            return []

        query_embedding = embedding_engine.encode([query])
        
        distances, indices = self.index.search(query_embedding, top_k)
        
        results = []
        for i, idx in enumerate(indices[0]):
            if idx != -1 and idx in self.metadata:
                chunk_id = self.metadata[idx]
                distance = float(distances[0][i])
                results.append((chunk_id, distance))
                
        return results

# Singleton instance
vector_store = VectorStore()
