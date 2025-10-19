import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { agentsAPI } from '../services/api';
import '../components/Styling/Agents.css';
const Agents = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    password: '',
  });
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const response = await agentsAPI.getAgents();
      setAgents(response.data.data.agents);
    } catch (err) {
      setError('Failed to fetch agents');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const handleOpenDialog = (agent = null) => {
    setEditingAgent(agent);
    setFormData(
        agent
            ? { name: agent.name, email: agent.email, mobileNumber: agent.mobileNumber, password: '' }
            : { name: '', email: '', mobileNumber: '', password: '' }
    );
    setError('');
    setSuccess('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingAgent(null);
    setFormData({ name: '', email: '', mobileNumber: '', password: '' });
    setError('');
    setSuccess('');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.email || !formData.mobileNumber) {
      setError('Please fill in all required fields');
      return;
    }

    if (!editingAgent && !formData.password) {
      setError('Password is required for new agents');
      return;
    }

    try {
      const agentData = { ...formData };
      if (!formData.password) delete agentData.password;

      if (editingAgent) {
        await agentsAPI.updateAgent(editingAgent.id, agentData);
        setSuccess('Agent updated successfully');
      } else {
        await agentsAPI.createAgent(agentData);
        setSuccess('Agent created successfully');
      }

      handleCloseDialog();
      fetchAgents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save agent');
    }
  };

  const handleDelete = async (agentId) => {
    if (window.confirm('Are you sure you want to delete this agent?')) {
      try {
        await agentsAPI.deleteAgent(agentId);
        setSuccess('Agent deleted successfully');
        fetchAgents();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete agent');
      }
    }
  };

  return (
      <div className="agents-page">
        {/* Navbar */}
        <div className="navbar">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <h1>Agent Management</h1>
          <div className="avatar" onClick={toggleMenu}>
            {admin?.name?.charAt(0).toUpperCase()}
          </div>
          {menuOpen && (
              <div className="dropdown-menu">
                <div className="menu-item" style={{ cursor: 'default' }}>{admin?.name}</div>
                <div className="menu-item logout" onClick={handleLogout}>Logout</div>
              </div>
          )}
        </div>

        <div className="page-header">
          <h1>Agents</h1>
          <button className="button primary" onClick={() => handleOpenDialog()}>+ Add Agent</button>
        </div>

        {error && <div className="alert error" onClick={() => setError('')}>{error}</div>}
        {success && <div className="alert success" onClick={() => setSuccess('')}>{success}</div>}

        <div className="table-container">
          <table className="agents-table">
            <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile Number</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
            </thead>
            <tbody>
            {loading ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>Loading...</td></tr>
            ) : agents.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No agents found. Click "Add Agent" to create your first agent.</td></tr>
            ) : (
                agents.map(agent => (
                    <tr key={agent.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div className="avatar table-avatar">{agent.name.charAt(0).toUpperCase()}</div>
                          {agent.name}
                        </div>
                      </td>
                      <td>{agent.email}</td>
                      <td>{agent.mobileNumber}</td>
                      <td>{new Date(agent.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="button" onClick={() => handleOpenDialog(agent)}>Edit</button>
                        <button className="button" style={{ background: '#d32f2f', color: '#fff', marginLeft: '5px' }} onClick={() => handleDelete(agent.id)}>Delete</button>
                      </td>
                    </tr>
                ))
            )}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Agent Dialog */}
        {dialogOpen && (
            <div className="dialog-overlay">
              <div className="dialog">
                <h3>{editingAgent ? 'Edit Agent' : 'Add New Agent'}</h3>
                <form onSubmit={handleSubmit}>
                  <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleInputChange} required />
                  <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleInputChange} required />
                  <input type="text" name="mobileNumber" placeholder="Mobile Number" value={formData.mobileNumber} onChange={handleInputChange} required />
                  <input type="password" name="password" placeholder={editingAgent ? "New Password (leave blank to keep current)" : "Password"} value={formData.password} onChange={handleInputChange} required={!editingAgent} />
                  <div className="dialog-actions">
                    <button type="button" onClick={handleCloseDialog}>Cancel</button>
                    <button type="submit" className="primary">{editingAgent ? 'Update' : 'Create'}</button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  );
};

export default Agents;
