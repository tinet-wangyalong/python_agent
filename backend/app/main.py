from fastapi import FastAPI

from app.core.exception_handlers import register_exception_handlers
from app.routers.models import router

app = FastAPI(
    title="AI Platform",
    description="AI 应用平台后端服务",
    version="0.3.0"
)

app.include_router(router)

register_exception_handlers(app)


@app.get("/")
def root():
    return {
        "name": app.title,
        "version": app.version,
        "description": app.description
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "ai-platform-backend"
    }