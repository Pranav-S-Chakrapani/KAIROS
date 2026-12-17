# KAIROS — Live Stage Demo Script (90-Second Walkthrough)

*Designed for a 3-minute hackathon pitch slot (~60s problem/architecture, 90s live demo, 30s Q&A/wrap).*

---

### 0:00 – 0:20 | The Hook & Merchant App (Meera's Store)
- **Screen:** `http://localhost:3000` — **Merchant App** view (defaulting to **Meera's Store**).
- **Say:**
  > "Meet Meera. She runs a kirana store in Bengaluru and settles her daily sales through Paytm QR. Normally, when her inventory runs low, she'd have to realize she's short on cash, hunt for a loan, and fill out a 10-step form. With KAIROS, **credit finds the moment, not the application.**"

### 0:20 – 0:45 | Signal Detection & Plain-Language Offer
- **Action:** Point to the **30-day QR Settlement Chart** inside the phone frame, then to the **₹15,000 Pre-Approved Offer Card**.
- **Say:**
  > "Over the last 3 days, Meera's QR settlements dipped 40% below her 30-day average—right before her usual 25-day restock cycle. Our scikit-learn model scores this as a 99% credit-moment with a 100% repayment confidence score. And instead of throwing jargon at her, Gemini translates the signal into plain language: *'Your QR sales dipped 40% ahead of your usual restock — here's ₹15,000 to cover inventory, pre-approved based on your 14 on-time repayments.'*"

### 0:45 – 0:55 | One-Tap Acceptance
- **Action:** Click **"Accept in one tap"** on the offer card.
- **Say:**
  > "One tap—and the ₹15,000 is credited to her settlement account. Zero forms, zero friction."

### 0:55 – 1:15 | Judge / Internal Dashboard & Decision Gateway
- **Action:** Click **"Judge / Internal Dashboard"** in the top navigation bar, then click **"Show Decision Gateway Flow"**.
- **Say:**
  > "Now let's look under the hood for risk and governance. Across 50 synthetic merchants, KAIROS runs a strict **Decision Gateway** enforced in code—not just the UI. High-moment, high-confidence cases auto-approve. But what if a merchant has a sales dip *and* a weak repayment record?"

### 1:15 – 1:30 | Governance in Action (Manual Underwriting)
- **Action:** Click the **"MANUAL REVIEW"** filter pill, then click **Singhania Textiles** in the table.
- **Say:**
  > "Take Singhania Textiles: 99% moment score, 33% sales drop—but 5 missed repayments give them a 0.01 risk score. KAIROS **never** silently auto-approves low-confidence cases; it routes them straight to Manual Underwriting, with every triggering signal explained right here. Thank you."
