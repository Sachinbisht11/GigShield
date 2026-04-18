from fastapi import APIRouter, HTTPException
from models import ApiResponse
from pydantic import BaseModel
from services import ml_service
from typing import Optional

router = APIRouter(prefix="/premium")


class ml_payload(BaseModel):
    precip_mm: Optional[float] = 20
    temperature_celsius: Optional[float] = 35
    humidity: Optional[float] = 70
    aqi: Optional[float] = 250
    hours_worked: Optional[float] = 8
    distance_km: Optional[float] = 120
    orders_completed: Optional[float] = 15
    avg_speed: Optional[float] = 25
    claims_last_week: Optional[float] = 1
    weekly_earning: Optional[float] = 5000
    hours_inactive: Optional[float] = 10
    base_price: Optional[float] = 50   # 🔥 ADD THIS


# ✅ SIMPLE BASE PREMIUM
@router.get("/calculate")
async def calculate_premium(worker_id: str):
    return ApiResponse(success=True, data={"premium": 50})


# ✅ ML PREMIUM (FIXED)
@router.post("/calculate/mocked")
async def calculate_premium_mocked(worker_id: str, payload: ml_payload):
    try:
        dynamic_payload = payload.model_dump()

        # ❌ REMOVE HARDCODE
        # dynamic_payload["base_price"] = 50

        # ✅ SAFETY (only if missing)
        if "base_price" not in dynamic_payload or dynamic_payload["base_price"] is None:
            dynamic_payload["base_price"] = 50

        ml_result = await ml_service.get_ml_prediction(dynamic_payload)

        return ApiResponse(
            success=True,
            data={
                "premium": ml_result.get("premium"),
                "risk_score": ml_result.get("risk_score"),
                "risk_level": ml_result.get("risk_level"),
                "fraud_status": ml_result.get("fraud_status"),
                "payout": ml_result.get("payout"),
                "claim_status": ml_result.get("claim_status"),
            }
        )

    except Exception as e:
        print("ML ERROR:", e)
        raise HTTPException(status_code=500, detail="ML failed")