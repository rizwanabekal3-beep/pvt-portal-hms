
import { useState } from "react";
import { useAuth } from "../auth/useAuth";
import "./StaffManagement.css";

const API_URL = "http://localhost:5000/api/admin";

function StaffManagement() {
  const { session } = useAuth();

  const [formData, setFormData] = useState({
    staffId: "",
    fullName: "",
    email: "",
    password: "",
    role: "doctor",
    department: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/create-staff`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create staff account.");
      }

      setMessage(data.message);
      setMessageType("success");

      setFormData({
        staffId: "",
        fullName: "",
        email: "",
        password: "",
        role: "doctor",
        department: "",
      });
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="staff-management">
      <div className="staff-page-header">
        <div>
          <h1>Staff Management</h1>
          <p>Create and manage hospital staff accounts.</p>
        </div>
      </div>

      <div className="staff-form-card">
        <div className="staff-form-heading">
          <h2>Create Staff Account</h2>
          <p>Enter the staff details below.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="staff-form-grid">
            <div className="staff-field">
              <label>Staff ID</label>
              <input
                type="text"
                name="staffId"
                placeholder="Example: DOC001"
                value={formData.staffId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="staff-field">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                placeholder="Enter full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="staff-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="staff-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <div className="staff-field">
              <label>Staff Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="doctor">Doctor</option>
                <option value="receptionist">Receptionist</option>
                <option value="laboratory">Laboratory</option>
                <option value="pharmacy">Pharmacy</option>
              </select>
            </div>

            <div className="staff-field">
              <label>Department</label>
              <input
                type="text"
                name="department"
                placeholder="Enter department"
                value={formData.department}
                onChange={handleChange}
              />
            </div>
          </div>

          {message && (
            <div className={`staff-message ${messageType}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className="staff-submit-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Staff Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default StaffManagement;
