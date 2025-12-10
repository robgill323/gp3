from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import assets, logs, ipintel, triage

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Bio-IP Triage", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assets.router)
app.include_router(logs.router)
app.include_router(ipintel.router)
app.include_router(triage.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Bio-IP Triage API"}
