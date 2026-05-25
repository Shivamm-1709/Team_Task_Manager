import { validationResult } from 'express-validator';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { isProjectMember } from '../utils/projectAccess.js';

const populateTask = (query) =>
  query
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email')
    .populate('project', 'title color');

export const getTasks = async (req, res) => {
  const { project, status, assignedTo } = req.query;
  let projectIds = [];

  if (req.user.role === 'admin') {
    const allProjects = await Project.find().select('_id');
    projectIds = allProjects.map((p) => p._id);
  } else {
    const userProjects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    }).select('_id');
    projectIds = userProjects.map((p) => p._id);
  }

  const filter = { project: { $in: projectIds } };
  if (project) filter.project = project;
  if (status) filter.status = status;
  if (assignedTo) filter.assignedTo = assignedTo;

  const tasks = await populateTask(Task.find(filter).sort({ dueDate: 1, createdAt: -1 }));
  res.json({ success: true, data: tasks });
};

export const createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { title, description, projectId, assignedTo, status, priority, dueDate } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  if (req.user.role !== 'admin' && !isProjectMember(project, req.user._id)) {
    return res.status(403).json({ success: false, message: 'Access denied to this project.' });
  }

  if (assignedTo) {
    const isMember =
      project.owner.toString() === assignedTo ||
      project.members.some((m) => m.toString() === assignedTo);
    if (!isMember && req.user.role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Assignee must be a project member.' });
    }
  }

  const task = await Task.create({
    title,
    description,
    project: projectId,
    assignedTo: assignedTo || null,
    createdBy: req.user._id,
    status: status || 'todo',
    priority: priority || 'medium',
    dueDate: dueDate || null,
  });

  const populated = await populateTask(Task.findById(task._id));
  res.status(201).json({ success: true, data: populated });
};

export const updateTask = async (req, res) => {
  const task = await Task.findById(req.params.id).populate('project');
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  const project = task.project;
  if (req.user.role !== 'admin' && !isProjectMember(project, req.user._id)) {
    return res.status(403).json({ success: false, message: 'Access denied.' });
  }

  const { title, description, assignedTo, status, priority, dueDate } = req.body;

  if (title) task.title = title;
  if (description !== undefined) task.description = description;
  if (status) task.status = status;
  if (priority) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate || null;

  if (assignedTo !== undefined) {
    if (assignedTo) {
      const fullProject = await Project.findById(project._id);
      const isMember =
        fullProject.owner.toString() === assignedTo ||
        fullProject.members.some((m) => m.toString() === assignedTo);
      if (!isMember) {
        return res.status(400).json({ success: false, message: 'Assignee must be a project member.' });
      }
    }
    task.assignedTo = assignedTo || null;
  }

  await task.save();
  const populated = await populateTask(Task.findById(task._id));
  res.json({ success: true, data: populated });
};

export const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id).populate('project');
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  const project = task.project;
  const isOwner = project.owner.toString() === req.user._id.toString();
  const isCreator = task.createdBy.toString() === req.user._id.toString();

  if (req.user.role !== 'admin' && !isOwner && !isCreator) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this task.' });
  }

  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted.' });
};
