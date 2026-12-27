import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import LoginPage from "./components/LoginPage";
import DashboardPage from "./components/DashboardPage";
import AppointmentsPage from "./components/AppointmentsPage";
import PassesPage from "./components/PassesPage";
import ScannerPage from "./components/ScannerPage";
import RegisterVisitorPage from "./components/RegisterVisitorPage";
import StaffPage from "./components/StaffPage";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/pre-register" element={<AppointmentsPage />} />
        <Route path="/" element={user ? <DashboardPage /> : <Navigate to="/login" />} />
        <Route path="/appointments" element={user ? <AppointmentsPage /> : <Navigate to="/login" />} />
        <Route path="/passes" element={user ? <PassesPage /> : <Navigate to="/login" />} />
        <Route path="/scanner" element={user ? <ScannerPage /> : <Navigate to="/login" />} />
        <Route path="/register-visitor" element={user ? <RegisterVisitorPage /> : <Navigate to="/login" />} />
        <Route path="/staff" element={user?.role === "admin" ? <StaffPage /> : <Navigate to="/" />} />
      </Routes>
    </>
  );
}
