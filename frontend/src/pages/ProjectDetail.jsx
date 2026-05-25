import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiPlus, FiArrowLeft, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { PageShell } from '../components/Layout';
import Modal from '../components/Modal';
import TaskItem from '../components/TaskItem';
import { projectAPI, taskAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/helpers';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchProject = async () => {
    try {
      const res = await projectAPI.getOne(id);
      const { project: proj, tasks: t } = res.data.data;
      setProject(proj);
      setTasks(t);
      const team = [proj.owner, ...(proj.members || [])];
      setMembers(team);
    } catch (err) {
      toast.error(err.message);
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const canDelete = project && (isAdmin || project.owner?._id === user?._id);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await taskAPI.create({
        ...taskForm,
        projectId: id,
        assignedTo: taskForm.assignedTo || undefined,
        dueDate: taskForm.dueDate || undefined,
      });
      toast.success('Task created!');
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', assignedTo: '', status: 'todo', priority: 'medium', dueDate: '' });
      fetchProject();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskAPI.update(taskId, { status });
      fetchProject();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(taskId);
      toast.success('Task deleted');
      fetchProject();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await projectAPI.delete(id);
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <PageShell title="Project" subtitle="Loading...">
        <div className="loading-screen" style={{ minHeight: '40vh' }}><div className="spinner" /></div>
      </PageShell>
    );
  }

  const completed = tasks.filter((t) => t.status === 'completed').length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <PageShell
      title={project.title}
      subtitle={project.description || 'Project workspace'}
      actions={
        <>
          <Link to="/projects" className="btn btn-secondary"><FiArrowLeft size={14} /> Back</Link>
          <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>
            <FiPlus size={16} /> Add Task
          </button>
          {canDelete && (
            <button className="btn btn-danger" onClick={handleDeleteProject}>
              <FiTrash2 size={14} /> Delete
            </button>
          )}
        </>
      }
    >
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-icon teal" style={{ background: `${project.color}22`, color: project.color }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: project.color }} />
          </div>
          <div>
            <div className="stat-value">{tasks.length}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><span>✓</span></div>
          <div>
            <div className="stat-value">{progress}%</div>
            <div className="stat-label">Progress</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><span>👥</span></div>
          <div>
            <div className="stat-value">{members.length}</div>
            <div className="stat-label">Team Members</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Project Tasks</h3>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{completed} of {tasks.length} completed</span>
        </div>
        <div className="card-body">
          {tasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks in this project</h3>
              <p>Add a task to start tracking work.</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => setShowTaskModal(true)}>
                <FiPlus /> Add Task
              </button>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showTaskModal && (
        <Modal
          title="Add Task"
          onClose={() => setShowTaskModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateTask} disabled={saving}>
                {saving ? 'Saving...' : 'Create Task'}
              </button>
            </>
          }
        >
          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label>Title</label>
              <input className="form-control" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Assign To</label>
                <select className="form-control" value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}>
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" className="form-control" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}>
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select className="form-control" value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                  {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </PageShell>
  );
};

export default ProjectDetail;
