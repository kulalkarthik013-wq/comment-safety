import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function AdminDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    blocked: 0,
    spam: 0,
    abusive: 0,
  });
 

  const [comments, setComments] = useState([]);
const [allComments, setAllComments] = useState([]);
const [search, setSearch] = useState("");

const handleSearch = () => {
  const keyword = search.trim().toLowerCase();

  // Empty search → show all comments
  if (!keyword) {
    setComments(allComments);
    return;
  }

  const filteredComments = allComments.filter(
    (comment) =>
      comment.username?.toLowerCase().includes(keyword) ||
      comment.comment_text?.toLowerCase().includes(keyword) ||
      comment.category?.toLowerCase().includes(keyword) ||
      comment.status?.toLowerCase().includes(keyword)
  );

  setComments(filteredComments);
};


const loadDashboard = async () => {
  try {
    const [statsResponse, commentsResponse] =
      await Promise.all([
        axios.get(`${API}/comments/stats`),
        axios.get(`${API}/comments/all`),
      ]);

    setStats(statsResponse.data);

    // Store original complete list
    setAllComments(commentsResponse.data);

    // Display list
    setComments(commentsResponse.data);

  } catch (error) {
    console.error("Dashboard loading failed:", error);
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  loadDashboard();
}, []);


const deleteComment = async (id) => {
  try {
    await axios.delete(`${API}/comments/${id}`);

    // Remove from displayed comments
    setComments((previous) =>
      previous.filter(
        (comment) => comment.id !== id
      )
    );

    // Also remove from original comments
    setAllComments((previous) =>
      previous.filter(
        (comment) => comment.id !== id
      )
    );

    // Update total
    setStats((previous) => ({
      ...previous,
      total: Math.max(0, previous.total - 1),
    }));

  } catch (error) {
    console.error("Delete failed:", error);
  }
};
  return (
    <div className="dashboard">

      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <div className="dashboard-top">

        <div>
          <h1>Dashboard</h1>

          <p>
            Monitor comment activity and moderation
            in real time.
          </p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={loadDashboard}
        >
          ↻ Refresh
        </button>

      </div>


      {/* ================================= */}
      {/* STAT CARDS */}
      {/* ================================= */}

      <div className="dashboard-cards">

        {/* TOTAL */}

        <div className="dashboard-card total-card">

          <div className="card-top">
            <div className="card-icon">
              💬
            </div>

            <span className="card-label">
              ALL COMMENTS
            </span>
          </div>

          <div className="card-number">
            {stats.total}
          </div>

          <p>
            Total comments received
          </p>

        </div>


        {/* BLOCKED */}

        <div className="dashboard-card blocked-card">

          <div className="card-top">
            <div className="card-icon">
              🚫
            </div>

            <span className="card-label">
              BLOCKED
            </span>
          </div>

          <div className="card-number">
            {stats.blocked}
          </div>

          <p>
            Comments prevented
          </p>

        </div>


        {/* SPAM */}

        <div className="dashboard-card spam-card">

          <div className="card-top">
            <div className="card-icon">
              ⚠️
            </div>

            <span className="card-label">
              SPAM
            </span>
          </div>

          <div className="card-number">
            {stats.spam}
          </div>

          <p>
            Spam activity detected
          </p>

        </div>


        {/* ABUSIVE */}

        <div className="dashboard-card abusive-card">

          <div className="card-top">
            <div className="card-icon">
              🔴
            </div>

            <span className="card-label">
              ABUSIVE
            </span>
          </div>

          <div className="card-number">
            {stats.abusive}
          </div>

          <p>
            Inappropriate comments
          </p>

        </div>

      </div>
    

<div className="search-box">
    <input
        type="text"
        placeholder="Search username, comment..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
    />

    <button onClick={handleSearch}>
        🔍 Search
    </button>
</div>

      {/* ================================= */}
      {/* HISTORY */}
      {/* ================================= */}

      <div className="history-section">

        <div className="history-header">

          <div>
            <h2>Moderation History</h2>

            <p>
              Recent comment moderation activity
            </p>
          </div>

          <div className="history-count">
            {comments.length} records
          </div>

        </div>


        {comments.length === 0 ? (

          <div className="empty-history">
            <div>💬</div>

            <h3>
              No comments yet
            </h3>

            <p>
              Moderated comments will appear here.
            </p>
          </div>

        ) : (

          <div className="modern-table-wrapper">

            <table className="modern-table">

              <thead>

                <tr>

                  <th>
                    USER
                  </th>

                  <th>
                    COMMENT
                  </th>

                  <th>
                    SCORE
                  </th>

                  <th>
                    CATEGORY
                  </th>

                  <th>
                    STATUS
                  </th>

                  <th>
                    ACTION
                  </th>

                </tr>

              </thead>


              <tbody>

                {comments.map((comment) => (

                  <tr key={comment.id}>

                    {/* USER */}

                    <td>

                      <div className="user-cell">

                        <div className="user-avatar">
                          {comment.username
                            ?.charAt(0)
                            ?.toUpperCase() || "U"}
                        </div>

                        <div>

                          <strong>
                            {comment.username}
                          </strong>

                          <small>
                            User
                          </small>

                        </div>

                      </div>

                    </td>


                    {/* COMMENT */}

                    <td>

                      <div className="comment-cell">

                        {comment.comment_text}

                      </div>

                    </td>


                    {/* SCORE */}

                    <td>

                      <div className="score-cell">

                        <span>
                          {comment.moderation_score}%
                        </span>

                        <div className="score-bar">

                          <div
                            className="score-fill"
                            style={{
                              width: `${comment.moderation_score}%`,
                            }}
                          />

                        </div>

                      </div>

                    </td>


                    {/* CATEGORY */}

                    <td>

                      <span
                        className={`category-badge category-${comment.category}`}
                      >
                        {comment.category}
                      </span>

                    </td>


                    {/* STATUS */}

                    <td>

                      <span
                        className={`status-badge status-${comment.status}`}
                      >

                        <span className="status-dot">
                          ●
                        </span>

                        {comment.status}

                      </span>

                    </td>


                    {/* ACTION */}

                    <td>

                      <button
                        className="table-delete"
                        onClick={() =>
                          deleteComment(comment.id)
                        }
                        title="Delete comment"
                      >
                        🗑️
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default AdminDashboard;