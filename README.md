# KAIROS — Credit-Moment Engine

> *"Credit that finds the moment, not the application."*

KAIROS is a hackathon demo (Paytm Theme 3: Credit) that continuously reads synthetic merchant QR settlement signals, detects pre-restock cash-flow dips before a merchant would ever apply for a loan, scores the moment and repayment risk using scikit-learn, enforces a code-level **Decision Gateway**, and surfaces an explainable, plain-language credit offer inside a Paytm-style merchant app.

---

## Architecture

```
+-----------------------+       REST        +------------------------+
|  Next.js Frontend     | <---------------> |  FastAPI Backend       |
|  - Merchant App View  |   localhost:3000  |  - /merchants          |
|  - Judge Dashboard    |   localhost:8000  |  - /merchants/{id}/... |
+-----------------------+                   +-----------+------------+
                                                        |
                          +-----------------------------+-----------------------------+
                          |                             |                             |
                          v                             v                             v
                +-------------------+         +-------------------+         +-------------------+
                |  ML Scoring       |         |  Decision Gateway |         |  Gemini Explainer |
                |  (scikit-learn)   | ------> |  (gateway.py)     | ------> |  + SQLite Cache   |
                |  moment_score     |         |  AUTO_APPROVE     |         |  (kairos.db)      |
                |  risk_score       |         |  MANUAL_REVIEW    |         +-------------------+
                +-------------------+         |  NO_OFFER         |
                                              +-------------------+
```

---

## Setup & Run

### 1. Environment Variables
Copy `.env.example` to `.env` and add your Gemini API key:
```bash
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=...
```
*(If `GEMINI_API_KEY` is omitted, KAIROS uses a deterministic plain-language fallback so the demo still runs offline.)*

### 2. Generate Synthetic Data
```bash
python data/generate.py
```
Outputs `data/merchants.json` (50 merchants) and `data/transactions.csv` (4,500 daily QR settlement rows).

### 3. Start Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python -m pytest -v          # Run Decision Gateway unit tests
uvicorn main:app --reload    # Runs on http://localhost:8000
```

### 4. Start Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev                  # Runs on http://localhost:3000
```

---

## Golden Demo Path ("Meera's Store")

1. Open `http://localhost:3000` — **Merchant App** view loads **Meera's Store** (`meera-store-001`) by default.
2. Observe the 30-day QR settlement chart with the engineered **pre-restock dip** highlighted in orange (`#c85a28`).
3. See the pre-approved **₹15,000** offer card with the plain-language explanation and click **Accept in one tap** (simulated acceptance persisted in SQLite).
4. Switch to **Judge / Internal Dashboard** in the top bar:
   - Click **Show Decision Gateway Flow** to display the `Signal → Detect → Score → Match → Gateway → Branch A/B` diagram.
   - Filter by **MANUAL REVIEW** and click any merchant (e.g., *Singhania Textiles*) to inspect the exact signals and governance rule that routed it to Manual Underwriting instead of auto-approving.
