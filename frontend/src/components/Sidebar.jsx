import React from "react";

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          🛡️
        </div>

        <div>
          <h2>SafeComment</h2>
          <span>Moderation System</span>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="menu-title">
          MAIN
        </p>

        <button
          className={
            activePage === "home"
              ? "sidebar-item active"
              : "sidebar-item"
          }
          onClick={() => setActivePage("home")}
        >
          <span>🏠</span>
          Home
        </button>

        <button
          className={
            activePage === "dashboard"
              ? "sidebar-item active"
              : "sidebar-item"
          }
          onClick={() => setActivePage("dashboard")}
        >
          <span>📊</span>
          Dashboard
        </button>

        <button
          className={
            activePage === "comments"
              ? "sidebar-item active"
              : "sidebar-item"
          }
          onClick={() => setActivePage("comments")}
        >
          <span>💬</span>
          Comments
        </button>

        <button
          className={
            activePage === "moderation"
              ? "sidebar-item active"
              : "sidebar-item"
          }
          onClick={() => setActivePage("moderation")}
        >
          <span>🛡️</span>
          Moderation
        </button>

        <p className="menu-title settings-title">
          SYSTEM
        </p>

        

        <p className="menu-title settings-title">
          EXTENSIONS
        </p>
        
        <button
          className={
            activePage === "social-links"
              ? "sidebar-item active"
              : "sidebar-item"
          }
          onClick={() => setActivePage("social-links")}
          style={{ 
            backgroundColor: activePage === "social-links" ? '' : 'rgba(16, 152, 154, 0.1)', 
            color: activePage === "social-links" ? '' : '#10989A',
            border: activePage === "social-links" ? '' : '1px dashed rgba(16, 152, 154, 0.5)'
          }}
        >
          <span>🔗</span>
          Add Social Links
        </button>

      </div>

      <div className="sidebar-footer">
        <div className="admin-avatar">
          A
        </div>

        <div>
          <strong>Administrator</strong>
          <span>Admin</span>
        </div>
      </div>

    </aside>
  );
}

export default Sidebar;