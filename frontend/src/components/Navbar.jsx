import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <ShieldCheck size={22} />
        <span>VisitorPass Pro</span>
      </div>

      <div className="nav-links">
        {user ? (
          <>
            <NavLink to="/">Dashboard</NavLink>
            <NavLink to="/appointments">Appointments</NavLink>
            <NavLink to="/passes">Digital Passes</NavLink>
            {(user.role === "security" || user.role === "admin") && (
              <>
                <NavLink to="/register-visitor">Register Visitor</NavLink>
                <NavLink to="/scanner">QR Check-In/Out</NavLink>
              </>
            )}
            {user.role === "admin" && <NavLink to="/staff">Staff & Roles</NavLink>}
            <span className="role-badge">{user.role}</span>
            <button className="btn btn-danger" onClick={handleLogout} style={{ padding: "6px 12px" }}>
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login / Register</NavLink>
            <NavLink to="/pre-register">Visitor Pre-Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
