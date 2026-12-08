from fastapi import Header, HTTPException, status
from app.core.config import get_settings


async def verify_backend_key(x_api_key: str | None = Header(default=None)):
    settings = get_settings()
    if settings.backend_api_key:
        if not x_api_key or x_api_key != settings.backend_api_key:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or missing AI service API key.",
            )
