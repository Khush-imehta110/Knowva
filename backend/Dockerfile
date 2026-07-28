# Imagen base con Python + uv
FROM astral/uv:python3.12-bookworm-slim

# Optimizar Python
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Directorio de trabajo
WORKDIR /app

# Copiar dependencias
COPY pyproject.toml uv.lock ./

# Instalar dependencias (regenera uv.lock si pyproject.toml cambió)
RUN uv sync --no-cache

# Copiar el código fuente
COPY app ./app

# Descargar el modelo de embeddings local en tiempo de build,
# para que no haga falta ninguna llamada de red en tiempo de ejecución
RUN uv run python -c "from fastembed import TextEmbedding; TextEmbedding(model_name='BAAI/bge-small-en-v1.5')"

# Render pasará esta variable automáticamente (PORT)
ENV PORT=8000

# Documentar el puerto
EXPOSE ${PORT}

# Comando para correr FastAPI en producción
CMD uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT
