# BriefReady — AI-Powered Client Requirement Analysis & Project Planning Platform

BriefReady transforms vague, incomplete, or contradictory client requests into structured, evidence-backed, editable project briefs—complete with Domino Effect impact chains, interactive React Flow dependency graphs, What-If scenario simulations, smart follow-up questions, Assumption Firewall, and PDF export.

---

## Tech Stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Axios, React Flow (`@xyflow/react`), Recharts
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, `bcryptjs`, `pdfkit`, `express-validator`, Helmet, `express-rate-limit`
- **AI / NLP Service:** Python, FastAPI, spaCy, NLTK, Pydantic, Rule-based NLP + configurable LLM provider (`httpx`)

---

## Folder Structure

```text
briefready/
├── frontend/          # React + Vite SPA
├── backend/           # Express.js REST API + Mongoose models + PDFKit export
├── ai-service/        # FastAPI + spaCy/NLTK + Hybrid NLP & Domino/Simulator engines
├── database/          # MongoDB schema docs, indexes, ERD, and seed script
├── docs/              # Architecture documentation
├── tests/             # End-to-end verification notes/scripts
└── package.json
```

---

## Environment Setup

Copy each `.env.example` to `.env` in its directory:

1. **Frontend (`frontend/.env`)**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

2. **Backend (`backend/.env`)**
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/briefready
   JWT_SECRET=replace_with_secure_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   AI_SERVICE_URL=http://localhost:8000
   AI_SERVICE_API_KEY=
   NODE_ENV=development
   ```

3. **AI Service (`ai-service/.env`)**
   ```env
   PORT=8000
   LLM_API_KEY=
   LLM_MODEL=gpt-4o-mini
   LLM_BASE_URL=https://api.openai.com/v1
   LLM_PROVIDER=openai
   BACKEND_API_KEY=
   CORS_ORIGINS=http://localhost:5000,http://localhost:5173
   ```

> **Note on LLM Integration:** If `LLM_API_KEY` is left blank, BriefReady automatically runs its full deterministic spaCy/NLTK + rule-based NLP pipeline (`analysisSource: "rule-based-fallback"`) without fabricating requirements.

---

## Installation & Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or configure `MONGODB_URI` for MongoDB Atlas):
```bash
mongod --dbpath <your-data-dir>
```

### 2. Start Python AI Service (Port 8000)
```bash
cd ai-service
python -m venv .venv
# Windows:
.\.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
python -m nltk.downloader punkt punkt_tab
uvicorn app.main:app --reload --port 8000
```

### 3. Start Express Backend (Port 5000)
```bash
cd backend
npm install
# Optional: seed demo user (alex@briefready.dev / BriefReady123!)
npm run seed
npm run dev
```

### 4. Start React Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Tests

### AI Service Tests (`pytest`)
```bash
cd ai-service
.\.venv\Scripts\python.exe -m pytest -v
```

### Backend Integration Tests (`jest` + `supertest`)
Requires a reachable local MongoDB instance:
```bash
cd backend
npm test
```

### Frontend Production Build Check
```bash
cd frontend
npm run build
```
"# BriefReady" 
