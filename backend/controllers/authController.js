import { validationResult } from 'express-validator';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

export const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: 'Email is already registered.' });
  }

  const userCount = await User.countDocuments();
  const assignedRole = userCount === 0 ? 'admin' : role === 'admin' ? 'member' : role || 'member';

  const user = await User.create({
    name,
    email,
    password,
    role: assignedRole,
  });

  res.status(201).json({
    success: true,
    data: formatUser(user),
    token: generateToken(user._id),
  });
};

export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  res.json({
    success: true,
    data: formatUser(user),
    token: generateToken(user._id),
  });
};

export const getMe = async (req, res) => {
  res.json({ success: true, data: formatUser(req.user) });
};

export const getUsers = async (req, res) => {
  const users = await User.find().select('-password').sort({ name: 1 });
  res.json({ success: true, data: users });
};
