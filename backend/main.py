"""
SignalBridge AI — FastAPI Backend
Production-ready entry point for Render deployment.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
import sys
import pathlib

# ── Path Setup ───────────────────────────────────────────────────────────────
# Ensure the project root is on sys.path so "backend" package is importable
# when uvicorn is started from the repo root as: uvicorn backend.main:app
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))

from backend.database import init_db
from backend.routers import health, predictions, speech, emergency, history, studio


# ── Lifespan ─────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    await init_db()
    print("[OK] SignalBridge AI is ready!")
    yield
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
# Allow Vercel frontend + local dev. Set ALLOWED_ORIGINS env var on Render
# to your Vercel URL (e.g. https://signalbridge.vercel.app)

_raw_origins = os.environ.get("ALLOWED_ORIGINS", "")
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()] or [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    # Add your Vercel URL below in Render env vars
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


# ── Root endpoint ─────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "service": "SignalBridge AI",
        "version": "1.0.0",
        "status": "running",
        "docs": "/api/docs",
    }


# ── Run (local dev only — Render uses the start command directly) ─────────────

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("backend.main:app", host="0.0.0.0", port=port, reload=True)
