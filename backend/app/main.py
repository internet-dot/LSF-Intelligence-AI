"""LSF Builder Pro — SaaS API Server."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .routes import auth_routes, credits_routes, tenant_routes, health_routes

app = FastAPI(
    title="LSF Builder Pro API",
    description="API para o portal SaaS de construtores LSF",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth_routes.router, prefix="/api")
app.include_router(credits_routes.router, prefix="/api")
app.include_router(tenant_routes.router, prefix="/api")
app.include_router(health_routes.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "service": "LSF Builder Pro API",
        "version": "1.0.0",
        "docs": "/docs",
        "portal": settings.APP_URL,
    }
