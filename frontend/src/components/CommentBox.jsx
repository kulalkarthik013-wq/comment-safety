import { useState } from "react";
import { createComment } from "../services/api";

function CommentBox({ onCommentAdded }) {
  const [username, setUsername] = useState("");
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage(null);

    if (!username.trim()) {
      setMessage({
        type: "error",
        text: "Please enter your username.",
      });
      return;
    }

    if (!comment.trim()) {
      setMessage({
        type: "error",
        text: "Please enter a comment.",
      });
      return;
    }

    try {
      setLoading(true);

      const result = await createComment(
        username,
        comment
      );

      setMessage({
        type: "success",
        text: "✓ Comment posted successfully!",
      });

      setComment("");

      if (onCommentAdded) {
        onCommentAdded(result);
      }

    } catch (error) {

      const detail = error.response?.data?.detail;

      setMessage({
        type: "error",
        text:
          detail?.message ||
          "Comment was blocked by moderation.",
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comment-box">

      <h2>Share your thoughts</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          placeholder="Your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={30}
        />

        <textarea
          placeholder="Write a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
        />

        <div className="comment-footer">

          <span>
            {comment.length}/500
          </span>

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Checking..." : "Post Comment"}
          </button>

        </div>

      </form>

      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

    </div>
  );
}

export default CommentBox;