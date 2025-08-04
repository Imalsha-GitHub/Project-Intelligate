from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    openai_api_key: str
    # Azure OpenAI settings
    azure_openai_api_key: str = ""
    azure_openai_endpoint: str = ""
    azure_openai_deployment_name: str = ""
    azure_openai_api_version: str = "2024-02-15-preview"
    use_azure_openai: bool = False
    
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    database_url: str = "sqlite:///./intelligate.db"
    environment: str = "development"
    cors_origins: str = "http://localhost:3000,http://localhost:5173,http://localhost:3001"
    max_upload_size: int = 10485760  # 10MB
    allowed_file_types: str = "pdf,md,txt"

    class Config:
        env_file = ".env"

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]
    
    @property
    def allowed_file_types_list(self) -> List[str]:
        return [file_type.strip() for file_type in self.allowed_file_types.split(",")]

settings = Settings()
