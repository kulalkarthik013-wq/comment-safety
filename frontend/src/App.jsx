import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import CommentBox from "./components/CommentBox";
import CommentList from "./components/CommentList";
import AdminDashboard from "./components/AdminDashboard";
import AddSocialLinksPage from "./components/AddSocialLinksPage";


import { getComments } from "./services/api";

function App() {

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activePage, setActivePage] = useState("home");

  const loadComments = async () => {
    try {
      const data = await getComments();
      setComments(data);
    } catch (error) {
      console.error(
        "Failed to load comments:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, []);

  const handleCommentAdded = (newComment) => {
    setComments((previous) => [
      newComment,
      ...previous,
    ]);
  };

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* MAIN AREA */}
      <main className="main-content">

        {activePage === "dashboard" && (
          <AdminDashboard />
        )}

        {activePage === "home" && (
          <div className="container">
            <section className="hero">
              <div className="hero-icon">
                🛡️
              </div>
              <h1>
                SafeComment
              </h1>
              <p>
                Smart comment moderation for safer online communities.
              </p>
            </section>
            
            <CommentBox
              onCommentAdded={handleCommentAdded}
            />

            {loading ? (
              <p className="loading">
                Loading comments...
              </p>
            ) : (
              <CommentList
                comments={comments}
              />
            )}
          </div>
        )}

        {activePage === "comments" && (
          <div className="container">
            <div className="page-title">
              <h1>💬 Comments</h1>
              <p>
                View all approved comments.
              </p>
            </div>
            {loading ? (
              <p className="loading">
                Loading comments...
              </p>
            ) : (
              <CommentList
                comments={comments}
              />
            )}
          </div>
        )}

        {activePage === "moderation" && (
          <div className="container">
            <div className="page-title">
              <h1>🛡️ Moderation</h1>
              <p>
                Test your comment before publishing.
              </p>
            </div>
            <CommentBox
              onCommentAdded={handleCommentAdded}
            />
          </div>
        )}

        

        {activePage === "social-links" && (
          <div className="container">
            <AddSocialLinksPage />
          </div>
        )}

      </main>

    </div>
  );
}

export default App;