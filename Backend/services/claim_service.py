from constants import ClaimStatus, ClaimType
from models import Claims
from database import claims
import random
from services import ml_service


async def insert_claim(worker_id: str, policy_id: str, trigger_event_id: str) -> str:

    # 🔥 RANDOM STATUS
    rand = random.random()

    if rand < 0.7:
        status = ClaimStatus.AUTO_APPROVED
    elif rand < 0.9:
        status = ClaimStatus.MANUAL_REVIEW
    else:
        status = ClaimStatus.REJECTED

    # 🔥 CALL ML (ONLY ONCE)
    ml_result = await ml_service.get_ml_prediction({
        "precip_mm": 20,
        "temperature_celsius": 35,
        "humidity": 70,
        "aqi": 250,
        "hours_worked": 8,
        "distance_km": 120,
        "orders_completed": 15,
        "avg_speed": 25,
        "claims_last_week": 1,
        "weekly_earning": 5000,
        "hours_inactive": 10,
        "base_price": 50,
    })

    payout = ml_result.get("payout", 0)

    # 🔥 FINAL CLAIM OBJECT
    claim = Claims(
        worker_id=worker_id,
        policy_id=policy_id,
        trigger_event_id=trigger_event_id,
        claim_amount=round(payout, 2),   # ✅ SAME EVERYWHERE
        claim_type=ClaimType.FULL_DAY,
        status=status.value,
        fraud_checks={}
    )

    result = await claims.create_claim(claim)
    return result


async def create_claim_bulk(workers: list[dict], trigger_event_id: str) -> int:
    count = 0

    for w in workers:
        try:
            await insert_claim(
                worker_id=w["worker_id"],
                policy_id=w["policy_id"],
                trigger_event_id=trigger_event_id
            )
            count += 1
        except Exception as e:
            print("CLAIM ERROR:", e)

    return count