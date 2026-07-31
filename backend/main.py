from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import engine, get_db, Base
from models import Comment
from schemas import CommentCreate, CommentResponse
from moderation import moderate_comment
from sqlalchemy import or_


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="SafeComment API",
    description="Smart social media comment moderation API",
    version="1.0.0"
)


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "SafeComment backend is running"
    }


@app.post("/comments/check")
def check_comment(comment: CommentCreate):

    result = moderate_comment(comment.comment_text)

    return {
        "allowed": result["status"] == "approved",
        "score": result["score"],
        "category": result["category"],
        "status": result["status"],

        # AI sentiment information
        "sentiment": result.get("sentiment", "unknown"),
        "sentiment_confidence": result.get(
            "sentiment_confidence",
            0
        ),

        "reasons": result["reasons"]
    }


@app.post("/comments", response_model=CommentResponse)
def create_comment(
    comment: CommentCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------
    # MODERATION
    # --------------------------------------------------

    result = moderate_comment(comment.comment_text)

    # --------------------------------------------------
    # CHECK DUPLICATE
    # --------------------------------------------------

    existing_comment = (
    db.query(Comment)
    .filter(
        Comment.username == comment.username,
        func.lower(Comment.comment_text)
        == comment.comment_text.strip().lower()
    )
    .first()
)

    if existing_comment:

        # Save duplicate as spam history
        duplicate_comment = Comment(
            username=comment.username,
            comment_text=comment.comment_text,
            moderation_score=60,
            category="spam",
            status="blocked",
            reason="This comment has already been posted"
        )

        db.add(duplicate_comment)
        db.commit()
        db.refresh(duplicate_comment)

        raise HTTPException(
            status_code=400,
            detail={
                "message": "Duplicate comment blocked",
                "score": 60,
                "category": "spam",
                "status": "blocked",
                "reasons": [
                    "This comment has already been posted"
                ]
            }
        )

    # --------------------------------------------------
    # BLOCKED COMMENT
    # SAVE FOR ADMIN HISTORY
    # BUT DO NOT PUBLISH
    # --------------------------------------------------

    if result["status"] == "blocked":

        blocked_comment = Comment(
            username=comment.username,
            comment_text=comment.comment_text,
            moderation_score=result["score"],
            category=result["category"],
            status="blocked",
            reason=", ".join(result["reasons"])
        )

        db.add(blocked_comment)
        db.commit()
        db.refresh(blocked_comment)

        raise HTTPException(
            status_code=400,
            detail={
                "message": "Comment blocked",
                "score": result["score"],
                "category": result["category"],
                "status": "blocked",
                "sentiment": result.get(
                    "sentiment",
                    "unknown"
                ),
                "sentiment_confidence": result.get(
                    "sentiment_confidence",
                    0
                ),
                "reasons": result["reasons"]
            }
        )

    # --------------------------------------------------
    # WARNING COMMENT
    # SAVE FOR ADMIN HISTORY
    # BUT DO NOT PUBLISH
    # --------------------------------------------------

    if result["status"] == "warning":

        warning_comment = Comment(
            username=comment.username,
            comment_text=comment.comment_text,
            moderation_score=result["score"],
            category=result["category"],
            status="warning",
            reason=", ".join(result["reasons"])
        )

        db.add(warning_comment)
        db.commit()
        db.refresh(warning_comment)

        raise HTTPException(
            status_code=400,
            detail={
                "message": "Please edit your comment",
                "score": result["score"],
                "category": result["category"],
                "status": "warning",
                "reasons": result["reasons"]
            }
        )

    # --------------------------------------------------
    # APPROVED COMMENT
    # --------------------------------------------------

    new_comment = Comment(
        username=comment.username,
        comment_text=comment.comment_text,
        moderation_score=result["score"],
        category=result["category"],
        status="approved",
        reason=", ".join(result["reasons"])
    )

    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    return new_comment

@app.get("/comments", response_model=list[CommentResponse])
def get_comments(
    db: Session = Depends(get_db)
):

    comments = (
        db.query(Comment)
        .filter(Comment.status == "approved")
        .order_by(Comment.created_at.desc())
        .all()
    )

    return comments
@app.get("/comments/search", response_model=list[CommentResponse])
def search_comments(
    query: str,
    db: Session = Depends(get_db)
):
    comments = (
        db.query(Comment)
        .filter(
            or_(
                Comment.username.ilike(f"%{query}%"),
                Comment.comment_text.ilike(f"%{query}%"),
                Comment.status.ilike(f"%{query}%"),
                Comment.category.ilike(f"%{query}%")
            )
        )
        .order_by(Comment.created_at.desc())
        .all()
    )

    return comments

@app.get("/comments/all", response_model=list[CommentResponse])
def get_all_comments(
    db: Session = Depends(get_db)
):

    return (
        db.query(Comment)
        .order_by(Comment.created_at.desc())
        .all()
    )


@app.get("/comments/stats")
def get_stats(
    db: Session = Depends(get_db)
):

    total = db.query(Comment).count()

    approved = (
        db.query(Comment)
        .filter(
            Comment.status == "approved"
        )
        .count()
    )

    blocked = (
        db.query(Comment)
        .filter(
            Comment.status == "blocked"
        )
        .count()
    )

    spam = (
        db.query(Comment)
        .filter(
            Comment.category == "spam"
        )
        .count()
    )

    abusive = (
        db.query(Comment)
        .filter(
            Comment.category == "abusive"
        )
        .count()
    )

    negative = (
        db.query(Comment)
        .filter(
            Comment.category == "negative"
        )
        .count()
    )

    warning = (
        db.query(Comment)
        .filter(
            Comment.status == "warning"
        )
        .count()
    )

    return {
        "total": total,
        "approved": approved,
        "blocked": blocked,
        "spam": spam,
        "abusive": abusive,
        "negative": negative,
        "warning": warning
    }


@app.delete("/comments/{comment_id}")
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db)
):

    comment = (
        db.query(Comment)
        .filter(Comment.id == comment_id)
        .first()
    )

    if not comment:
        raise HTTPException(
            status_code=404,
            detail="Comment not found"
        )

    db.delete(comment)
    db.commit()

    return {
        "message": "Comment deleted successfully"
    }
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )