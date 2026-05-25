import { validationResult } from 'express-validator';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { isProjectMember, canManageProject } from '../utils/projectAccess.js';

export const getProjects = async (req, res) => {
  const filter =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { members: req.user._id }] };

  const projects = await Project.find(filter)
    .populate('owner', 'name email role')
    .populate('members', 'name email role')
    .sort({ updatedAt: -1 });

  const projectsWithStats = await Promise.all(
    projects.map(async (project) => {
      const tasks = await Task.find({ project: project._id });
      const total = tasks.length;
      const completed = tasks.filter((t) => t.status === 'completed').length;
      const overdue = tasks.filter(
        (t) => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) < new Date()
      ).length;

      return {
        ...project.toObject(),
        taskStats: { total, completed, overdue, progress: total ? Math.round((completed / total) * 100) : 0 },
      };
    })
  );

  res.json({ success: true, data: projectsWithStats });
};

export const getProject = async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email role')
    .populate('members', 'name email role');

  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  if (req.user.role !== 'admin' && !isProjectMember(project, req.user._id)) {
    return res.status(403).json({ success: false, message: 'Access denied to this project.' });
  }

  const tasks = await Task.find({ project: project._id })
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { project, tasks } });
};

export const createProject = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { title, description, members, status, color } = req.body;
  const memberIds = members || [];

  const validMembers = await User.find({ _id: { $in: memberIds } });
  if (validMembers.length !== memberIds.length) {
    return res.status(400).json({ success: false, message: 'One or more members are invalid.' });
  }

  const allMembers = [...new Set([...memberIds.map(String), req.user._id.toString()])];

  const project = await Project.create({
    title,
    description,
    owner: req.user._id,
    members: allMembers.filter((id) => id !== req.user._id.toString()),
    status: status || 'active',
    color: color || '#6366f1',
  });

  const populated = await Project.findById(project._id)
    .populate('owner', 'name email role')
    .populate('members', 'name email role');

  res.status(201).json({ success: true, data: populated });
};

export const updateProject = async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  if (!canManageProject(project, req.user)) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this project.' });
  }

  const { title, description, members, status, color } = req.body;

  if (title) project.title = title;
  if (description !== undefined) project.description = description;
  if (status) project.status = status;
  if (color) project.color = color;

  if (members !== undefined) {
    const validMembers = await User.find({ _id: { $in: members } });
    if (validMembers.length !== members.length) {
      return res.status(400).json({ success: false, message: 'One or more members are invalid.' });
    }
    project.members = members.filter((id) => id.toString() !== project.owner.toString());
  }

  await project.save();

  const populated = await Project.findById(project._id)
    .populate('owner', 'name email role')
    .populate('members', 'name email role');

  res.json({ success: true, data: populated });
};

export const deleteProject = async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  if (!canManageProject(project, req.user)) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this project.' });
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();

  res.json({ success: true, message: 'Project and related tasks deleted.' });
};
