from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime

from database import Base


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(30), nullable=False)
    comment_text = Column(Text, nullable=False)

    moderation_score = Column(Integer, nullable=False)
    category = Column(String(30), nullable=False)
    status = Column(String(20), nullable=False)
    reason = Column(String(255), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)