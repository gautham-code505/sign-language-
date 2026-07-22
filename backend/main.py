"""
SignalBridge AI — FastAPI Backend
Production-ready entry point for Render deployment.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
import os
import sys
import pathlib

# ── Path Setup ───────────────────────────────────────────────────────────────
# Ensure the project root is on sys.path so "backend" package is importable
# when uvicorn is started from the repo root as: uvicorn backend.main:app
ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

# ── Load Environment Variables from .env ─────────────────────────────────────
env_file = ROOT_DIR / ".env"
if env_file.exists():
    with open(env_file, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())

from backend.database import init_db, close_db
from backend.routers import health, predictions, speech, emergency, history, studio, ai



# ── Lifespan ─────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup and cleanup on shutdown."""
    await init_db()
    print("[OK] SignalBridge AI is ready!")
    yield
    await close_db()
    print("[INFO] SignalBridge AI shutting down.")


# ── App ───────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="SignalBridge AI",
    description="AI-powered accessibility platform for deaf and hard-of-hearing communication",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)


# ── CORS ──────────────────────────────────────────────────────────────────────
_raw_origins = os.environ.get("ALLOWED_ORIGINS", "")
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()] or [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",  # Allows all Vercel preview deployments
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── API Routers ───────────────────────────────────────────────────────────────

app.include_router(health.router,      prefix="/api")
app.include_router(predictions.router, prefix="/api")
app.include_router(speech.router,      prefix="/api")
app.include_router(emergency.router,   prefix="/api")
app.include_router(history.router,     prefix="/api")
app.include_router(studio.router,      prefix="/api")
app.include_router(ai.router,          prefix="/api")



# ── Static Files & SPA Fallback ─────────────────────────────────────────────

FRONTEND_DIR = ROOT_DIR / "frontend"

if (FRONTEND_DIR / "js").exists():
    app.mount("/js", StaticFiles(directory=str(FRONTEND_DIR / "js")), name="js")
if (FRONTEND_DIR / "css").exists():
    app.mount("/css", StaticFiles(directory=str(FRONTEND_DIR / "css")), name="css")
if (FRONTEND_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIR / "assets")), name="assets")


@app.get("/")
async def serve_root():
    index_file = FRONTEND_DIR / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {
        "service": "SignalBridge AI",
        "version": "1.0.0",
        "status": "running",
        "docs": "/api/docs",
    }


@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # Allow API endpoints or OpenAPI docs to pass through
    if full_path.startswith("api"):
        return {"error": "Endpoint not found"}
    index_file = FRONTEND_DIR / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {"error": "Not found"}


# ── Run (local dev only) ──────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("backend.main:app", host="0.0.0.0", port=port, reload=True)

