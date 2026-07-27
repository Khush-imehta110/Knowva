from pydantic_settings import BaseSettings
import os

ENV = os.getenv("ENV", "staging")

class Settings(BaseSettings):
    database_url: str
    secret_key: str
    algorithm: str
    access_token_expire_minutes: int
    GROQ_API_KEY: str
    REDIS_URL: str = "redis://redis:6379/0"

    class Config:
        env_file = f".env.{ENV}"

settings = Settings()
