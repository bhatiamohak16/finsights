# FinSight — AI-Powered Smart Expense Tracker

## Setup (no Docker)
```bash
git clone <your-repo-url>
cd finsight
cp .env.example .env
pnpm install
```

Start Postgres + Redis locally, then:
```bash
pnpm db:push
pnpm db:seed
pnpm dev
```

Login with: `demo@finsight.app` / `Demo@1234`

## Viva Q&A (2-line answers)

**Why Ollama over Gemini/OpenAI?**
Ollama runs fully offline, so data never leaves the local machine and costs stay zero.
It fits MCA demo constraints: predictable latency, no API keys, and privacy by design.

**Why cursor pagination over offset?**
Cursor pagination is stable under inserts/deletes and avoids duplicates or skips.
It scales better for large datasets because it doesn’t require scanning offsets.

**How does the two-tier AI parser work?**
First, a rule-based parser extracts amount/category with confidence in milliseconds.
Only if confidence < 0.85, Ollama refines the result; fallback always returns rules.

**How do JWT refresh tokens stay secure?**
Refresh tokens are httpOnly cookies and stored as hashed sessions in the DB.
Tokens rotate on every refresh, reducing replay risk and enabling server-side revocation.

**Why BullMQ for insight generation?**
Insights are compute-heavy and scheduled; BullMQ handles retries, scaling, and jobs.
Redis-backed queues are fast and reliable for background processing in Node.
