const express = require('express');
const Notification = require('../models/Notification');
const notify = require('../utils/notify');

const router = express.Router();

router.get('/', async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.type && req.query.type !== 'all') filter.type = req.query.type;
  if (req.query.unread === 'true') filter.read = false;
  res.json(await Notification.find(filter).sort({ createdAt: -1 }).limit(100));
});

router.post('/', async (req, res) => {
  const { type = 'reminder', message, link } = req.body;
  if (!message) return res.status(400).json({ message: 'Message is required.' });
  const n = await notify(req.user._id, type, message, link || '');
  res.status(201).json(n || { skipped: true });
});

router.get('/unread-count', async (req, res) => {
  res.json({ count: await Notification.countDocuments({ user: req.user._id, read: false }) });
});

router.put('/read-all', async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: 'All marked as read.' });
});

router.put('/:id/read', async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
  res.json(n);
});

router.delete('/', async (req, res) => {
  await Notification.deleteMany({ user: req.user._id });
  res.json({ message: 'Cleared.' });
});

router.delete('/:id', async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ message: 'Deleted.' });
});

module.exports = router;
