import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const getDashboard = async (req, res) => {
  let projectFilter = {};
  if (req.user.role !== 'admin') {
    projectFilter = { $or: [{ owner: req.user._id }, { members: req.user._id }] };
  }

  const projects = await Project.find(projectFilter).select('_id title status color');
  const projectIds = projects.map((p) => p._id);

  const allTasks = await Task.find({ project: { $in: projectIds } })
    .populate('assignedTo', 'name email')
    .populate('project', 'title color')
    .sort({ dueDate: 1 });

  const now = new Date();
  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === 'active').length,
    totalTasks: allTasks.length,
    todo: allTasks.filter((t) => t.status === 'todo').length,
    inProgress: allTasks.filter((t) => t.status === 'in_progress').length,
    completed: allTasks.filter((t) => t.status === 'completed').length,
    overdue: allTasks.filter(
      (t) => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) < now
    ).length,
    myTasks: allTasks.filter((t) => t.assignedTo?._id?.toString() === req.user._id.toString()).length,
  };

  const recentTasks = allTasks.slice(0, 8);
  const overdueTasks = allTasks
    .filter((t) => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) < now)
    .slice(0, 10);

  const statusBreakdown = [
    { status: 'To Do', count: stats.todo, color: '#94a3b8' },
    { status: 'In Progress', count: stats.inProgress, color: '#f59e0b' },
    { status: 'Completed', count: stats.completed, color: '#10b981' },
  ];

  const priorityBreakdown = ['low', 'medium', 'high'].map((p) => ({
    priority: p,
    count: allTasks.filter((t) => t.priority === p).length,
  }));

  res.json({
    success: true,
    data: {
      stats,
      statusBreakdown,
      priorityBreakdown,
      recentTasks,
      overdueTasks,
      projects: projects.slice(0, 6),
    },
  });
};
