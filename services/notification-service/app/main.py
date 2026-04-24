import os
from typing import List

from fastapi import FastAPI
from pydantic import BaseModel
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest
from starlette.responses import Response

app = FastAPI(title="ShopCloud Notification Service", version="0.1.0")
request_counter = Counter(
    "shopcloud_notification_service_requests_total",
    "Total requests received by the notification service.",
    ["endpoint"],
)


class NotificationRequest(BaseModel):
    channel: str
    recipient: str
    message: str


notifications: List[NotificationRequest] = []


@app.get("/health")
async def health() -> dict:
    request_counter.labels(endpoint="/health").inc()
    return {"status": "ok", "service": "notification-service", "environment": os.getenv("SHOPCLOUD_ENV", "development")}


@app.get("/ready")
async def ready() -> dict:
    request_counter.labels(endpoint="/ready").inc()
    return {"status": "ready", "service": "notification-service"}


@app.get("/metrics")
async def metrics() -> Response:
    request_counter.labels(endpoint="/metrics").inc()
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.post("/api/v1/notifications", status_code=202)
async def queue_notification(payload: NotificationRequest) -> dict:
    request_counter.labels(endpoint="/api/v1/notifications").inc()
    notifications.append(payload)
    return {
        "status": "queued",
        "event_name": "notification.requested",
        "queued_notifications": len(notifications),
    }


@app.get("/api/v1/notifications")
async def list_notifications() -> list[dict]:
    request_counter.labels(endpoint="/api/v1/notifications:list").inc()
    return [item.model_dump() for item in notifications]

