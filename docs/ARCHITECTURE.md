# BriefReady Architecture Overview

BriefReady is a 3-service full-stack platform with MongoDB persistence:

1. **Frontend (`frontend/`)** — React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Axios, `@xyflow/react` (React Flow), and Recharts.
2. **Backend REST API (`backend/`)** — Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, rate limiting, `express-validator`, and `pdfkit` PDF generation.
3. **AI/NLP Intelligence Service (`ai-service/`)** — Python 3.12, FastAPI, Pydantic v2, spaCy, NLTK, deterministic requirement/domino/dependency/simulator engines, and an optional OpenAI-compatible LLM integration (`llm_client.py`) with automatic rule-based fallback.
4. **Database (`database/`)** — MongoDB collections (`users`, `projects`, `analyses`, `requirements`, `decisions`, `scenarios`), index specs, ERD, and seed script.
