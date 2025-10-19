import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { tasksAPI } from "../services/api";
import "../components/Styling/Tasks.css";

const Tasks = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [distributionData, setDistributionData] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const response = await tasksAPI.getBatches();
      setBatches(response.data.data.batches);
    } catch (error) {
      console.error("Error fetching batches:", error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedExtensions = [".csv", ".xlsx", ".xls"];
    const ext = file.name.toLowerCase().substring(file.name.lastIndexOf("."));
    if (allowedExtensions.includes(ext)) {
      setSelectedFile(file);
      setError("");
    } else {
      setError("Please select a valid CSV, XLSX, or XLS file");
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file first");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("csvFile", selectedFile);
      const response = await tasksAPI.uploadCSV(formData);
      setSuccess(
          `Successfully uploaded and distributed ${response.data.data.totalTasks} tasks`
      );
      setUploadDialogOpen(false);
      setSelectedFile(null);
      fetchBatches();
    } catch (err) {
      setError("Failed to upload CSV file");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDistribution = async (batchId) => {
    try {
      const response = await tasksAPI.getTaskDistribution(batchId);
      setDistributionData(response.data.data);
      setSelectedBatch(batchId);
    } catch (error) {
      setError("Failed to fetch distribution details");
    }
  };

  return (
      <div className="tasks-page">
        {/* Navbar */}
        <header className="navbar">
          <button className="back-btn" onClick={() => navigate("/dashboard")}>
            ← Back
          </button>
          <h1>Task Management</h1>
          <div className="navbar-right">
            <button className="avatar-btn" onClick={() => setMenuOpen(!menuOpen)}>
              <div className="avatar">
                {admin?.name?.charAt(0)?.toUpperCase()}
              </div>
            </button>
            {menuOpen && (
                <div className="dropdown-menu">
                  <p className="menu-item name">{admin?.name}</p>
                  <button className="menu-item logout" onClick={handleLogout}>
                    🚪 Logout
                  </button>
                </div>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="main-content">
          <div className="header-section">
            <h2>Tasks & Distribution</h2>
            <button
                className="upload-btn"
                onClick={() => setUploadDialogOpen(true)}
            >
              ⬆️ Upload CSV
            </button>
          </div>

          {error && (
              <div className="alert error" onClick={() => setError("")}>
                ❌ {error}
              </div>
          )}
          {success && (
              <div className="alert success" onClick={() => setSuccess("")}>
                ✅ {success}
              </div>
          )}

          {/* Upload Dialog */}
          {uploadDialogOpen && (
              <div className="dialog-overlay">
                <div className="dialog">
                  <h3>Upload CSV File</h3>
                  <p>
                    Upload a CSV file with columns:
                    <br />• FirstName (or firstname, first_name)
                    <br />• Phone (or phone_number)
                    <br />• Notes (optional)
                  </p>
                  <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileSelect}
                  />
                  {selectedFile && (
                      <div className="alert info">
                        📄 Selected: {selectedFile.name}
                      </div>
                  )}
                  <div className="dialog-actions">
                    <button onClick={() => setUploadDialogOpen(false)}>Cancel</button>
                    <button
                        className="primary"
                        onClick={handleUpload}
                        disabled={loading}
                    >
                      {loading ? "Uploading..." : "Upload & Distribute"}
                    </button>
                  </div>
                </div>
              </div>
          )}

          {/* Batches */}
          <section className="batches-section">
            <h3>Uploaded Batches</h3>
            {batches.length === 0 ? (
                <p>No batches found. Upload a CSV to create one.</p>
            ) : (
                <div className="batch-grid">
                  {batches.map((batch) => (
                      <div key={batch._id} className="batch-card">
                        <h4>Batch: {batch._id}</h4>
                        <p>Total Tasks: {batch.totalTasks}</p>
                        <p>
                          Created:{" "}
                          {new Date(batch.createdAt).toLocaleDateString("en-IN")}
                        </p>
                        <div className="chips">
                    <span className="chip gray">
                      Pending: {batch.pendingCount}
                    </span>
                          <span className="chip orange">
                      In Progress: {batch.inProgressCount}
                    </span>
                          <span className="chip green">
                      Completed: {batch.completedCount}
                    </span>
                        </div>
                        <button
                            className="outline-btn"
                            onClick={() => handleViewDistribution(batch._id)}
                        >
                          📊 View Distribution
                        </button>
                      </div>
                  ))}
                </div>
            )}
          </section>

          {/* Distribution Details */}
          {distributionData && (
              <section className="distribution-section">
                <h3>Distribution Details - {selectedBatch}</h3>
                {distributionData.distribution.map((agentData, i) => (
                    <details key={i} className="accordion">
                      <summary className="agent-summary">
                        <div className="avatar small">
                          {agentData.agent.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="agent-name">{agentData.agent.name}</p>
                          <p className="agent-email">{agentData.agent.email}</p>
                        </div>
                        <span className="chip blue">
                    {agentData.taskCount} tasks
                  </span>
                      </summary>
                      <table className="task-table">
                        <thead>
                        <tr>
                          <th>First Name</th>
                          <th>Phone</th>
                          <th>Notes</th>
                          <th>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        {agentData.tasks.map((task) => (
                            <tr key={task.id}>
                              <td>{task.firstName}</td>
                              <td>{task.phone}</td>
                              <td>{task.notes || "-"}</td>
                              <td>
                          <span
                              className={`chip ${
                                  task.status === "completed"
                                      ? "green"
                                      : task.status === "in-progress"
                                          ? "orange"
                                          : "gray"
                              }`}
                          >
                            {task.status}
                          </span>
                              </td>
                            </tr>
                        ))}
                        </tbody>
                      </table>
                    </details>
                ))}
              </section>
          )}
        </main>
      </div>
  );
};

export default Tasks;
