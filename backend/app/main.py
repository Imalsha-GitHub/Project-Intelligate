from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from .config import settings
from .database import create_tables, get_db, User
from .auth import get_password_hash
from .routers import auth, chat, knowledge, admin
from .ai_service import DEFAULT_PROMPT_TEMPLATES
from .database import PromptTemplate
from sqlalchemy.orm import Session

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting Project Intelligate API...")
    
    # Create database tables
    create_tables()
    
    # Create default admin user if it doesn't exist
    db = next(get_db())
    try:
        admin_user = db.query(User).filter(User.email == "admin@intelligate.com").first()
        if not admin_user:
            admin_user = User(
                email="admin@intelligate.com",
                username="admin",
                hashed_password=get_password_hash("aurora_admin_2024"),
                role="admin",
                department="IT"
            )
            db.add(admin_user)
            db.commit()
            print("✅ Default admin user created: admin@intelligate.com / aurora_admin_2024")
        
        # Initialize default prompt templates
        existing_prompts = db.query(PromptTemplate).count()
        if existing_prompts == 0:
            for template_data in DEFAULT_PROMPT_TEMPLATES:
                template = PromptTemplate(
                    title=template_data["title"],
                    description=template_data["description"],
                    prompt_text=template_data["prompt_text"],
                    category=template_data["category"],
                    roles=template_data["roles"],
                    created_by=admin_user.id
                )
                db.add(template)
            db.commit()
            print(f"✅ Initialized {len(DEFAULT_PROMPT_TEMPLATES)} default prompt templates")
        
    finally:
        db.close()
    
    print("🌟 Project Intelligate API is ready!")
    yield
    
    # Shutdown
    print("👋 Shutting down Project Intelligate API...")

# Create FastAPI app
app = FastAPI(
    title="Project Intelligate API",
    description="Internal AI Assistant API ",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(knowledge.router)
app.include_router(admin.router)

@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to Project Intelligate API",
        "version": "1.0.0",
        "description": "Internal AI Assistant "
    }

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "Project Intelligate API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
