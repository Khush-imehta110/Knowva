"""
Embedder - Generación y almacenamiento de embeddings usando un modelo local
(sin llamadas a APIs externas; el modelo se descarga una sola vez en build-time)
"""
from typing import List, Dict, Any
from functools import lru_cache
from fastembed import TextEmbedding
from sqlalchemy.orm import Session
from app.modules.documents.models import Embedding

# BAAI/bge-small-en-v1.5 produce vectores de 384 dimensiones y pesa ~130MB
# (frente a ~1.3GB del modelo anterior), para caber cómodamente dentro
# del límite de RAM de 512MB del plan gratuito de Render.
EMBEDDING_MODEL_NAME = "BAAI/bge-small-en-v1.5"


@lru_cache(maxsize=1)
def _get_model() -> TextEmbedding:
    """Carga el modelo local una sola vez por proceso y lo reutiliza."""
    return TextEmbedding(model_name=EMBEDDING_MODEL_NAME)


class Embedder:

    def __init__(self, db_session: Session):
        self.db = db_session
        self.model = _get_model()

    def generate_embeddings_from_chunks(self, chunks: List) -> List[Dict[str, Any]]:

        texts = [chunk.page_content for chunk in chunks]
        vectors = list(self.model.embed(texts))

        embeddings_with_meta = [
            {
                "embedding": vector.tolist(),
                "metadata": chunk.metadata,
                "text": chunk.page_content
            }
            for vector, chunk in zip(vectors, chunks)
        ]

        return embeddings_with_meta

    def store_embeddings(self, embeddings_data: List[Dict[str, Any]], document_id: int) -> int:

        stored_count = 0

        try:
            for item in embeddings_data:
                embedding_record = Embedding(
                    embedding=item["embedding"],
                    meta_data=item["metadata"],
                    text=item["text"],
                    document_id=document_id
                )
                self.db.add(embedding_record)
                stored_count += 1

            self.db.commit()
            print(f"Stored {stored_count} embeddings in database")

        except Exception as e:
            print(f"Error preparing embeddings for storage: {e}")
            raise e

        return stored_count

    def generate_and_store_embeddings(self, chunks: List, document_id: int) -> int:

        embeddings_data = self.generate_embeddings_from_chunks(chunks)
        stored_count = self.store_embeddings(embeddings_data, document_id)
        return stored_count

    @staticmethod
    def generate_embedding_from_question(query: str):

        model = _get_model()
        vector = list(model.embed([query]))[0]

        return vector.tolist()
