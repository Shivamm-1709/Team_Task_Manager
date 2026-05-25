import { useEffect, useState } from 'react';
import { FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { PageShell } from '../components/Layout';
import TaskItem from '../components/TaskItem';
import { taskAPI } from '../services/api';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchTasks = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await taskAPI.getAll(params);
      setTasks(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchTasks();
  }, [filter]);

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskAPI.update(taskId, { status });
      fetchTasks();
      toast.success('Task updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(taskId);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <PageShell title="Tasks" subtitle="View and manage all your assigned tasks">
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <FiFilter style={{ color: '#64748b' }} />
        {filters.map((f) => (
          <button
            key={f.value}
            className={`btn ${filter === f.value ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="loading-screen" style={{ minHeight: '20vh' }}><div className="spinner" /></div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Create tasks inside a project to see them here.</p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                  showProject
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
};

export default Tasks;
