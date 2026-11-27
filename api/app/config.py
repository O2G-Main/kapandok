from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    mode: Literal["demo", "live"] = "demo"
    frontend_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
