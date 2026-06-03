<<<<<<< HEAD
# llm_question_generator
=======
# General Knowledge Preference Quiz

Full-stack quiz app: React (Vite + TypeScript) frontend and FastAPI backend. Users enter a topic, answer 10 LLM-generated questions one at a time, receive a score and top knowledge areas, then optional personalized guidance.

## Workflow

1. **Step 1** — Questions appear one by one; choose option **1–4** for each statement.
2. **Step 2** — After all 10 answers, see score (higher = stronger knowledge) and top areas; answer “Does this help you gain knowledge?” (yes/no).
3. **Step 3** — If **yes**, view expert areas and learning guidance for each strength.

Correct answers are scored on the server only (answers are not exposed to the client).

## Prerequisites

- Python 3.11+
- Node.js 18+
- [OpenRouter](https://openrouter.ai) account, API key (`sk-or-v1-...`), and credits

## Backend setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env: OPENROUTER_API_KEY from https://openrouter.ai/keys
uvicorn app.main:app --reload --port 8000
```

Health check: http://127.0.0.1:8000/health

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — API calls proxy to the backend at port 8000.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/quiz/generate` | `{ "topic": "..." }` → session + 10 questions |
| POST | `/api/quiz/score` | `{ "session_id", "answers": [{ "question_id", "selected_index" }] }` |
| POST | `/api/quiz/guidance` | `{ "session_id", "top_areas": [] }` → expert guidance |

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENROUTER_API_KEY` | (required) | OpenRouter API key (`sk-or-v1-...`) |
| `OPENROUTER_MODEL` | `openai/gpt-4o-mini` | Model slug from [openrouter.ai/models](https://openrouter.ai/models) |
| `OPENROUTER_BASE_URL` | `https://openrouter.ai/api/v1` | OpenRouter API base URL |
| `OPENROUTER_HTTP_REFERER` | `http://localhost:5173` | Optional attribution header |
| `OPENROUTER_APP_TITLE` | `General Knowledge Quiz` | Optional app name header |

Legacy `OPENAI_API_KEY` / `OPENAI_MODEL` are still read if `OPENROUTER_*` are unset. Bare model names like `gpt-4o-mini` are auto-prefixed to `openai/gpt-4o-mini`.

## Tests

```bash
cd backend
source .venv/bin/activate
pip install pytest
pytest tests/test_score.py -q
```

## Production notes

- Sessions are stored in memory with a 1-hour TTL; use Redis or a database for production.
- Configure CORS origins in `backend/app/config.py` for your deployed frontend URL.
- Add OpenRouter credits at [openrouter.ai/credits](https://openrouter.ai/credits) before heavy use.

## Project structure

```
quiz_generator/
├── backend/app/     # FastAPI, LLM service, session store
├── frontend/src/    # React UI and quiz flow hook
└── README.md
```
>>>>>>> d6b51a8 (Initial commit: General Knowledge quiz app (React + FastAPI))
