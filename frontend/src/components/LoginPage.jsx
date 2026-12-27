import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "visitor",
    department: "General",
    phone: ""
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  };

  const fillDemo = (email) => {
    setIsRegister(false);
    setForm({ ...form, email, password: "password123" });
  };

  return (
    <div className="container" style={{ maxWidth: "480px" }}>
      <div className="card">
        <h2>{isRegister ? "Create Account" : "Sign In to VisitorPass"}</h2>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="visitor">Visitor</option>
                  <option value="employee">Employee / Host</option>
                  <option value="security">Security / Frontdesk</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@visitorpass.com"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            {isRegister ? "Register" : "Login"}
          </button>
        </form>

        <p style={{ marginTop: "14px", fontSize: "14px", textAlign: "center" }}>
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            style={{ background: "none", border: "none", color: "#0284c7", fontWeight: 600, cursor: "pointer" }}
          >
            {isRegister ? "Sign In" : "Register"}
          </button>
          {" | "}
          <Link to="/pre-register" style={{ color: "#0284c7", fontWeight: 600 }}>
            Public Pre-Registration
          </Link>
        </p>

        <div className="demo-box">
          <strong>Quick Fill Demo Accounts (Password: password123):</strong>
          <div className="demo-btns">
            <button type="button" className="btn btn-outline" onClick={() => fillDemo("admin@visitorpass.com")}>
              Admin
            </button>
            <button type="button" className="btn btn-outline" onClick={() => fillDemo("security@visitorpass.com")}>
              Security
            </button>
            <button type="button" className="btn btn-outline" onClick={() => fillDemo("employee@visitorpass.com")}>
              Employee
            </button>
            <button type="button" className="btn btn-outline" onClick={() => fillDemo("visitor@visitorpass.com")}>
              Visitor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
