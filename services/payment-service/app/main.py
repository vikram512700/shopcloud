import os
from typing import Dict

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest
from starlette.responses import Response

app = FastAPI(title="ShopCloud Payment Service", version="0.1.0")
request_counter = Counter(
    "shopcloud_payment_service_requests_total",
    "Total requests received by the payment service.",
    ["endpoint"],
)


class PaymentRequest(BaseModel):
    order_id: str
    amount: float
    currency: str = "USD"
    method: str = "card"


class Payment(BaseModel):
    payment_id: str
    order_id: str
    amount: float
    currency: str
    method: str
    status: str


payments: Dict[str, Payment] = {}


def next_payment_id() -> str:
    return f"pay-{len(payments) + 1}"


@app.get("/health")
async def health() -> dict:
    request_counter.labels(endpoint="/health").inc()
    return {"status": "ok", "service": "payment-service", "environment": os.getenv("SHOPCLOUD_ENV", "development")}


@app.get("/ready")
async def ready() -> dict:
    request_counter.labels(endpoint="/ready").inc()
    return {"status": "ready", "service": "payment-service"}


@app.get("/metrics")
async def metrics() -> Response:
    request_counter.labels(endpoint="/metrics").inc()
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.post("/api/v1/payments/authorize", response_model=Payment, status_code=201)
async def authorize_payment(payload: PaymentRequest) -> Payment:
    request_counter.labels(endpoint="/api/v1/payments/authorize").inc()
    status = "authorized" if payload.amount > 0 else "failed"
    payment = Payment(payment_id=next_payment_id(), status=status, **payload.model_dump())
    payments[payment.payment_id] = payment
    return payment


@app.post("/api/v1/payments/{payment_id}/capture", response_model=Payment)
async def capture_payment(payment_id: str) -> Payment:
    request_counter.labels(endpoint="/api/v1/payments/capture").inc()
    payment = payments.get(payment_id)
    if not payment:
        raise HTTPException(status_code=404, detail=f"Payment {payment_id} was not found.")
    payment.status = "captured"
    payments[payment_id] = payment
    return payment

