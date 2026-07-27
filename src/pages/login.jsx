import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../style/auth.css";

const EyeIcon = ({ visible }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    {visible ? (
      <>
        <path d="M17.94 17.94A10.35 10.35 0 0112 20c-5 0-9.27-3.11-11-8 1.03-2.85 2.88-5.23 5.33-6.73M1 1l22 22" />
        <path d="M9.53 9.53a3.5 3.5 0 004.95 4.95" />
      </>
    ) : (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    )}
  </svg>
);

export default function Login() {
  const [activeTab, setActiveTab] = useState("login");
  const navigate = useNavigate();

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("isLoggedIn") === "true") {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const [loginData, setLoginData] = useState({
    p_username: "",
    p_password: "",
  });

  const [registerData, setRegisterData] = useState({
    p_operation: 1,
    p_user_id: null,
    p_full_name: "",
    p_username: "",
    p_password: "",
    p_email: "",
    p_ntn: "",
    p_strn: "",
    p_is_active: true,
  });

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const requestBody = {
      p_operation: 6,
      p_username: loginData.p_username,
      p_password: loginData.p_password,
    };

    try {
      const loginResponse = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const loginResult = await loginResponse.json();
      console.log("🔹 Login API Response:", loginResult);

      if (loginResponse.ok && loginResult.status === "success") {
        const userData = loginResult.data || {};
        const fullName = userData.full_name || loginData.p_username;
        const roleId = userData.role_id;

        sessionStorage.setItem("isLoggedIn", "true");
        sessionStorage.setItem("loggedInUsername", fullName);

        let permissions = {};

        if (roleId != null) {
          sessionStorage.setItem("userRoleId", roleId);

          const roleResponse = await fetch("/api/roles", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              p_operation: 5,
              p_role_id: roleId,
            }),
          });

          const roleApiFullResponse = await roleResponse.json();
          console.log("📌 Full Role API Response:", roleApiFullResponse);

          if (
            roleResponse.ok &&
            roleApiFullResponse.status === "success" &&
            roleApiFullResponse.data &&
            typeof roleApiFullResponse.data === "object" &&
            !Array.isArray(roleApiFullResponse.data)
          ) {
            const matchedRole = roleApiFullResponse.data;

            permissions = Object.keys(matchedRole).reduce((acc, key) => {
              if (
                ![
                  "role_id",
                  "role_name",
                  "role_descp",
                  "created_by",
                  "created_date",
                  "updated_by",
                  "updated_date",
                  "res_status",
                  "res_message",
                ].includes(key)
              ) {
                const val = matchedRole[key];
                acc[key.toLowerCase()] = String(val).trim().toUpperCase() === "Y";
              }
              return acc;
            }, {});

            sessionStorage.setItem("userRolePermissions", JSON.stringify(permissions));
            localStorage.setItem("permissions", JSON.stringify(permissions));
          } else {
            sessionStorage.setItem("userRolePermissions", "{}");
            localStorage.setItem("permissions", "{}");
          }
        } else {
          sessionStorage.setItem("userRolePermissions", "{}");
          localStorage.setItem("permissions", "{}");
        }

        navigate("/dashboard", { replace: true }); // Directly navigate after login
      } else {
        alert(loginResult.message || "Invalid username or password!");
      }
    } catch (error) {
      console.error("❌ Login or permissions fetch error:", error);
      alert("Login failed. Please try again later.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/fbr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData),
      });

      const result = await response.json();
      if (response.ok && result.status === "success") {
        alert("Registered successfully!");
        setActiveTab("login");
      } else {
        alert(result.message || "Registration failed!");
      }
    } catch (err) {
      console.error("Registration error:", err);
      alert("Error occurred while registering.");
    }
  };

  return (
    <div className="container">
      <div className="form-box">
        <div className="form-header">
          <h1>FBR Invoice System</h1>
          <p>Pakistan Tax Compliance</p>
          <div className="secure-tag">Secure & Compliant</div>
        </div>

        <div className="tabs">
          <button className={activeTab === "login" ? "tab active" : "tab"} onClick={() => setActiveTab("login")}>Login</button>
          <button className={activeTab === "register" ? "tab active" : "tab"} onClick={() => setActiveTab("register")}>Register</button>
        </div>

        <div className="form-content">
          {/* Login Form */}
          <form className={`form ${activeTab === "login" ? "show compact" : "hide"}`} onSubmit={handleLogin}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" name="p_username" value={loginData.p_username} onChange={handleLoginChange} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="password-input-container">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  name="p_password"
                  value={loginData.p_password}
                  onChange={handleLoginChange}
                  required
                />
                <span className="eye-icon" onClick={() => setShowLoginPassword(!showLoginPassword)}>
                  <EyeIcon visible={showLoginPassword} />
                </span>
              </div>
            </div>
            <button type="submit" className="auth-btn">Sign In</button>
          </form>

          {/* Register Form */}
          <form className={`form ${activeTab === "register" ? "show" : "hide"}`} onSubmit={handleRegister}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="p_full_name" value={registerData.p_full_name} onChange={handleRegisterChange} required />
            </div>
            <div className="form-group">
              <label>Username</label>
              <input type="text" name="p_username" value={registerData.p_username} onChange={handleRegisterChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="p_email" value={registerData.p_email} onChange={handleRegisterChange} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="password-input-container">
                <input
                  type={showRegisterPassword ? "text" : "password"}
                  name="p_password"
                  value={registerData.p_password}
                  onChange={handleRegisterChange}
                  required
                />
                <span className="eye-icon" onClick={() => setShowRegisterPassword(!showRegisterPassword)}>
                  <EyeIcon visible={showRegisterPassword} />
                </span>
              </div>
            </div>
            <div className="form-group">
              <label>NTN</label>
              <input type="text" name="p_ntn" value={registerData.p_ntn} onChange={handleRegisterChange} required />
            </div>
            <div className="form-group">
              <label>STRN</label>
              <input type="text" name="p_strn" value={registerData.p_strn} onChange={handleRegisterChange} required />
            </div>
            <button type="submit" className="auth-btn">Register</button>
          </form>
        </div>
      </div>
    </div>
  );
}
