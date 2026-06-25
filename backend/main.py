
# pyrefly: ignore [missing-import]
from fastapi import FastAPI
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from fastapi.staticfiles import StaticFiles
# pyrefly: ignore [missing-import]
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
import os

import sys, pathlib
# Ensure the project root is on sys.path so "backend" is importable
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))

from backend.database import init_db
from backend.routers import health, predictions, speech, emergency, history


# ── Lifespan ─────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    await init_db()
    print("[OK] SignalBridge AI is ready!")
    yield
    print("[INFO] SignalBridge AI shutting down.")


# ── App ──────────────────────────────────────────────────

app = FastAPI(
    title="SignalBridge AI",
    description="AI-powered accessibility platform for deaf and hard-of-hearing communication",
    version="1.0.0",
    lifespan=lifespan
)

# ── CORS ─────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── API Routers ──────────────────────────────────────────

app.include_router(health.router, prefix="/api")
app.include_router(predictions.router, prefix="/api")
app.include_router(speech.router, prefix="/api")
app.include_router(emergency.router, prefix="/api")
app.include_router(history.router, prefix="/api")

# ── Static Files ─────────────────────────────────────────

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")

# Mount static directories
app.mount("/css", StaticFiles(directory=os.path.join(FRONTEND_DIR, "css")), name="css")
app.mount("/js", StaticFiles(directory=os.path.join(FRONTEND_DIR, "js")), name="js")
app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIR, "assets")), name="assets")


# ── SPA Fallback ─────────────────────────────────────────

@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    """Serve the SPA index.html for all non-API routes."""
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    return FileResponse(index_path)


# ── Run ──────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
