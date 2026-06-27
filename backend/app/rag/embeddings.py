import numpy as np
from sentence_transformers import SentenceTransformer
from typing import List, Union
from app.config import settings

class EmbeddingEngine:
    def __init__(self):
        self.model = None

    def load_model(self):
        if self.model is None:
            print(f"Loading embedding model: {settings.EMBEDDING_MODEL}")
            self.model = SentenceTransformer(settings.EMBEDDING_MODEL)
            print("Embedding model loaded.")

    def encode(self, texts: Union[str, List[str]]) -> np.ndarray:
        self.load_model()
        if isinstance(texts, str):
            texts = [texts]
        
        embeddings = self.model.encode(texts, convert_to_numpy=True)
        return embeddings

# Singleton instance
embedding_engine = EmbeddingEngine()
