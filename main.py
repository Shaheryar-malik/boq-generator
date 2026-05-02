from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import boq

app = FastAPI(title="BOQ Generator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(boq.router, prefix="/api")
