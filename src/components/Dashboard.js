import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { agentsAPI, tasksAPI } from "../services/api";
import "../components/Styling/Dashboard.css";

const Dashboard = () => {
    const { admin, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [stats, setStats] = useState({
        totalAgents: 0,
        totalTasks: 0,
        totalBatches: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [agentsResponse, batchesResponse] = await Promise.all([
                agentsAPI.getAgents(),
                tasksAPI.getBatches(),
            ]);

            const totalTasks = batchesResponse.data.data.batches.reduce(
                (sum, batch) => sum + batch.totalTasks,
                0
            );

            setStats({
                totalAgents: agentsResponse.data.data.count,
                totalTasks,
                totalBatches: batchesResponse.data.data.count,
            });
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const statCards = [
        {
            title: "Total Agents",
            value: stats.totalAgents,
            color: "linear-gradient(135deg, #2196f3, #21cbf3)",
            icon: "👥",
            onClick: () => navigate("/agents"),
        },
        {
            title: "Total Tasks",
            value: stats.totalTasks,
            color: "linear-gradient(135deg, #43a047, #66bb6a)",
            icon: "🗂️",
            onClick: () => navigate("/tasks"),
        },
        {
            title: "Total Batches",
            value: stats.totalBatches,
            color: "linear-gradient(135deg, #fb8c00, #fbc02d)",
            icon: "📦",
            onClick: () => navigate("/tasks"),
        },
    ];

    return (
        <div className="dashboard">
            {/* Navbar */}
            <header className="navbar">
                <h1 className="navbar-title">Task Distribution System</h1>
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

            {/* Main Content */}
            <main className="main-content">
                <h2>Dashboard Overview</h2>
                <p className="subtitle">
                    Welcome back, {admin?.name}! Here’s what’s happening today 👇
                </p>

                {/* Stat Cards */}
                <div className="card-grid">
                    {statCards.map((card, i) => (
                        <div
                            className="stat-card"
                            key={i}
                            style={{ background: card.color }}
                            onClick={card.onClick}
                        >
                            <div className="icon">{card.icon}</div>
                            <h3>{loading ? "..." : card.value}</h3>
                            <p>{card.title}</p>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <section className="quick-actions">
                    <h3>Quick Actions</h3>
                    <div className="button-group">
                        <button
                            className="action-btn primary"
                            onClick={() => navigate("/agents")}
                        >
                            👥 Manage Agents
                        </button>
                        <button
                            className="action-btn secondary"
                            onClick={() => navigate("/tasks")}
                        >
                            📤 Upload & Distribute Tasks
                        </button>
                    </div>
                </section>
            </main>

            <footer className="footer">
                © 2025 Task Distribution System — All Rights Reserved
            </footer>
        </div>
    );
};

export default Dashboard;
