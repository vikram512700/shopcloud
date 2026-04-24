import os
from typing import Dict

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest
from starlette.responses import Response

app = FastAPI(title="ShopCloud User Service", version="0.1.0")
request_counter = Counter(
    "shopcloud_user_service_requests_total",
    "Total requests received by the user service.",
    ["endpoint"],
)


class UserCreate(BaseModel):
    email: str
    full_name: str


class User(UserCreate):
    user_id: str


users: Dict[str, User] = {}


def next_user_id() -> str:
    return f"user-{len(users) + 1}"


@app.get("/health")
async def health() -> dict:
    request_counter.labels(endpoint="/health").inc()
    return {"status": "ok", "service": "user-service", "environment": os.getenv("SHOPCLOUD_ENV", "development")}


@app.get("/ready")
async def ready() -> dict:
    request_counter.labels(endpoint="/ready").inc()
    return {"status": "ready", "service": "user-service"}


@app.get("/metrics")
async def metrics() -> Response:
    request_counter.labels(endpoint="/metrics").inc()
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.post("/api/v1/users", response_model=User, status_code=201)
async def create_user(payload: UserCreate) -> User:
    request_counter.labels(endpoint="/api/v1/users:create").inc()
    user = User(user_id=next_user_id(), **payload.model_dump())
    users[user.user_id] = user
    return user


@app.get("/api/v1/users", response_model=list[User])
async def list_users() -> list[User]:
    request_counter.labels(endpoint="/api/v1/users:list").inc()
    return list(users.values())


@app.get("/api/v1/users/{user_id}", response_model=User)
async def get_user(user_id: str) -> User:
    request_counter.labels(endpoint="/api/v1/users:get").inc()
    user = users.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail=f"User {user_id} was not found.")
    return user

