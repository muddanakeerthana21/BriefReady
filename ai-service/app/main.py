from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.analyze import router as analyze_router
from app.api.routes.simulate import router as simulate_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="BriefReady AI/NLP Service",
    description="Hybrid rule-based + spaCy/NLTK + configurable LLM requirement intelligence engine",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.rstrip("/") for o in settings.cors_origin_list] or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "status": "ok",
        "service": "briefready-ai-service",
        "health": "/health",
    }


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": "briefready-ai-service",
        "llmConfigured": bool(settings.llm_api_key),
        "llmModel": settings.llm_model if settings.llm_api_key else None,
    }


app.include_router(analyze_router)
app.include_router(simulate_router)
