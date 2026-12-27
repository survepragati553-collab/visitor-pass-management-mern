import React, { useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import api from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [passes, setPasses] = useState([]);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadData = async () => {
    try {
      const [apptRes, passRes, logRes] = await Promise.all([
        api.get("/appointments"),
        api.get("/passes"),
        api.get("/passes/logs/all")
      ]);
      setAppointments(apptRes.data);
      setPasses(passRes.data);
      setLogs(logRes.data);
    } catch (err) {
      console.error("Dashboard load error:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      !search ||
      log.visitor?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      log.pass?.passCode?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || log.action === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCsv = () => {
    const headers = ["Pass Code", "Visitor Name", "Email", "Action", "Gate", "Timestamp"];
    const rows = filteredLogs.map((l) => [
      l.pass?.passCode || "",
      l.visitor?.fullName || "",
      l.visitor?.email || "",
      l.action,
      l.gate,
      new Date(l.timestamp).toLocaleString()
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "visitor-checklogs.csv";
    a.click();
  };

  const activeInside = passes.filter((p) => p.status === "checked-in").length;
  const pendingCount = appointments.filter((a) => a.status === "pending").length;

  return (
    <div className="container">
      <div className="card">
        <h2>Welcome, {user?.name}</h2>
        <p style={{ color: "#475569", fontSize: "14px" }}>
          Role: <strong>{user?.role?.toUpperCase()}</strong> | Department: {user?.department || "General"}
        </p>
      </div>

      <div className="grid-4">
        <div className="stat-card">
          <h4>Total Appointments</h4>
          <p>{appointments.length}</p>
        </div>
        <div className="stat-card" style={{ borderLeftColor: "#f59e0b" }}>
          <h4>Pending Approvals</h4>
          <p>{pendingCount}</p>
        </div>
        <div className="stat-card" style={{ borderLeftColor: "#16a34a" }}>
          <h4>Visitors Currently Inside</h4>
          <p>{activeInside}</p>
        </div>
        <div className="stat-card" style={{ borderLeftColor: "#6366f1" }}>
          <h4>Total Scan Logs</h4>
          <p>{logs.length}</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
          <h3 style={{ marginBottom: 0 }}>Check-In / Check-Out Reports</h3>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <input
                style={{ padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                placeholder="Search visitor or pass code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              style={{ padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Actions</option>
              <option value="check-in">Check-In</option>
              <option value="check-out">Check-Out</option>
            </select>
            <button className="btn btn-primary" onClick={exportCsv}>
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pass Code</th>
                <th>Visitor</th>
                <th>Company</th>
                <th>Action</th>
                <th>Gate</th>
                <th>Scanned By</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", color: "#64748b" }}>
                    No scan logs matching current filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log._id}>
                    <td><strong>{log.pass?.passCode}</strong></td>
                    <td>{log.visitor?.fullName}</td>
                    <td>{log.visitor?.company || "N/A"}</td>
                    <td>
                      <span className={`badge badge-${log.action}`}>{log.action}</span>
                    </td>
                    <td>{log.gate}</td>
                    <td>{log.scannedBy?.name || "Security"}</td>
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
