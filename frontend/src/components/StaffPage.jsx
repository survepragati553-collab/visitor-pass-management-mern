import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../api/axiosClient";

export default function StaffPage() {
  const [users, setUsers] = useState([]);

  const loadUsers = () => {
    api.get("/auth/users").then((res) => setUsers(res.data)).catch(console.error);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const removeUser = async (id) => {
    await api.delete(`/auth/users/${id}`);
    loadUsers();
  };

  return (
    <div className="container">
      <div className="card">
        <h2>System Staff & Users (Admin Panel)</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td><span className="role-badge">{u.role}</span></td>
                  <td>{u.department || "General"}</td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: "5px 9px" }} onClick={() => removeUser(u._id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
