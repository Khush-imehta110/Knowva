# SQL alchemy database setup

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.environment import settings  

# El proyecto usa psycopg (v3), no psycopg2. SQLAlchemy asume psycopg2 por
# defecto para URLs "postgresql://" sin driver explícito, así que forzamos
# el driver correcto aquí en vez de depender de que cada .env lo especifique.
_db_url = settings.database_url
if _db_url.startswith("postgresql://"):
    _db_url = _db_url.replace("postgresql://", "postgresql+psycopg://", 1)
elif _db_url.startswith("postgres://"):
    _db_url = _db_url.replace("postgres://", "postgresql+psycopg://", 1)

engine = create_engine(_db_url, echo=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    # ✅ Activar la extensión pgvector (solo la primera vez)
    with engine.connect() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector;"))
        conn.commit()

    import app.modules.users.models
    import app.modules.documents.models
    import app.modules.analytics.models  # Importar modelo Document,Embedding
    
    #Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
