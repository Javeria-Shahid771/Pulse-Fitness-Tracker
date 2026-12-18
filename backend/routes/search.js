const express = require('express');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const User = require('../models/User');

const router = express.Router();

router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ workouts: [], meals: [], users: [] });
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const uid = req.user._id;
  const [workouts, meals, users] = await Promise.all([
    Workout.find({ user: uid, $or: [{ title: re }, { tags: re }, { 'exercises.name': re }] }).sort({ date: -1 }).limit(12),
    Meal.find({ user: uid, 'items.name': re }).sort({ date: -1 }).limit(12),
    User.find({ _id: { $ne: uid }, $or: [{ name: re }, { username: re }] }).select('name username avatar bio followers').limit(12)
  ]);
  const me = uid.toString();
  res.json({
    workouts,
    meals,
    users: users.map((u) => ({
      _id: u._id,
      name: u.name,
      username: u.username,
      avatar: u.avatar,
      bio: u.bio,
      followers: u.followers.length,
      isFollowing: u.followers.some((f) => f.toString() === me)
    }))
  });
});

module.exports = router;
