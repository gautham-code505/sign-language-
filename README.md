# SignalBridge AI

> AI-powered accessibility platform that helps deaf and hard-of-hearing individuals communicate with hearing people through real-time sign language translation.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Python](https://img.shields.io/badge/python-3.13-blue)
![License](https://img.shields.io/badge/license-MIT-purple)

## Features

- 🤟 **Sign Language Translation** — Real-time hand gesture detection via MediaPipe AI
- 🎤 **Speech to Text** — Browser-native speech recognition for hearing users
- 🚨 **Emergency Mode** — Critical phrase alerts with loud audio warnings
- 📊 **Dashboard** — Translation history, accuracy metrics, and analytics
- ⚙️ **Settings** — Customizable accessibility, language, and speech options

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 (CDN), Tailwind CSS |
| Backend | FastAPI, Python 3.13 |
| Database | SQLite (via aiosqlite) |
| AI | MediaPipe Hands (client-side) |
| Speech | Web Speech API |

## Quick Start

### 1. Install Python dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Start the server

```bash
# From the project root directory
python -m uvicorn backend.main:app --reload --port 8000
```

### 3. Open in browser

Navigate to [http://localhost:8000](http://localhost:8000) in **Chrome** or **Edge** (required for speech features).

## Project Structure

```
signalbridge-ai/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── database.py           # SQLite database layer
│   ├── models.py             # Pydantic schemas
│   └── routers/              # API endpoints
│       ├── health.py
│       ├── predictions.py
│       ├── speech.py
│       ├── emergency.py
│       └── history.py
├── frontend/
│   ├── index.html            # SPA entry point
│   ├── css/styles.css         # Design system
│   └── js/
│       ├── app.js             # React root + routing
│       ├── components/        # UI components
│       ├── pages/             # Page views
│       ├── services/          # API & speech services
│       └── utils/             # Gesture classifier & constants
└── signalbridge.db            # SQLite database (auto-created)
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/predict-sign` | Log sign detection |
| POST | `/api/speech-to-text` | Log speech transcription |
| POST | `/api/emergency` | Log emergency event |
| GET | `/api/emergency/history` | Get emergency history |
| GET | `/api/history` | Get translation history |
| GET | `/api/stats` | Get dashboard statistics |
| GET | `/api/settings` | Get user settings |
| PUT | `/api/settings` | Update user settings |

## Browser Requirements

- **Chrome 90+** or **Edge 90+** (required for Web Speech API)
- Camera permission (for sign language detection)
- Microphone permission (for speech-to-text)

## License

MIT
