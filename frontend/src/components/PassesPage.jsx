import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import api from "../api/axiosClient";

export default function PassesPage() {
  const [passes, setPasses] = useState([]);
  const backendBase = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    api.get("/passes").then((res) => setPasses(res.data)).catch(console.error);
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>Issued Digital Visitor Passes</h2>
        <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "18px" }}>
          Present the QR code or Pass Code at the Security Frontdesk for check-in and check-out.
        </p>

        {passes.length === 0 ? (
          <p style={{ color: "#64748b" }}>No digital passes issued yet. Approve an appointment to generate a pass.</p>
        ) : (
          <div className="pass-grid">
            {passes.map((p) => (
              <div className="pass-card" key={p._id}>
                <span className={`badge badge-${p.status}`}>{p.status}</span>
                <h3 style={{ marginTop: "8px", marginBottom: "4px" }}>{p.passCode}</h3>
                <p style={{ fontWeight: 600 }}>{p.visitor?.fullName}</p>
                <p style={{ fontSize: "13px", color: "#64748b" }}>{p.visitor?.company}</p>
                <img className="qr" src={p.qrCodeDataUrl} alt={p.passCode} />
                <p style={{ fontSize: "12px", color: "#475569", marginBottom: "4px" }}>
                  Host: <strong>{p.host?.name}</strong> ({p.host?.department})
                </p>
                <p style={{ fontSize: "12px", color: "#64748b", marginBottom: "12px" }}>
                  Valid Until: {new Date(p.validUntil).toLocaleString()}
                </p>
                <a
                  href={`${backendBase}/api/passes/${p._id}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ textDecoration: "none", justifyContent: "center", width: "100%" }}
                >
                  <Download size={15} /> Download PDF Badge
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
