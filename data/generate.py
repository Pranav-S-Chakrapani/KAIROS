"""Synthetic data generator for KAIROS credit-moment engine.

Generates 50 synthetic merchants (including the Golden Demo merchant "Meera's Store")
with 90 days of daily QR settlement data each, outputting:
  - data/merchants.json
  - data/transactions.csv
"""

from __future__ import annotations

import csv
import json
import math
import random
from datetime import date, timedelta
from pathlib import Path

SEED = 42
NUM_DAYS = 90
OUTPUT_DIR = Path(__file__).resolve().parent

CATEGORIES = [
    "Kirana & Groceries",
    "Pharmacy & Wellness",
    "Apparel & Footwear",
    "Electronics & Mobile",
    "Cafe & Bakery",
    "Hardware & Paints",
    "Stationery & Books",
    "Salon & Personal Care",
]

CITIES = [
    "Bengaluru",
    "Mumbai",
    "Delhi",
    "Pune",
    "Hyderabad",
    "Jaipur",
    "Ahmedabad",
    "Chennai",
]

MERCHANT_NAMES = [
    "Meera's Store",  # Golden Demo (index 0)
    "Sharma Kirana Mart",
    "Lakshmi Medicals",
    "Patel Electronics",
    "Verma Bakery & Sweets",
    "Gupta Hardware",
    "Rao Fresh Foods",
    "Singhania Textiles",
    "Kulkarni Stationery",
    "Nair Provision Store",
    "Agarwal General Store",
    "Desai Pharmacy",
    "Joshi Mobile Hub",
    "Iyer Coffee Roasters",
    "Malhotra Menswear",
    "Reddy Supermart",
    "Chatterjee Books",
    "Mehta Beauty Studio",
    "Kapoor Dairy & Groceries",
    "Bhatia Footcare",
    "Nambiar Spices",
    "Tiwari Agro & Seeds",
    "Chopra Opticals",
    "Menon Organic Mart",
    "Kaur Boutique",
    "Dasgupta Sweets",
    "Bansal Paints",
    "Srivastava Chemists",
    "Pillai Hardware",
    "Goyal Dry Fruits",
    "Bose Electronics",
    "Trivedi Florals",
    "Rathore Garments",
    "Saxena Provisioners",
    "Mukherjee Tea House",
    "Khatri Footwear",
    "Subramanian Kirana",
    "Vyas Ayurvedic",
    "Dutta Sports",
    "Ahuja Bakers",
    "Shetty Coastal Mart",
    "Pandey Book Depot",
    "Khanna Home Decor",
    "Garg Wellness",
    "Venkatesh Fruits",
    "Mishra Telecom",
    "Bhatt Cosmetics",
    "Rajput Auto Spares",
    "Sengupta Crafts",
    "Thakur Minimart",
]


def generate_daily_series(
    rng: random.Random,
    base_daily_sales: float,
    has_dip_pattern: bool,
    dip_cycle_days: int,
    active_dip_now: bool,
    dip_severity: float,
    dip_duration: int,
    end_date: date,
) -> list[dict]:
    """Generate 90 days of daily QR settlement records for a single merchant."""
    records = []
    start_date = end_date - timedelta(days=NUM_DAYS - 1)

    # Determine dip windows if the merchant has a pre-restock dip pattern
    dip_days: set[int] = set()
    restock_days: set[int] = set()

    if has_dip_pattern:
        if active_dip_now:
            # Place historical dips at cycle intervals working backwards from day 89
            # so that days 87..89 (or 88..89) are in an active dip right now.
            current_dip_start = NUM_DAYS - dip_duration
            for d in range(current_dip_start, NUM_DAYS):
                dip_days.add(d)
            # Historical cycles before the current active dip
            prev_end = current_dip_start - dip_cycle_days
            while prev_end >= 5:
                for d in range(max(0, prev_end - dip_duration + 1), prev_end + 1):
                    dip_days.add(d)
                # Followed by a cash-driven restock bump 1-2 days after dip
                for r in range(prev_end + 1, min(NUM_DAYS, prev_end + 3)):
                    restock_days.add(r)
                prev_end -= dip_cycle_days
        else:
            # Dips occurred earlier in the 90-day window, not right now
            cursor = rng.randint(12, 22)
            while cursor < NUM_DAYS - 10:
                for d in range(cursor, min(NUM_DAYS - 10, cursor + dip_duration)):
                    dip_days.add(d)
                for r in range(cursor + dip_duration, min(NUM_DAYS - 8, cursor + dip_duration + 2)):
                    restock_days.add(r)
                cursor += dip_cycle_days

    for day_idx in range(NUM_DAYS):
        tx_date = start_date + timedelta(days=day_idx)
        # Weekly seasonality: weekends +12%
        weekday_mult = 1.12 if tx_date.weekday() >= 5 else 0.96
        # Gentle monthly wave
        seasonal_mult = 1.0 + 0.08 * math.sin(2 * math.pi * day_idx / 30.0)
        noise = rng.uniform(0.92, 1.08)

        sales = base_daily_sales * weekday_mult * seasonal_mult * noise

        is_dip = day_idx in dip_days
        if is_dip:
            sales *= 1.0 - dip_severity
        elif day_idx in restock_days:
            sales *= rng.uniform(1.12, 1.25)

        tx_count = max(5, int(round(sales / rng.uniform(180, 320))))
        records.append(
            {
                "date": tx_date.isoformat(),
                "qr_settlement_inr": round(sales, 2),
                "tx_count": tx_count,
                "is_engineered_dip": is_dip,
            }
        )

    return records


