from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    role: str = "user"
    department: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None

# Chat schemas
class ChatMessageCreate(BaseModel):
    content: str
    session_id: Optional[int] = None

class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    timestamp: datetime
    tokens_used: int
    
    class Config:
        from_attributes = True

class ChatSessionResponse(BaseModel):
    id: int
    title: Optional[str]
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageResponse] = []
    
    class Config:
        from_attributes = True

# Knowledge Base schemas
class KnowledgeBaseUpload(BaseModel):
    filename: str
    content: str
    file_type: str

class KnowledgeBaseResponse(BaseModel):
    id: int
    filename: str
    original_filename: str
    file_type: str
    uploaded_at: datetime
    is_active: bool
    
    class Config:
        from_attributes = True

# Prompt Template schemas
class PromptTemplateCreate(BaseModel):
    title: str
    description: Optional[str]
    prompt_text: str
    category: str
    roles: Optional[str] = None

class PromptTemplateResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    prompt_text: str
    category: str
    roles: Optional[str]
    created_at: datetime
    is_active: bool
    
    class Config:
        from_attributes = True

# Usage Log schemas
class UsageLogResponse(BaseModel):
    id: int
    endpoint: str
    tokens_used: int
    cost: Optional[str]
    timestamp: datetime
    
    class Config:
        from_attributes = True

# Admin schemas
class AdminUserUpdate(BaseModel):
    role: Optional[str] = None
    department: Optional[str] = None
    is_active: Optional[bool] = None
