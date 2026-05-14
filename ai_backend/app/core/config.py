from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        extra="ignore"
    )

    app_name: str = "ZYNTHERA Local AI Engine"
    version: str = "1.0.0"

    mongodb_uri: str = "mongodb://localhost:27017/zynthera"
    mongodb_db: str = "zynthera"
    redis_url: str = ""

    jwt_access_secret: str = "change-me"
    internal_token: str = "change-me"

    model_dir: str = "app/ai/training/artifacts"
    intents_path: str = "app/ai/training/intents.json"

    rate_limit_per_minute: int = 120


settings = Settings()

