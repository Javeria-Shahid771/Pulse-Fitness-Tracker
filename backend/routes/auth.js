const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const notify = require('../utils/notify');

const router = express.Router();
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '14d' });

router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password, avatar } = req.body;
    if (!name || !username || !email || !password)
      return res.status(400).json({ message: 'Name, username, email and password are required.' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });

    const exists = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    });
    if (exists)
      return res.status(409).json({
        message: exists.username === username.toLowerCase() ? 'That username is taken.' : 'That email is already registered.'
      });

    const user = await User.create({ name, username, email, password, avatar: avatar || '' });
    await notify(user._id, 'system', `Welcome to Pulse, ${user.name.split(' ')[0]}! Log your first workout to get started.`, '/workouts');
    const safe = user.toObject();
    delete safe.password;
    res.status(201).json({ token: sign(user._id), user: safe });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (typeof identifier !== 'string' || !identifier.trim() || typeof password !== 'string' || !password)
      return res.status(400).json({ message: 'Enter your username or email and password.' });
    const id = identifier.toLowerCase().trim();
    const user = await User.findOne({ $or: [{ username: id }, { email: id }] });
    if (!user || typeof user.password !== 'string' || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Incorrect username/email or password.' });
    const safe = user.toObject();
    delete safe.password;
    res.json({ token: sign(user._id), user: safe });
  } catch (e) {
    console.error('Login failed:', e);
    res.status(500).json({ message: e.message });
  }
});

router.get('/me', auth, (req, res) => res.json(req.user));

module.exports = router;
