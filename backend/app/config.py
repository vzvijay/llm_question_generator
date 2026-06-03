from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    openrouter_api_key: str = Field(
        default="",
        validation_alias="OPENROUTER_API_KEY",
    )
    openrouter_model: str = Field(
        default="openai/gpt-4o-mini",
        validation_alias="OPENROUTER_MODEL",
    )
    openrouter_base_url: str = Field(
        default="https://openrouter.ai/api/v1",
        validation_alias="OPENROUTER_BASE_URL",
    )
    openrouter_app_title: str = Field(
        default="General Knowledge Quiz",
        validation_alias="OPENROUTER_APP_TITLE",
    )
    openrouter_http_referer: str = Field(
        default="http://localhost:5173",
        validation_alias="OPENROUTER_HTTP_REFERER",
    )

    # Legacy names (OPENAI_* in .env) — still supported
    openai_api_key: str = Field(default="", validation_alias="OPENAI_API_KEY")
    openai_model: str = Field(default="", validation_alias="OPENAI_MODEL")

    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    session_ttl_seconds: int = 3600
    session_max_count: int = 500

    @field_validator("openrouter_model", mode="before")
    @classmethod
    def normalize_model(cls, value: str) -> str:
        if not value:
            return "openai/gpt-4o-mini"
        if "/" not in value:
            return f"openai/{value}"
        return value

    @property
    def llm_api_key(self) -> str:
        return self.openrouter_api_key or self.openai_api_key

    @property
    def llm_model(self) -> str:
        if self.openai_model:
            return self.normalize_model(self.openai_model)
        return self.normalize_model(self.openrouter_model)


settings = Settings()
