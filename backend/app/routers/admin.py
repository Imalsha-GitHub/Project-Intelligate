from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db, User, UsageLog, ChatSession, ChatMessage
from ..schemas import UserResponse, UsageLogResponse, AdminUserUpdate
from ..auth import get_admin_user

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/users", response_model=List[UserResponse])
async def get_all_users(
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get all users (admin only)."""
    users = db.query(User).all()
    return users

@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    user_update: AdminUserUpdate,
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Update user details (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.role is not None:
        user.role = user_update.role
    if user_update.department is not None:
        user.department = user_update.department
    if user_update.is_active is not None:
        user.is_active = user_update.is_active
    
    db.commit()
    db.refresh(user)
    return user

@router.get("/usage-stats")
async def get_usage_stats(
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get platform usage statistics."""
    
    # Total users
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    
    # Total chat sessions
    total_sessions = db.query(ChatSession).count()
    
    # Total messages
    total_messages = db.query(ChatMessage).count()
    
    # Total tokens used
    total_tokens = db.query(ChatMessage).with_entities(
        db.func.sum(ChatMessage.tokens_used)
    ).scalar() or 0
    
    # Usage by department
    dept_usage = db.query(
        User.department,
        db.func.count(ChatSession.id).label('sessions')
    ).join(ChatSession).group_by(User.department).all()
    
    # Recent usage logs
    recent_logs = db.query(UsageLog).order_by(
        UsageLog.timestamp.desc()
    ).limit(10).all()
    
    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_sessions": total_sessions,
        "total_messages": total_messages,
        "total_tokens": total_tokens,
        "usage_by_department": [
            {"department": dept, "sessions": sessions} 
            for dept, sessions in dept_usage
        ],
        "recent_activity": recent_logs
    }

@router.get("/usage-logs", response_model=List[UsageLogResponse])
async def get_usage_logs(
    limit: int = 100,
    current_user = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get usage logs (admin only)."""
    logs = db.query(UsageLog).order_by(
        UsageLog.timestamp.desc()
    ).limit(limit).all()
    
    return logs
