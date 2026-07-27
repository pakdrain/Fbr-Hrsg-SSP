import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export function Topbar() {
  const [username, setUsername] = useState("");
  const [permissions, setPermissions] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    // ✅ Read username from sessionStorage
    const storedName = sessionStorage.getItem("loggedInUsername") || "User";
    setUsername(storedName);

    // ✅ Read permissions from sessionStorage
    const storedPermissions = sessionStorage.getItem("userRolePermissions");
    if (storedPermissions) {
      try {
        setPermissions(JSON.parse(storedPermissions));
      } catch (e) {
        console.error("Failed to parse permissions from sessionStorage", e);
      }
    }
  }, []);

  const handleLogout = () => {
    // ✅ Clear sessionStorage on logout
    sessionStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("loggedInUsername");
    sessionStorage.removeItem("userRoleId");
    sessionStorage.removeItem("userRolePermissions");

    navigate("/login", { replace: true });
  };

  return (
    <div className="topbar no-print">
      <div className="branding">
        <img src="src/img/fbr logo.jpg" alt="FBR Logo" className="fbr-logo" />
        <div className="branding-text">
          <span className="title">HRSG SSP (PRIVATE) LIMITED</span>
          <span className="subtitle">Tax Portal</span>
        </div>
      </div>
      <div className="topbar-right">
        <div className="profile">
          <div className="avatar">👤</div>
          <div className="user-info">
            <span style={{ color: "black", fontWeight: 500 }}>
              {username} 👑
            </span>
          </div>
          <button
            onClick={handleLogout}
            style={{
              marginLeft: "12px",
              padding: "4px 8px",
              fontSize: "13px",
              background: "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
