import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const signup = async (req, res) => {
  const { username, password, name, role } = req.body;
  if (!username || !password || !name || !role) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const exists = await User.findOne({ username });
  if (exists) {
    return res.status(400).json({ error: 'Username already exists.' });
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hash, name, role });
  res.status(201).json({ message: 'Signup successful' });
};

export const login = async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ _id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: { _id: user._id, name: user.name, role: user.role } });
};
