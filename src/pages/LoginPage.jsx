import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(form);

      const from = location.state?.from;
      if (from) return navigate(from, { replace: true });

      if (user.role === "admin") navigate("/admin", { replace: true });
      else if (user.role === "instructor") navigate("/instructor", { replace: true });
      else navigate("/student", { replace: true });

    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <form className="auth-card" onSubmit={handleLogin}>

        <div className="auth-title">Quiz Portal</div>
        <div className="auth-subtitle">
          Test your knowledge. Track progress. Beat your past self.
        </div>

        {error && <div className="auth-error">{error}</div>}

        <input
          className="auth-input"
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          className="auth-input"
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button className="auth-btn" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="auth-footer">
          New here?{" "}
          <span onClick={() => navigate("/signup")}>Create account</span>
        </div>

      </form>
    </div>
  );
};

export default LoginPage;