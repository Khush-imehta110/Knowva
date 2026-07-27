
from app.modules.chat.retrieval.retriever import retrieve_relevant_chunks
from app.modules.chat.retrieval.generator import generate_answer
from app.modules.chat.exceptions import ChunkRetrievalError, LLMServiceError
from app.modules.analytics.repository import AnalyticsRepository
from app.modules.analytics.types import EventType
from app.modules.chat.pricing import calculate_prices
from app.core.cache import cache_get, cache_set, cache_delete_pattern

import time
import hashlib

CHAT_ANSWER_TTL_SECONDS = 3600  # 1 hora


def _chat_cache_key(user_id: int, query: str) -> str:
    normalized = query.strip().lower()
    query_hash = hashlib.sha256(normalized.encode("utf-8")).hexdigest()
    return f"chat:answer:{user_id}:{query_hash}"


class ChatService:
    def answer_query(self, query: str, request, user: dict, db):
        cache_key = _chat_cache_key(user.id, query)
        cached_result = cache_get(cache_key)
        if cached_result is not None:
            request.state.meta["cache_hit"] = True
            process_time = time.time() - request.state.start_time
            repo = AnalyticsRepository(db)
            repo.create_event(user_id=user.id, event_type=EventType.RAG_QUERY_COMPLETED, value=process_time, meta=request.state.meta)
            cache_delete_pattern(f"analytics:{user.id}")
            return cached_result

        vector_start = time.time()
        chunks = retrieve_relevant_chunks(query, user_id=user.id, top_k=5)
        if not chunks:
            return {
                "answer": "I don't have any relevant information to answer that question.",
                "sources": []
            }
        vector_end = time.time()
        request.state.meta["vector_retrieval_time"] = vector_end - vector_start
        request.state.meta["cache_hit"] = False
        
        llm_start = time.time()
        result = generate_answer(query, chunks)
        llm_end = time.time()
        request.state.meta["llm_response_time"] = llm_end - llm_start

        process_time = time.time() - request.state.start_time

        if result["answer"]=="I don't have that information.":
            request.state.meta["no_answer"] = True
        else:
            request.state.meta["no_answer"] = False

        if "sources" in result and result["sources"]:
            request.state.meta["response_quality"] = result["sources"][0]["relevance_score"]
        else : 
            request.state.meta["response_quality"] = None

        vector_cost, llm_total_cost=calculate_prices(chunks, result["answer"], query, request)
            # Guardar en metadata
        request.state.meta["vector_cost"] = round(vector_cost, 6)
        request.state.meta["llm_total_cost"] = round(llm_total_cost, 6)

        repo = AnalyticsRepository(db)
        repo.create_event(user_id=user.id, event_type=EventType.RAG_QUERY_COMPLETED , value=process_time, meta=request.state.meta)
        cache_delete_pattern(f"analytics:{user.id}")

        cache_set(cache_key, result, ttl_seconds=CHAT_ANSWER_TTL_SECONDS)

        return result


