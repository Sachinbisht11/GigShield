from datetime import datetime, timezone
from services import claim_service
from constants import EventType, Severity
from database import trigger_events
from models import TriggerEvents


async def create_trigger(event_type: EventType, source: str = "Mocked"):
    event = TriggerEvents(
        event_type=event_type,
        source=source,
        state="Delhi",
        city="Delhi",
        zone="Zone-1",
        threshold_value="50",
        severity=Severity.RED,
        start_time=datetime.now(timezone.utc),
        is_active=True,
        affected_workers=[]
    )

    return await trigger_events.create_trigger_event(event)


async def simulate_trigger(event: EventType, worker_id: str) -> int:
    trigger_id = await create_trigger(event)

    info = [{
        "worker_id": worker_id,
        "policy_id": "temp_policy"
    }]

    return await claim_service.create_claim_bulk(info, trigger_id)