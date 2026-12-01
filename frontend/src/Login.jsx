import { useState } from "react";
import { loginUser } from "./services/api";

function Login({ onLogin, onRegisterClick }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({
        username: username.trim(),
        password,
      });

      onLogin(response);
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please check your username and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <div style={styles.logo}>
          <div style={styles.logoIcon}>✦</div>
          <h1>AI Monitor</h1>
        </div>

        <h2 style={styles.title}>Welcome Back</h2>

        <p style={styles.subtitle}>
          Login to your AI Application Monitoring System
        </p>

        <form onSubmit={handleSubmit}>

          <div style={styles.field}>
            <label style={styles.label}>Username</label>

            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              autoComplete="username"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>

            <div style={styles.passwordBox}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.passwordInput}
                autoComplete="current-password"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.showButton}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div style={styles.error}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={styles.loginButton}
          >
            {loading ? "Signing in..." : "Login"}
          </button>

        </form>

        <div style={styles.registerSection}>
          <span>Don't have an account?</span>

          <button
            type="button"
            onClick={onRegisterClick}
            style={styles.registerButton}
          >
            Create New User
          </button>
        </div>

        <div style={styles.footer}>
          AI Application Monitoring System © 2026
        </div>

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0b1120",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: "430px",
    background: "#151f32",
    border: "1px solid #263650",
    borderRadius: "18px",
    padding: "35px",
    boxSizing: "border-box",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
  },

  logo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "28px",
  },

  logoIcon: {
    fontSize: "28px",
    color: "#8174ff",
  },

  title: {
    color: "#f1f5f9",
    textAlign: "center",
    fontSize: "27px",
    margin: "0 0 10px",
  },

  subtitle: {
    color: "#94a3b8",
    textAlign: "center",
    fontSize: "14px",
    marginBottom: "28px",
    lineHeight: "1.6",
  },

  field: {
    marginBottom: "20px",
  },

  label: {
    display: "block",
    color: "#dbe4f0",
    marginBottom: "8px",
    fontSize: "14px",
  },

  input: {
    width: "100%",
    padding: "13px",
    background: "#0d1728",
    border: "1px solid #30415e",
    borderRadius: "8px",
    color: "#ffffff",
    outline: "none",
    boxSizing: "border-box",
  },

  passwordBox: {
    display: "flex",
    alignItems: "center",
    background: "#0d1728",
    border: "1px solid #30415e",
    borderRadius: "8px",
  },

  passwordInput: {
    flex: 1,
    minWidth: 0,
    padding: "13px",
    background: "transparent",
    border: "none",
    color: "#ffffff",
    outline: "none",
  },

  showButton: {
    background: "transparent",
    border: "none",
    color: "#9d92ff",
    cursor: "pointer",
    padding: "10px",
  },

  error: {
    background: "#3b1d2a",
    border: "1px solid #7f344b",
    color: "#ffb4c2",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "13px",
    marginBottom: "16px",
  },

  loginButton: {
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "8px",
    background: "#5546e8",
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: "15px",
    cursor: "pointer",
    marginTop: "5px",
  },

  registerSection: {
    textAlign: "center",
    color: "#9aa9c0",
    fontSize: "14px",
    marginTop: "24px",
  },

  registerButton: {
    display: "block",
    margin: "10px auto 0",
    background: "transparent",
    border: "none",
    color: "#a89cff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "11px",
    marginTop: "30px",
  },
};

export default Login;