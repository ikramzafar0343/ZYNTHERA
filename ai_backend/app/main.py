from fastapi import FastAPI
from app.core.config import settings
from app.api.v1.endpoints import chat as chat_endpoints


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, version=settings.version)
    app.include_router(chat_endpoints.router, prefix="/api/v1")
    return app


app = create_app()

