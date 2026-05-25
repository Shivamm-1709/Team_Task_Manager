import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFolder, FiCheckSquare, FiClock, FiAlertCircle, FiTrendingUp } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { PageShell } from '../components/Layout';
import TaskItem from '../components/TaskItem';
import { dashboardAPI, taskAPI } from '../services/api';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await dashboardAPI.getStats();
      setData(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskAPI.update(taskId, { status });
      fetchDashboard();
      toast.success('Task updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <PageShell title="Dashboard" subtitle="Loading...">
        <div className="loading-screen" style={{ minHeight: '40vh' }}>
          <div className="spinner" />
        </div>
      </PageShell>
    );
  }

  const { stats, statusBreakdown, recentTasks, overdueTasks, projects } = data;

  return (
    <PageShell title="Dashboard" subtitle={`Here's what's happening across your workspace`}>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon teal"><FiFolder /></div>
          <div>
            <div className="stat-value">{stats.totalProjects}</div>
            <div className="stat-label">Total Projects</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><FiCheckSquare /></div>
          <div>
            <div className="stat-value">{stats.totalTasks}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><FiTrendingUp /></div>
          <div>
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><FiClock /></div>
          <div>
            <div className="stat-value">{stats.inProgress}</div>
            <div className="stat-label">In Progress</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><FiAlertCircle /></div>
          <div>
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Overdue Tasks</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Task Status Overview</h3>
          </div>
          <div className="card-body">
            {statusBreakdown.map((item) => (
              <div key={item.status} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                  <span>{item.status}</span>
                  <strong>{item.count}</strong>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: stats.totalTasks ? `${(item.count / stats.totalTasks) * 100}%` : '0%',
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Active Projects</h3>
            <Link to="/projects" className="btn btn-secondary btn-sm">View all</Link>
          </div>
          <div className="card-body">
            {projects.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>No projects yet. Create one to get started.</p>
            ) : (
              projects.map((p) => (
                <Link
                  key={p._id}
                  to={`/projects/${p._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontWeight: 500, fontSize: '0.9rem' }}>{p.title}</span>
                  <span className={`badge badge-${p.status === 'active' ? 'completed' : 'todo'}`}>{p.status}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '1.25rem' }}>
        <div className="card">
          <div className="card-header">
            <h3>Recent Tasks</h3>
            <Link to="/tasks" className="btn btn-secondary btn-sm">View all</Link>
          </div>
          <div className="card-body">
            {recentTasks.length === 0 ? (
              <div className="empty-state"><p>No tasks yet.</p></div>
            ) : (
              <div className="task-list">
                {recentTasks.map((task) => (
                  <TaskItem key={task._id} task={task} onStatusChange={handleStatusChange} showProject />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ color: stats.overdue > 0 ? '#b91c1c' : undefined }}>Overdue Tasks</h3>
          </div>
          <div className="card-body">
            {overdueTasks.length === 0 ? (
              <div className="empty-state">
                <FiCheckSquare style={{ fontSize: '2rem', color: '#10b981' }} />
                <h3>All caught up!</h3>
                <p>No overdue tasks right now.</p>
              </div>
            ) : (
              <div className="task-list">
                {overdueTasks.map((task) => (
                  <TaskItem key={task._id} task={task} onStatusChange={handleStatusChange} showProject />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
};

export default Dashboard;
