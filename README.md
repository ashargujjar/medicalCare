# MediCare

**MediCare** is an AI-powered clinic management platform that automates the path from *"I have symptoms"* to *"I have a booked appointment with the right doctor"* — no manual triage, no back-and-forth scheduling.

A patient describes their symptoms and uploads any existing medical reports. A pipeline of AI agents reviews the case, checks the patient's history, matches them to the right specialist, confirms real availability, and books the appointment automatically — while the patient can chat with an AI assistant that answers questions grounded in their own report.

---

## Table of Contents

- [Problem](#problem)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Run with Docker (recommended)](#run-with-docker-recommended)
  - [Run services locally](#run-services-locally)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [How the AI Pipeline Works](#how-the-ai-pipeline-works)

---

## Problem

Booking a doctor's appointment is still mostly a manual process — patients explain their symptoms over a call or a form, staff manually match them to a specialist, availability is checked back and forth, and once a report is issued, patients have no easy way to ask follow-up questions about it. MediCare removes the manual steps from that workflow and lets an AI pipeline handle triage, specialist matching, scheduling, and report Q&A.

## Features

**Patient**
- Register/login with JWT-based auth and email verification
- Submit a consultation with symptoms + upload up to 5 medical reports (PDF)
- View consultation history and upcoming visits
- Ask an AI assistant questions about their own report (RAG-based chat)

**Doctor**
- Register/login, manage qualifications and specialization
- Set and update available time slots
- View booked slots and upcoming consultations
- Dashboard for consultations, prescriptions, and clinical notes

**AI Automation**
- Multi-agent pipeline (Nurse → Junior Doctor → Senior Doctor) analyzes each case sequentially
- Automatic specialist matching, real-time availability check, and appointment booking — no human in the loop
- Final report is generated, saved, and indexed for retrieval-augmented Q&A
- Runs asynchronously in the background via a job queue so the API never blocks on AI processing

## Architecture

```mermaid
flowchart LR
    FE["React Frontend"] -->|REST| BE["Node/Express Backend"]
    BE -->|enqueue job| REDIS[("Redis")]
    REDIS --> WORKER["BullMQ Worker"]
    WORKER -->|POST /analyze| AI["FastAPI AI Service"]
    AI --> CREW["CrewAI Agents\nNurse -> Junior Doctor -> Senior Doctor"]
    CREW -->|tool calls, JWT| MCP["MCP Tool Server"]
    MCP -->|REST, JWT verified| BE
    BE --> PG[("PostgreSQL")]
    BE --> MONGO[("MongoDB")]
    AI -->|POST /rag, embed report| CHROMA[("ChromaDB")]
    BE -->|RAG query for chat| CHROMA
```

Consultation flow: patient submits symptoms + reports → backend saves the consultation and queues a job in Redis → a BullMQ worker calls the Python AI service → the CrewAI agents analyze the case, call back into the app (via the MCP server) to check doctor/patient availability and book the appointment → the final report is saved and embedded into ChromaDB → the patient can now chat with an AI assistant about that report.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, react-markdown, lucide-react |
| Backend | Node.js, Express, TypeScript, JWT, Zod, Multer, Cloudinary |
| Databases | PostgreSQL (via Prisma), MongoDB (via Mongoose) |
| Background Jobs | Redis, BullMQ |
| AI Agents | CrewAI, DeepSeek LLM, SerperDev (web search tool) |
| RAG / Chat | LangChain, ChromaDB, OpenAI embeddings + GPT-4o-mini |
| Tool Integration | Custom MCP (Model Context Protocol) server, FastAPI |
| Infrastructure | Docker, Docker Compose |

## Project Structure

```
medical-receptionist/
├── backend/          # Node.js + Express + TypeScript API
│   └── src/
│       ├── controllers/   # patient, doctor, consultation logic
│       ├── models/        # Mongoose schemas
│       ├── routes/        # Express routers
│       ├── services/      # RAG query service (LangChain + Chroma)
│       ├── middleware/     # auth, validation, uploads
│       └── utils/          # queues, workers, redis, cloudinary
├── frontend/         # React + Vite SPA
│   └── src/
│       ├── pages/          # dashboards, auth, home
│       └── components/     # chat widget, sections, nav
├── python/           # FastAPI service running the CrewAI pipeline
│   ├── crew.py            # agents, tasks, and MCP tool bindings
│   ├── main.py             # /analyze and /rag endpoints
│   └── rag.py               # chunking + embedding into ChromaDB
├── MCP/              # MCP server exposing booking/history tools
│   └── server.py
└── docker-compose.yml # orchestrates all 8 services
```

## Getting Started

### Run with Docker (recommended)

**Prerequisites:** Docker and Docker Compose.

```bash
git clone <repo-url>
cd medical-receptionist
```

Create a `.env` file in the project root (see [Environment Variables](#environment-variables) below), then:

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| MCP server | http://localhost:8000 |
| AI service (FastAPI) | http://localhost:5001 |
| ChromaDB | http://localhost:10001 |

### Run services locally

Each service can also be run independently if you have Postgres, MongoDB, Redis, and ChromaDB available.

```bash
# Backend
cd backend
npm install
npx prisma generate && npx prisma db push
npm run dev

# Frontend
cd frontend
npm install
npm run dev

# AI service
cd python
pip install -r requirements.txt
uvicorn main:app --reload --port 5000

# MCP server
cd MCP
pip install -r requirements.txt
python server.py
```

## Environment Variables

Set these in a `.env` file at the project root (shared across services via Docker Compose).

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | backend | PostgreSQL connection string (Prisma) |
| `MONGODB_URI` | backend | MongoDB connection string |
| `JWT_SECRET` | backend, MCP | Signs/verifies auth tokens |
| `CLOUDINARY_CLOUD_NAME` | backend | File/report storage |
| `CLOUDINARY_API_KEY` | backend | File/report storage |
| `CLOUDINARY_API_SECRET` | backend | File/report storage |
| `FRONTEND_URL` | backend | CORS origin |
| `BACKEND_URL` | MCP, python | Internal service-to-service calls |
| `PYTHON_URL` | backend | Triggers the AI service |
| `VITE_API_URL` | frontend | Backend base URL for the SPA |
| `REDIS_HOST` / `REDIS_PORT` | backend | BullMQ job queue connection |
| `DEEPSEEK_API_KEY` | python | LLM powering the CrewAI agents |
| `SERPER_API_KEY` | python | Web search tool used by the AI agents |
| `OPENAI_API_KEY` | backend, python | Embeddings + chat completion for RAG |
| `CHROMA_HOST` / `CHROMA_PORT` / `CHROMA_URI` | backend, python | Vector store connection |

## API Overview

**Patient** (`/patient`)
- `POST /register`, `POST /login`
- `POST /save/consultation` — submit symptoms + upload report files
- `GET /consultations`, `GET /all-consultations`

**Doctor** (`/doctor`)
- `POST /register`, `POST /login`
- `GET/PUT /qualifications`, `GET/PUT /timings`
- `GET /specializations`, `GET /slots/:doctorId`
- `POST /chatWithAi`

**Consultation** (`/consultation`)
- `POST /book`, `GET /get`, `GET /getAll`
- `GET /bookedSlots/:doctorId`
- `POST /saveReport`, `GET /getReport`
- `GET /history/consultation`, `GET /active-count`, `GET /upcoming`
- `POST /prescription`, `GET /prescription`, `DELETE /prescription`

## How the AI Pipeline Works

1. A consultation is submitted and queued as a job in Redis.
2. A BullMQ worker calls the FastAPI AI service (`/analyze`), passing patient data and the caller's auth token.
3. **CrewAI** runs three agents sequentially:
   - **Nurse** — structures the patient's raw symptoms and history.
   - **Junior Doctor** — reviews the case and pulls the patient's medical history (via an MCP tool) to suggest possible causes and treatment.
   - **Senior Doctor** — finalizes the diagnosis, picks a matching specialist (falling back to a general or next-available doctor), checks both doctor and patient availability, books the appointment, and saves the final report — all through tool calls.
4. Every tool call is routed through a dedicated **MCP server**, which verifies the patient's JWT before calling back into the main backend. This keeps the agents from touching the database directly and enforces the same auth rules as the rest of the app.
5. The saved report is chunked and embedded into **ChromaDB** via OpenAI embeddings.
6. Patients can then chat with an AI assistant; each question is answered using a **RAG** pipeline (LangChain retriever + GPT-4o-mini) grounded only in that patient's own report.
