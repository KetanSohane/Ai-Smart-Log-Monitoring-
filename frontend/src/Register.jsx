
import { useState } from "react";
import { registerUser } from "./services/api";

function Register({ onRegisterSuccess, onBackToLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
        role: "USER",
      });

      setSuccess("Account created successfully! You can now login.");

      setUsername("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      if (onRegisterSuccess) {
        setTimeout(() => onRegisterSuccess(), 1200);
      }
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>✦</span>
          <span>AI Monitor</span>
        </div>

        <h2 style={styles.title}>Create New Account</h2>

        <p style={styles.subtitle}>
          Register to access the AI Application Monitoring System
        </p>

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Username</label>
            <input
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              autoComplete="username"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              autoComplete="email"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Confirm Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
            />
          </div>

          <label style={styles.showPassword}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show passwords
          </label>

          {error && <div style={styles.error}>{error}</div>}

          {success && <div style={styles.success}>{success}</div>}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div style={styles.bottom}>
          Already have an account?
          <button type="button" onClick={onBackToLogin} style={styles.link}>
            Back to Login
          </button>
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
    maxWidth: "450px",
    background: "#151f32",
    border: "1px solid #263650",
    borderRadius: "18px",
    padding: "32px",
    boxSizing: "border-box",
  },
  logo: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "10px",
    color: "#e2e8f0",
    fontWeight: "bold",
    fontSize: "20px",
    marginBottom: "25px",
  },
  logoIcon: {
    color: "#8174ff",
    fontSize: "28px",
  },
  title: {
    color: "#f1f5f9",
    textAlign: "center",
    margin: "0 0 10px",
    fontSize: "25px",
  },
  subtitle: {
    color: "#94a3b8",
    textAlign: "center",
    fontSize: "13px",
    lineHeight: "1.6",
    marginBottom: "25px",
  },
  field: {
    marginBottom: "17px",
  },
  label: {
    display: "block",
    color: "#dbe4f0",
    marginBottom: "8px",
    fontSize: "13px",
  },
  input: {
    width: "100%",
    padding: "12px",
    background: "#0d1728",
    border: "1px solid #30415e",
    borderRadius: "8px",
    color: "#ffffff",
    outline: "none",
    boxSizing: "border-box",
  },
  showPassword: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#94a3b8",
    fontSize: "13px",
    marginBottom: "18px",
  },
  error: {
    background: "#3b1d2a",
    border: "1px solid #7f344b",
    color: "#ffb4c2",
    borderRadius: "8px",
    padding: "12px",
    marginBottom: "15px",
    fontSize: "13px",
  },
  success: {
    background: "#15352b",
    border: "1px solid #28664d",
    color: "#86efac",
    borderRadius: "8px",
    padding: "12px",
    marginBottom: "15px",
    fontSize: "13px",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "#5546e8",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "14px",
  },
  bottom: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "13px",
    marginTop: "22px",
  },
  link: {
    display: "block",
    margin: "10px auto 0",
    background: "transparent",
    border: "none",
    color: "#a89cff",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

export default Register;
