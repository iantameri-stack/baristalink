from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import applications, baristas, ratings, roster, shifts, shops


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="BaristaLink API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(shops.router,        prefix="/shops",        tags=["shops"])
app.include_router(shifts.router,       prefix="/shifts",       tags=["shifts"])
app.include_router(applications.router, prefix="/applications", tags=["applications"])
app.include_router(baristas.router,     prefix="/baristas",     tags=["baristas"])
app.include_router(ratings.router,      prefix="/ratings",      tags=["ratings"])
app.include_router(roster.router,       prefix="/roster",       tags=["roster"])


@app.get("/health")
async def health():
    return {"status": "ok"}
