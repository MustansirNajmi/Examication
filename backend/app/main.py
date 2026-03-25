from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.client import connect_to_mongo, close_mongo_connection
from app.core.config import settings

from app.subjects.router import router as subject_router # Add this
from app.auth.router import router as auth_router
from app.admin.router import router as admin_router
from app.questions.router import router as question_router
from app.db.indexes import create_indexes
from app.search.router import router as search_router
from app.questions.ws_upload import router as ws_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- Startup Logic ---
    await connect_to_mongo()
    await create_indexes()
    yield
    # --- Shutdown Logic ---
    await close_mongo_connection()

app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan  # Hooking in the lifespan manager
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(subject_router)
app.include_router(question_router)
app.include_router(search_router)
app.include_router(ws_router)

@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "ok", 
        "project": settings.PROJECT_NAME,
        "version": "1.0.0"
    }