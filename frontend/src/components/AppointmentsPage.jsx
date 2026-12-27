import React, { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import api from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [hosts, setHosts] = useState([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    fullName: user?.role === "visitor" ? user.name : "",
    email: user?.role === "visitor" ? user.email : "",
    phone: "",
    company: "",
    purpose: "",
    scheduledDate: "",
    hostId: "",
    notes: ""
  });

  const fetchAll = async () => {
    try {
      const apptRes = await api.get("/appointments");
      setAppointments(apptRes.data);
      if (user) {
        const usersRes = await api.get("/auth/users");
        const staffHosts = usersRes.data.filter((u) => ["employee", "admin"].includes(u.role));
        setHosts(staffHosts);
        if (staffHosts.length && !form.hostId) {
          setForm((prev) => ({ ...prev, hostId: staffHosts[0]._id }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/appointments", form);
      setMsg("Appointment request submitted! Notification sent.");
      setForm({ ...form, purpose: "", notes: "" });
      if (user) fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to book appointment");
    }
  };

  const handleStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      setMsg(
        status === "approved"
          ? `Approved! Digital Pass ${data.pass?.passCode || ""} issued.`
          : "Appointment rejected."
      );
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="container">
      {msg && <div className="alert alert-success">{msg}</div>}

      <div className={user ? "grid-2" : ""} style={!user ? { maxWidth: "560px", margin: "0 auto" } : {}}>
        <div className="card">
          <h3>Pre-Register / Invite Visitor</h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Visitor Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Visitor Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Visitor Phone</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Company / Organization</label>
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Select Host (Employee)</label>
              {hosts.length > 0 ? (
                <select value={form.hostId} onChange={(e) => setForm({ ...form, hostId: e.target.value })} required>
                  {hosts.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} ({h.department})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  required
                  placeholder="Enter Host User ID (login to select from dropdown)"
                  value={form.hostId}
                  onChange={(e) => setForm({ ...form, hostId: e.target.value })}
                />
              )}
            </div>
            <div className="form-group">
              <label>Purpose of Visit</label>
              <input
                required
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                placeholder="Client Meeting / Interview / Delivery"
              />
            </div>
            <div className="form-group">
              <label>Scheduled Date & Time</label>
              <input
                type="datetime-local"
                required
                value={form.scheduledDate}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Submit Appointment
            </button>
          </form>
        </div>

        {user && (
          <div className="card">
            <h3>Appointments Queue</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Visitor</th>
                    <th>Host</th>
                    <th>Purpose</th>
                    <th>Date</th>
                    <th>OTP</th>
                    <th>Status</th>
                    {["admin", "employee", "security"].includes(user.role) && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a._id}>
                      <td>
                        <strong>{a.visitor?.fullName}</strong>
                        <div style={{ fontSize: "12px", color: "#64748b" }}>{a.visitor?.company}</div>
                      </td>
                      <td>{a.host?.name}</td>
                      <td>{a.purpose}</td>
                      <td>{new Date(a.scheduledDate).toLocaleString()}</td>
                      <td><code>{a.otpCode}</code></td>
                      <td>
                        <span className={`badge badge-${a.status}`}>{a.status}</span>
                      </td>
                      {["admin", "employee", "security"].includes(user.role) && (
                        <td>
                          {a.status === "pending" && (
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button className="btn btn-success" style={{ padding: "5px 9px" }} onClick={() => handleStatus(a._id, "approved")}>
                                <Check size={14} />
                              </button>
                              <button className="btn btn-danger" style={{ padding: "5px 9px" }} onClick={() => handleStatus(a._id, "rejected")}>
                                <X size={14} />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
