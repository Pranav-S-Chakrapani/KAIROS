# KAIROS — Credit-Moment Engine

> *"Credit that finds the moment, not the application."*

**KAIROS** is an embedded credit-moment engine built for Paytm Theme 3 (Credit). Instead of waiting for a small merchant to realize they are short on cash and fill out a loan application, KAIROS continuously reads daily QR settlement signals, detects pre-restock cash-flow dips before inventory runs out, scores both credit-moment likelihood and repayment risk using scikit-learn, enforces a code-level **Decision Gateway** (auto-approving high-confidence cases while routing low-confidence cases to Manual Underwriting), and surfaces an explainable, plain-language offer directly inside the merchant's app.

*(All merchant and transaction data is 100% synthetic.)*

---

## Product Walkthrough

### 1. Merchant App — Pre-Approved Credit Moment ("Meera's Store")
![Merchant App Offer](demo/screenshots/01-merchant-app-offer.png)

### 2. One-Tap Acceptance
![Merchant App Accepted](demo/screenshots/02-merchant-app-accepted.png)

### 3. Judge / Internal Dashboard
![Judge Dashboard](demo/screenshots/03-judge-dashboard.png)

### 4. Decision Gateway Governance Flow
![Decision Gateway Flow](demo/screenshots/04-decision-gateway-flow.png)

### 5. Signal Explainability & Manual Underwriting
![Manual Review Explainability](demo/screenshots/05-manual-review-explainability.png)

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

## Quick Start

### 1. Environment Variables
```bash
cp .env.example .env
# Set GEMINI_API_KEY=... (or set DEMO_MODE=true for offline/stage demos)
```

### 2. Generate Synthetic Data
```bash
python data/generate.py
```

### 3. Start Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python -m pytest -v
uvicorn main:app --reload
```

### 4. Start Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` — **Meera's Store** loads by default as the Golden Demo merchant. See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the 90-second stage walkthrough and [demo/backup.mp4](demo/backup.mp4) for the recorded demo.
