import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";   // 👈 Import icons
import logo from "../assets/logo3.png";

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!username || !password) {
      setError("Username and Password are required.");
      setIsLoading(false);
      return;
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const success = await onLogin(username, password);
      if (!success) {
        throw new Error("Login failed. Please check your credentials.");
      }
      navigate("/chat");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.loginWrapper}>
        {/* Left Branding Panel */}
        <div style={styles.leftPanel}>
          <div style={styles.logoContainer}>
            <img src={logo} alt="Neosparedy Logo" style={styles.brandLogo} />
          </div>
          <h1 style={styles.brandTitle}>NEOSPAREDY</h1>
          <p style={styles.brandSubtitle}>Your AI Assistant</p>
        </div>

        {/* Right Form Panel */}
        <div style={styles.rightPanel}>
          <form onSubmit={handleSubmit} style={styles.form}>
            <h2 style={styles.heading}>LOGIN TO NEOSPAREDY</h2>
            <p style={styles.subheading}>
              Empowering your business with Smart AI Insights
            </p>

            {error && <div style={styles.error}>{error}</div>}

            <div style={styles.field}>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={styles.input}
                placeholder="Username"
                disabled={isLoading}
                aria-label="Username"
              />
            </div>

            <div style={styles.field}>
              <div style={styles.passwordWrapper}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input}
                  placeholder="Password"
                  disabled={isLoading}
                  aria-label="Password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.showPasswordBtn}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button type="submit" style={styles.button} disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </button>

            <p style={styles.registerLink}>
              Don’t have an account?{" "}
              <a href="/register" style={styles.link}>
                Register here
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- Updated Styles ---
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
    fontFamily: "'Poppins', sans-serif",
    padding: "20px",
  },
  loginWrapper: {
    display: "flex",
    flexDirection: "row",
    width: "100%",
    maxWidth: "1000px",
    borderRadius: "20px",
    boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  leftPanel: {
    flex: 1,
    padding: "50px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    background: "linear-gradient(160deg, #a777b5, #ae87ecff)",
    color: "#f9fafb",
    textAlign: "center",
  },
  logoContainer: {
    margin: "0 auto 60px auto",
    borderRadius: "20px",
    padding: "20px",
    width: "300px",
    height: "300px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  brandLogo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "15px",
  },
  brandTitle: { fontSize: "2.5rem", fontWeight: 700, marginBottom: "10px" },
  brandSubtitle: { fontSize: "1.2rem", fontWeight: 400, color: "#ffffffff" },
  rightPanel: {
    flex: 1,
    padding: "50px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0f172a",
  },
  form: { width: "100%", maxWidth: "400px" },
  heading: { marginBottom: "10px", color: "#fff", fontSize: "1.8rem" },
  subheading: { marginBottom: "30px", color: "#94a3b8", fontSize: "0.9rem" },
  field: { marginBottom: "20px" },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#1e293b",
    fontSize: "16px",
    color: "#e2e8f0",
    transition: "all 0.3s ease",
  },
  passwordWrapper: { display: "flex", position: "relative" },
  showPasswordBtn: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "20px",
    color: "#a1a1aa",
    display: "flex",
    alignItems: "center",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(160deg, #a777b5, #ae87ecff)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "transform 0.2s ease, opacity 0.3s",
  },
  buttonHover: { transform: "scale(1.05)" },
  error: {
    color: "#fecaca",
    marginBottom: "15px",
    fontSize: "14px",
    textAlign: "center",
    padding: "10px",
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    borderRadius: "5px",
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  registerLink: {
    marginTop: "20px",
    textAlign: "center",
    fontSize: "0.9rem",
    color: "#94a3b8",
  },
  link: { color: "#a777b5", textDecoration: "none", fontWeight: 500 },
};

export default LoginPage;