def main() -> None:
    rng = random.Random(SEED)
    end_date = date(2026, 12, 17)

    merchants = []
    all_transactions = []

    # Indices 1..9 have engineered pre-restock dip patterns (9 merchants + Meera = 10 total)
    # Indices 1..6: active dip now + good repayment (AUTO_APPROVE candidates)
    # Indices 7..9: active dip now + weak repayment (MANUAL_REVIEW candidates)
    # Indices 10..12: historical dip pattern, not active now (NO_OFFER candidates)
    for idx, name in enumerate(MERCHANT_NAMES):
        if idx == 0:
            # Golden Demo Merchant: Meera's Store
            merchant_id = "meera-store-001"
            category = "Kirana & Groceries"
            city = "Bengaluru"
            base_daily_sales = 12500.0
            has_dip_pattern = True
            dip_cycle_days = 25
            active_dip_now = True
            dip_severity = 0.42
            dip_duration = 3
            on_time = 14
            missed = 0
            typical_restock_inr = 15000
        else:
            merchant_id = f"merch-{idx:03d}"
            category = CATEGORIES[idx % len(CATEGORIES)]
            city = CITIES[idx % len(CITIES)]
            base_daily_sales = round(rng.uniform(5500, 24000), -2)
            typical_restock_inr = int(round(base_daily_sales * 1.25 / 1000.0) * 1000)

            if 1 <= idx <= 6:
                has_dip_pattern = True
                dip_cycle_days = rng.randint(21, 30)
                active_dip_now = True
                dip_severity = rng.uniform(0.32, 0.48)
                dip_duration = rng.randint(2, 4)
                on_time = rng.randint(8, 16)
                missed = rng.choice([0, 0, 1])
            elif 7 <= idx <= 9:
                has_dip_pattern = True
                dip_cycle_days = rng.randint(22, 28)
                active_dip_now = True
                dip_severity = rng.uniform(0.35, 0.48)
                dip_duration = rng.randint(2, 4)
                on_time = rng.randint(2, 5)
                missed = rng.randint(3, 6)
            elif 10 <= idx <= 12:
                has_dip_pattern = True
                dip_cycle_days = rng.randint(21, 30)
                active_dip_now = False
                dip_severity = rng.uniform(0.30, 0.45)
                dip_duration = rng.randint(2, 3)
                on_time = rng.randint(6, 12)
                missed = rng.randint(0, 2)
            else:
                has_dip_pattern = False
                dip_cycle_days = rng.randint(21, 30)
                active_dip_now = False
                dip_severity = 0.0
                dip_duration = 0
                on_time = rng.randint(4, 15)
                missed = rng.randint(0, 4)

        series = generate_daily_series(
            rng=rng,
            base_daily_sales=base_daily_sales,
            has_dip_pattern=has_dip_pattern,
            dip_cycle_days=dip_cycle_days,
            active_dip_now=active_dip_now,
            dip_severity=dip_severity,
            dip_duration=dip_duration,
            end_date=end_date,
        )

        merchants.append(
            {
                "merchant_id": merchant_id,
                "name": name,
                "category": category,
                "city": city,
                "is_golden_demo": idx == 0,
                "base_daily_sales_inr": base_daily_sales,
                "typical_restock_amount_inr": typical_restock_inr,
                "dip_cycle_days": dip_cycle_days,
                "has_dip_pattern": has_dip_pattern,
                "on_time_repayments": on_time,
                "missed_repayments": missed,
            }
        )

        for row in series:
            all_transactions.append(
                {
                    "merchant_id": merchant_id,
                    "date": row["date"],
                    "qr_settlement_inr": row["qr_settlement_inr"],
                    "tx_count": row["tx_count"],
                    "is_engineered_dip": row["is_engineered_dip"],
                }
            )

    merchants_path = OUTPUT_DIR / "merchants.json"
    tx_path = OUTPUT_DIR / "transactions.csv"

    with merchants_path.open("w", encoding="utf-8") as f:
        json.dump(merchants, f, indent=2)

    with tx_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "merchant_id",
                "date",
                "qr_settlement_inr",
                "tx_count",
                "is_engineered_dip",
            ],
        )
        writer.writeheader()
        writer.writerows(all_transactions)

    print(f"Generated {len(merchants)} merchants -> {merchants_path}")
    print(f"Generated {len(all_transactions)} transactions -> {tx_path}")


if __name__ == "__main__":
    main()
