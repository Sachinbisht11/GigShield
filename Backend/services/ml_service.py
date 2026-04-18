import httpx

# ✅ use your local ML container
ML_API_URL = "http://192.168.0.108:8001/predict"


async def get_ml_prediction(payload: dict) -> dict:
    async with httpx.AsyncClient() as client:
        response = await client.post(ML_API_URL, json=payload)
        return response.json()