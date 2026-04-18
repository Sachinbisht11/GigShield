from fastapi import APIRouter
from services import trigger_service
from constants import EventType
from models import ApiResponse

router = APIRouter(prefix="/trigger")


@router.get("/simulate")
async def simulate(event: EventType, worker_id: str):
    count = await trigger_service.simulate_trigger(event, worker_id)
    return ApiResponse(success=True, data={"claims_created": count})