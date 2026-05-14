# ZYNTHERA

ZYNTHERA is a full-stack wellness platform with an AI-assisted chat + emotion analysis experience, mood tracking, and an admin panel for user and content management.

## Features
- AI chatbot with safety-aware responses and basic intent/emotion signals
- Emotion analysis + automatic mood logging
- Mood tracker with trends and distribution charts
- Admin panel: user management + Content CMS (create/edit/delete resources)
- JWT auth (access + refresh) and hardened Express middleware (CORS/Helmet/rate-limit/sanitization)

## Architecture (3 services)
- **Frontend** (Vite + React): `http://localhost:5173`
- **Backend API** (Node + Express): `http://localhost:5000/api/v1`
- **AI Engine** (FastAPI): used by backend for chat/emotion logic

Optional:
- **ChromaDB** for semantic resource search (vector features)
- **Redis** for optional session state (AI engine)

## Tech Stack
- **Frontend**: React (Vite), Tailwind, TanStack Query, Framer Motion, Recharts, Socket.IO client
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.IO, Jest/Supertest
- **AI Engine**: Python (FastAPI), scikit-learn pipeline for intent classification, Motor/PyMongo for MongoDB

## Project Structure
```text
├── src/                      # Frontend (Vite + React)
├── backend/                  # Backend API (Express)
└── ai_backend/               # AI Engine (FastAPI)
```

## Local Development (recommended)

### Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB Atlas or local MongoDB

### 1) Frontend setup
Create/update root `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_APP_NAME=ZYNTHERA
```

Install + run:
```bash
npm install
npm run dev
```

### 2) Backend setup
Create `backend/.env` from `backend/.env.example` and set at least:
```env
PORT=5000
MONGODB_URI=YOUR_MONGODB_URI
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=YOUR_SECRET
JWT_REFRESH_SECRET=YOUR_SECRET

# Connect backend to AI engine
AI_ENGINE_URL=http://localhost:8002
AI_ENGINE_INTERNAL_TOKEN=YOUR_INTERNAL_TOKEN
```

Install + run:
```bash
cd backend
npm install
npm run dev
```

Optional:
```bash
cd backend
npm run seed
```

### 3) AI Engine setup
Create `ai_backend/.env` with:
```env
MONGODB_URI=YOUR_MONGODB_URI
MONGODB_DB=zynthera
INTERNAL_TOKEN=YOUR_INTERNAL_TOKEN
REDIS_URL=
MODEL_DIR=app/ai/training/artifacts
INTENTS_PATH=app/ai/training/intents.json
```

Install + run:
```bash
cd ai_backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8002
```

If you update intents/training data:
```bash
cd ai_backend
python app/ai/training/train_model.py
```

## Docker
This repo includes `docker-compose.yml`. Before using it, set your secrets via environment variables and avoid hardcoding credentials in compose files.

Run:
```bash
docker-compose up --build
```

## Common Troubleshooting
- **Port already in use**: stop the process using the port (5000/5173/8002) or change the port in the corresponding service.
- **CORS blocked**: ensure `backend/.env` has `CLIENT_URL=http://localhost:5173`.
- **AI Engine auth errors**: `AI_ENGINE_INTERNAL_TOKEN` (backend) must match `INTERNAL_TOKEN` (ai_backend).
- **Atlas SRV DNS issues (Windows networks)**: prefer stable DNS and ensure your connection string is valid.

## Scripts
- Frontend: `npm run dev`, `npm run build`, `npm run lint`
- Backend: `npm run dev`, `npm test`, `npm run seed`

## Security Notes
- Never commit secrets (DB URIs, API keys, JWT secrets, internal tokens).
- Rotate any credentials that were ever shared publicly.

## License
ISC
