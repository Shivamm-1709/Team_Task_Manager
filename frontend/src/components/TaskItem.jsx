import { FiTrash2 } from 'react-icons/fi';
import { STATUS_LABELS, formatDate, isOverdue } from '../utils/helpers';

const TaskItem = ({ task, onStatusChange, onDelete, showProject }) => {
  const overdue = isOverdue(task);

  return (
    <div className={`task-item ${overdue ? 'overdue' : ''}`}>
      <div className="task-info">
        <h4>{task.title}</h4>
        <small>
          {showProject && task.project?.title && `${task.project.title} · `}
          {task.assignedTo ? `Assigned to ${task.assignedTo.name}` : 'Unassigned'}
          {task.dueDate && ` · ${formatDate(task.dueDate)}`}
        </small>
      </div>
      <div className="task-actions">
        {overdue && <span className="badge badge-overdue">Overdue</span>}
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        <select
          className="status-select"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
        >
          <option value="todo">{STATUS_LABELS.todo}</option>
          <option value="in_progress">{STATUS_LABELS.in_progress}</option>
          <option value="completed">{STATUS_LABELS.completed}</option>
        </select>
        {onDelete && (
          <button className="btn btn-ghost btn-icon" onClick={() => onDelete(task._id)} title="Delete task">
            <FiTrash2 size={15} color="#ef4444" />
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskItem;
