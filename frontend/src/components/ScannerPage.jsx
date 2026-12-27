import React, { useState } from "react";
import { QrCode, LogIn, LogOut } from "lucide-react";
import api from "../api/axiosClient";

export default function ScannerPage() {
  const [passCode, setPassCode] = useState("VP-100701");
  const [gate, setGate] = useState("Main Lobby Gate");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleScan = async (action) => {
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/passes/scan", { passCode, action, gate });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Scan failed");
    }
  };

  return (
    <div className="container" style={{ maxWidth: "560px" }}>
      <div className="card">
        <h2 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <QrCode size={22} /> Security QR Pass Scanner
        </h2>
        <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "16px" }}>
          Scan or enter the visitor's Pass Code (e.g., <code>VP-100701</code>) to record entry or exit.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {result && (
          <div className="alert alert-success">
            <strong>{result.message}</strong> — Visitor: {result.pass?.visitor?.fullName} (Status: {result.pass?.status})
          </div>
        )}

        <div className="form-group">
          <label>Pass Code (from QR Badge)</label>
          <input
            value={passCode}
            onChange={(e) => setPassCode(e.target.value)}
            placeholder="VP-100701"
          />
        </div>

        <div className="form-group">
          <label>Security Gate</label>
          <input value={gate} onChange={(e) => setGate(e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button type="button" className="btn btn-success" onClick={() => handleScan("check-in")}>
            <LogIn size={16} /> Record Check-In
          </button>
          <button type="button" className="btn btn-danger" onClick={() => handleScan("check-out")}>
            <LogOut size={16} /> Record Check-Out
          </button>
        </div>
      </div>
    </div>
  );
}
