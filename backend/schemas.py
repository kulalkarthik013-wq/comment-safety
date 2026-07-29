from pydantic import BaseModel, Field
from datetime import datetime


class CommentCreate(BaseModel):
    username: str = Field(..., min_length=2, max_length=30)
    comment_text: str = Field(..., min_length=1, max_length=500)


class CommentResponse(BaseModel):
    id: int
    username: str
    comment_text: str
    moderation_score: int
    category: str
    status: str
    reason: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True