import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiFolder } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { PageShell } from '../components/Layout';
import Modal from '../components/Modal';
import { projectAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PROJECT_COLORS, getInitials } from '../utils/helpers';

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', members: [], color: PROJECT_COLORS[0] });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [projRes, usersRes] = await Promise.all([projectAPI.getAll(), authAPI.getUsers()]);
      setProjects(projRes.data.data);
      setUsers(usersRes.data.data.filter((u) => u._id !== user._id));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleMember = (id) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(id) ? prev.members.filter((m) => m !== id) : [...prev.members, id],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await projectAPI.create(form);
      toast.success('Project created!');
      setShowModal(false);
      setForm({ title: '', description: '', members: [], color: PROJECT_COLORS[0] });
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell
      title="Projects"
      subtitle="Manage your team projects and track progress"
      actions={
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus size={16} /> New Project
        </button>
      }
    >
      {loading ? (
        <div className="loading-screen" style={{ minHeight: '30vh' }}><div className="spinner" /></div>
      ) : projects.length === 0 ? (
        <div className="empty-state card" style={{ padding: '3rem' }}>
          <FiFolder />
          <h3>No projects yet</h3>
          <p>Create your first project to start organizing tasks.</p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setShowModal(true)}>
            <FiPlus /> Create Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="project-card"
              style={{ '--project-color': project.color }}
            >
              <h3>{project.title}</h3>
              <p>{project.description || 'No description'}</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${project.taskStats?.progress || 0}%`, background: project.color }} />
              </div>
              <div className="project-meta">
                <span>{project.taskStats?.completed || 0}/{project.taskStats?.total || 0} tasks done</span>
                <div className="member-avatars">
                  <span title={project.owner?.name}>{getInitials(project.owner?.name)}</span>
                  {(project.members || []).slice(0, 3).map((m) => (
                    <span key={m._id} title={m.name}>{getInitials(m.name)}</span>
                  ))}
                </div>
              </div>
              {project.taskStats?.overdue > 0 && (
                <span className="badge badge-overdue" style={{ marginTop: '0.75rem' }}>
                  {project.taskStats.overdue} overdue
                </span>
              )}
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <Modal
          title="Create New Project"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? 'Creating...' : 'Create Project'}
              </button>
            </>
          }
        >
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Project Title</label>
              <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Website Redesign" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief project overview..." />
            </div>
            <div className="form-group">
              <label>Color</label>
              <div className="color-picker">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-swatch ${form.color === c ? 'selected' : ''}`}
                    style={{ background: c }}
                    onClick={() => setForm({ ...form, color: c })}
                  />
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Team Members</label>
              <div className="member-checkboxes">
                {users.map((u) => (
                  <label key={u._id} className="member-check">
                    <input type="checkbox" checked={form.members.includes(u._id)} onChange={() => toggleMember(u._id)} />
                    {u.name} <span className={`badge badge-${u.role}`}>{u.role}</span>
                  </label>
                ))}
                {users.length === 0 && <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No other users yet.</p>}
              </div>
            </div>
          </form>
        </Modal>
      )}
    </PageShell>
  );
};

export default Projects;
