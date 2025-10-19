import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../components/Styling/Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      let result;
      if (isRegistering) {
        result = await register({
          name: formData.email.split('@')[0],
          email: formData.email,
          password: formData.password,
        });
      } else {
        result = await login(formData);
      }

      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error);
      }
    } catch {
      setError('An unexpected error occurred');
    }
  };

  return (
      <div className="login-container">
        <div className="login-card">
          <h1 className="login-title">Task Distribution System</h1>
          <h2 className="login-subtitle">
            {isRegistering ? 'Create Admin Account' : 'Admin Login'}
          </h2>

          {error && <div className="alert error">{error}</div>}

          <form className="login-form" onSubmit={handleSubmit}>
            <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                required
            />
            <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                required
            />
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Loading...' : isRegistering ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <button
              className="btn-text"
              onClick={() => setIsRegistering(!isRegistering)}
              disabled={loading}
          >
            {isRegistering
                ? 'Already have an account? Sign In'
                : "Don't have an account? Create one"}
          </button>

          {isRegistering && <div className="alert info">
            This will create the initial admin account for the system.
          </div>}
        </div>
      </div>
  );
};

export default Login;
