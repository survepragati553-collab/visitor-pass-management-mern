import React, { useEffect, useState } from "react";
import api from "../api/axiosClient";

export default function RegisterVisitorPage() {
  const [visitors, setVisitors] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    idProofType: "Government ID",
    idProofNumber: ""
  });

  const backendBase = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const loadVisitors = () => {
    api.get("/visitors").then((res) => setVisitors(res.data)).catch(console.error);
  };

  useEffect(() => {
    loadVisitors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photo) fd.append("photo", photo);

      await api.post("/visitors", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMsg("Visitor registered successfully!");
      setForm({ fullName: "", email: "", phone: "", company: "", idProofType: "Government ID", idProofNumber: "" });
      setPhoto(null);
      loadVisitors();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to register visitor");
    }
  };

  return (
    <div className="container">
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="grid-2">
        <div className="card">
          <h3>Walk-In Visitor Registration (Details + Photo)</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Company</label>
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div className="form-group">
              <label>ID Proof Number</label>
              <input value={form.idProofNumber} onChange={(e) => setForm({ ...form, idProofNumber: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Visitor Photo</label>
              <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />
            </div>
            <button type="submit" className="btn btn-primary">Save Visitor</button>
          </form>
        </div>

        <div className="card">
          <h3>Registered Visitors Directory</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Company</th>
                </tr>
              </thead>
              <tbody>
                {visitors.map((v) => (
                  <tr key={v._id}>
                    <td>
                      {v.photoUrl ? (
                        <img
                          src={`${backendBase}${v.photoUrl}`}
                          alt={v.fullName}
                          style={{ width: "38px", height: "38px", borderRadius: "50%", objectFit: "cover" }}
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <strong>{v.fullName}</strong>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>{v.email}</div>
                    </td>
                    <td>{v.phone}</td>
                    <td>{v.company}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
