from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import PyPDF2
import io
from ..database import get_db, KnowledgeBase, PromptTemplate
from ..schemas import KnowledgeBaseResponse, PromptTemplateCreate, PromptTemplateResponse
from ..auth import get_current_active_user, get_admin_user
from ..config import settings
from ..ai_service import DEFAULT_PROMPT_TEMPLATES

router = APIRouter(prefix="/knowledge", tags=["knowledge"])

@router.post("/upload", response_model=KnowledgeBaseResponse)
async def upload_knowledge_file(
    file: UploadFile = File(...),
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Upload a knowledge base file (PDF or Markdown)."""
    
    # Validate file type
    file_extension = file.filename.split('.')[-1].lower()
    if file_extension not in settings.allowed_file_types_list:
        raise HTTPException(
            status_code=400, 
            detail=f"File type not allowed. Allowed types: {', '.join(settings.allowed_file_types_list)}"
        )
    
    # Validate file size
    content = await file.read()
    if len(content) > settings.max_upload_size:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {settings.max_upload_size} bytes"
        )
    
    # Extract text content
    try:
        if file_extension == 'pdf':
            text_content = extract_pdf_text(content)
        else:  # md, txt
            text_content = content.decode('utf-8')
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")
    
    # Save to database
    kb_entry = KnowledgeBase(
        filename=f"{file.filename}_{len(text_content)}",
        original_filename=file.filename,
        file_type=file_extension,
        content=text_content,
        uploaded_by=current_user.id
    )
    
    db.add(kb_entry)
    db.commit()
    db.refresh(kb_entry)
    
    return kb_entry

@router.get("/files", response_model=List[KnowledgeBaseResponse])
async def get_knowledge_files(
    current_user = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all knowledge base files."""
    files = db.query(KnowledgeBase).filter(
        KnowledgeBase.is_active == True
    ).order_by(KnowledgeBase.uploaded_at.desc()).all()
    
    return files

@router.delete("/files/{file_id}")
async def delete_knowledge_file(
    file_id: int,
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Delete a knowledge base file."""
    file_entry = db.query(KnowledgeBase).filter(
        KnowledgeBase.id == file_id
    ).first()
    
    if not file_entry:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_entry.is_active = False
    db.commit()
    
    return {"message": "File deleted successfully"}

def extract_pdf_text(content: bytes) -> str:
    """Extract text from PDF content."""
    pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
    text = ""
    
    for page in pdf_reader.pages:
        text += page.extract_text() + "\n"
    
    return text.strip()

# Prompt Templates
@router.get("/prompts", response_model=List[PromptTemplateResponse])
async def get_prompt_templates(
    category: str = None,
    current_user = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get prompt templates, optionally filtered by category."""
    query = db.query(PromptTemplate).filter(PromptTemplate.is_active == True)
    
    if category:
        query = query.filter(PromptTemplate.category == category)
    
    # Filter by user role
    user_role = current_user.role
    templates = query.all()
    
    # Filter templates based on roles (simple implementation for MVP)
    filtered_templates = []
    for template in templates:
        if not template.roles or template.roles == "all" or user_role in template.roles:
            filtered_templates.append(template)
    
    return filtered_templates

@router.post("/prompts", response_model=PromptTemplateResponse)
async def create_prompt_template(
    template: PromptTemplateCreate,
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Create a new prompt template."""
    db_template = PromptTemplate(
        title=template.title,
        description=template.description,
        prompt_text=template.prompt_text,
        category=template.category,
        roles=template.roles,
        created_by=current_user.id
    )
    
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    
    return db_template

@router.post("/prompts/initialize")
async def initialize_default_prompts(
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Initialize default prompt templates."""
    created_count = 0
    
    for template_data in DEFAULT_PROMPT_TEMPLATES:
        # Check if template already exists
        existing = db.query(PromptTemplate).filter(
            PromptTemplate.title == template_data["title"]
        ).first()
        
        if not existing:
            template = PromptTemplate(
                title=template_data["title"],
                description=template_data["description"],
                prompt_text=template_data["prompt_text"],
                category=template_data["category"],
                roles=template_data["roles"],
                created_by=current_user.id
            )
            db.add(template)
            created_count += 1
    
    db.commit()
    return {"message": f"Created {created_count} default prompt templates"}
