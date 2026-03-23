from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import SecretStr


class Settings(BaseSettings):
    PROJECT_NAME: str = "Exam_prep"

    MONGODB_URL: str
    GEMINI_API_KEY: SecretStr
    SECRET_KEY: SecretStr

    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    @property
    def gemini_key(self) -> str:
        return self.GEMINI_API_KEY.get_secret_value()

    @property
    def secret_key(self) -> str:
        return self.SECRET_KEY.get_secret_value()


settings = Settings()
