function CommentList({ comments }) {
  return (
    <div className="comments-section">

      <h2>Comments</h2>

      {comments.length === 0 ? (
        <p className="empty">
          No comments yet. Be the first!
        </p>
      ) : (
        comments.map((comment) => (
          <div
            className="comment-card"
            key={comment.id}
          >

            <div className="comment-header">

              <strong>
                {comment.username}
              </strong>

              <span className="safe-badge">
                ✓ Safe
              </span>

            </div>

            <p>
              {comment.comment_text}
            </p>

            <small>
              {new Date(
                comment.created_at
              ).toLocaleString()}
            </small>

          </div>
        ))
      )}

    </div>
  );
}

export default CommentList;