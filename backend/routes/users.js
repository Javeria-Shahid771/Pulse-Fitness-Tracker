const express = require('express');
const User = require('../models/User');
const Workout = require('../models/Workout');
const notify = require('../utils/notify');

const router = express.Router();
const publicFields = 'name username avatar bio followers following createdAt';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  const filter = { _id: { $ne: req.user._id } };
  if (q) {
    const re = new RegExp(escapeRe(q), 'i');
    filter.$or = [{ name: re }, { username: re }];
  }
  const users = await User.find(filter).select(publicFields).limit(30);
  const me = req.user._id.toString();
  res.json(
    users.map((u) => ({
      _id: u._id,
      name: u.name,
      username: u.username,
      avatar: u.avatar,
      bio: u.bio,
      followers: u.followers.length,
      following: u.following.length,
      isFollowing: u.followers.some((f) => f.toString() === me)
    }))
  );
});

router.put('/me', async (req, res) => {
  try {
    const allowed = ['name', 'bio', 'age', 'gender', 'height', 'avatar', 'goals', 'preferences', 'email'];
    const user = await User.findById(req.user._id);
    const flatten = (obj, prefix = '') =>
      Object.entries(obj || {}).reduce((acc, [k, v]) => {
        if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(acc, flatten(v, `${prefix}${k}.`));
        else acc[`${prefix}${k}`] = v;
        return acc;
      }, {});
    allowed.forEach((k) => {
      if (req.body[k] === undefined) return;
      if (k === 'goals' || k === 'preferences') {
        Object.entries(flatten(req.body[k], `${k}.`)).forEach(([path, v]) => user.set(path, v));
      } else user.set(k, req.body[k]);
    });
    await user.save();
    const safe = user.toObject();
    delete safe.password;
    res.json(safe);
  } catch (e) {
    res.status(400).json({ message: e.code === 11000 ? 'That email is already in use.' : e.message });
  }
});

router.put('/me/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  if (!(await user.matchPassword(currentPassword || '')))
    return res.status(400).json({ message: 'Current password is incorrect.' });
  if (!newPassword || newPassword.length < 6)
    return res.status(400).json({ message: 'New password must be at least 6 characters.' });
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated.' });
});

router.post('/:id/follow', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) return res.status(400).json({ message: "You can't follow yourself." });
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found.' });
    const me = await User.findById(req.user._id);
    const already = me.following.some((f) => f.toString() === target._id.toString());
    if (already) {
      me.following.pull(target._id);
      target.followers.pull(me._id);
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);
      await notify(target._id, 'social', `${me.name} (@${me.username}) started following you.`, '/search');
    }
    await me.save();
    await target.save();
    res.json({ isFollowing: !already, followers: target.followers.length });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const u = await User.findById(req.params.id).select(publicFields);
    if (!u) return res.status(404).json({ message: 'User not found.' });
    const workouts = await Workout.countDocuments({ user: u._id, completed: true });
    res.json({ ...u.toObject(), workouts });
  } catch (e) {
    res.status(400).json({ message: 'Invalid user id.' });
  }
});

module.exports = router;
