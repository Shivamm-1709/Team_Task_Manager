import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheck, FiUsers, FiBarChart2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <h2>Organize work. Ship faster.</h2>
        <p>
          A simple workspace for your team to plan projects, assign tasks, and track progress — all in one place.
        </p>
        <div className="auth-features">
          <div className="auth-feature"><FiCheck size={18} /> Role-based access for admins & members</div>
          <div className="auth-feature"><FiUsers size={18} /> Project teams with task assignments</div>
          <div className="auth-feature"><FiBarChart2 size={18} /> Dashboard with overdue tracking</div>
        </div>
      </div>
      <div className="auth-form-panel">
        <div className="auth-form-box">
          <h1>Sign in</h1>
          <p>Enter your credentials to access your workspace.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="you@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
