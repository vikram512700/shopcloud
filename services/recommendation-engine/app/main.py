import os

from fastapi import FastAPI
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest
from starlette.responses import Response

app = FastAPI(title="ShopCloud Recommendation Engine", version="0.1.0")
request_counter = Counter(
    "shopcloud_recommendation_engine_requests_total",
    "Total requests received by the recommendation engine.",
    ["endpoint"],
)

seed_recommendations = {
    "user-1": ["sku-hoodie", "sku-sneakers", "sku-watch"],
    "user-2": ["sku-backpack", "sku-headphones", "sku-keyboard"],
}


@app.get("/health")
async def health() -> dict:
    request_counter.labels(endpoint="/health").inc()
    return {"status": "ok", "service": "recommendation-engine", "environment": os.getenv("SHOPCLOUD_ENV", "development")}


@app.get("/ready")
async def ready() -> dict:
    request_counter.labels(endpoint="/ready").inc()
    return {"status": "ready", "service": "recommendation-engine"}


@app.get("/metrics")
async def metrics() -> Response:
    request_counter.labels(endpoint="/metrics").inc()
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.get("/api/v1/recommendations/{user_id}")
async def get_recommendations(user_id: str) -> dict:
    request_counter.labels(endpoint="/api/v1/recommendations").inc()
    return {
        "user_id": user_id,
        "recommended_skus": seed_recommendations.get(user_id, ["sku-featured-1", "sku-featured-2"]),
    }

