import React, { useState } from "react";
import "../style/Settings.css";
import "../style/topbar.css";


const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [formData, setFormData] = useState({
    fullName: "Test User",
    username: "test",
    email: "test@example.com",
    role: "user",
    ntn: "1234567-8",
    strn: "ST-123456",
  });

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="settings-page">




      {/* <div className="topbar-setting">
        <div className="branding">
          <span className="title">FBR Invoice System ✨</span>
          <span className="subtitle">Pakistan Tax Compliance Portal</span>
        </div>
        <div className="topbar-right">
          <span className="ntn-box">NTN: 1232122-8</span>
          <div className="profile">
            <div className="avatar">👤</div>
            <span>Muhammad Tayyab 👑</span>
          </div>
        </div>
      </div> */}



      

      <div className="settings-wrapper">
        <h2>Settings</h2>
        <p>Manage your system configuration</p>

        <div className="tabs">
          {["profile", "security", "tax", "compliance", "notifications"].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => handleTabChange(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="profile-form">
            <h3>Profile Information</h3>
            <p>Update your account details</p>

            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  readOnly
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>NTN</label>
                <input
                  type="text"
                  name="ntn"
                  value={formData.ntn}
                  readOnly
                />
              </div>
              <div className="form-group">
                <label>STRN</label>
                <input
                  type="text"
                  name="strn"
                  value={formData.strn}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button className="cancel-btn">Cancel</button>
              <button className="save-btn">Save Changes</button>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === "security" && (
          <div className="security-panel">
            <h3>🔐 User Security Settings</h3>

            <div className="security-tabs">
              <button className="security-tab active">Profile & Security</button>
              <button className="security-tab">Activity Logs</button>
              <button className="security-tab">Permissions</button>
            </div>

            <div className="security-content">
              <div className="security-status">
                <h4>🔒 Security Status</h4>
                <div className="status-item">
                  <span>Account Status</span>
                  <span className="badge active">Active</span>
                </div>
                <div className="status-item">
                  <span>Role</span>
                  <span className="badge">user</span>
                </div>
                <div className="status-item">
                  <span>Failed Attempts</span>
                  <span className="badge">0</span>
                </div>
                <div className="status-item">
                  <span>Last Login</span>
                  <span>Jul 9, 2025 09:37</span>
                </div>
              </div>

              <div className="change-password">
                <h4>🔑 Change Password</h4>
                <div className="form-group">
                  <label>Current Password</label>
                  <input type="password" />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input type="password" />
                </div>
                <button className="change-btn">Change Password</button>
              </div>
            </div>
          </div>
        )}

        {/* Other Tabs (placeholder) */}
        {(activeTab === "tax" || activeTab === "compliance" || activeTab === "notifications") && (
          <div className="coming-soon">
            <p>🚧 This section is under construction.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
