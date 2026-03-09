import json
from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    environment: str = "dev"
    aws_region: str = "eu-north-1"

    # Set by ECS task definition as a Secrets Manager secret injection
    db_secret: str = ""

    # Set by ECS task definition as plain env vars
    cognito_user_pool_id: str = ""
    cognito_client_id: str = ""
    s3_bucket: str = ""

    @property
    def database_url(self) -> str:
        if self.db_secret:
            c = json.loads(self.db_secret)
            return (
                f"postgresql+asyncpg://{c['username']}:{c['password']}"
                f"@{c['host']}:{c['port']}/{c['dbname']}"
            )
        # Local dev fallback (docker-compose postgres)
        return "postgresql+asyncpg://postgres:postgres@db:5432/baristalink"

    model_config = {"env_file": ".env"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
