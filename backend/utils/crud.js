const express = require('express');
const { parseDay } = require('./dates');

/**
 * Small CRUD router factory. Every route is scoped to req.user.
 * opts.search      -> function(q) returning a mongo filter fragment
 * opts.filters     -> array of query params that map directly to fields
 * opts.dateField   -> field used with ?from=&to=
 * opts.onCreate / onUpdate -> async hooks
 */
module.exports = function crud(Model, opts = {}) {
  const router = express.Router();
  const { search, filters = [], dateField = 'date', onCreate, onUpdate } = opts;
  const sort = opts.sort || { [dateField]: -1 };

  router.get('/', async (req, res) => {
    try {
      const query = { user: req.user._id };
      filters.forEach((f) => {
        if (req.query[f] && req.query[f] !== 'all') query[f] = req.query[f];
      });
      if (req.query.q && search) Object.assign(query, search(req.query.q.trim()));
      if (req.query.from || req.query.to) {
        query[dateField] = {};
        if (req.query.from) query[dateField].$gte = parseDay(req.query.from);
        if (req.query.to) query[dateField].$lte = parseDay(req.query.to, true);
      }
      const limit = Math.min(parseInt(req.query.limit) || 500, 1000);
      const docs = await Model.find(query).sort(sort).limit(limit);
      res.json(docs);
    } catch (e) {
      res.status(500).json({ message: e.message });
    }
  });

  router.post('/', async (req, res) => {
    try {
      const doc = await Model.create({ ...req.body, user: req.user._id });
      if (onCreate) await onCreate(doc, req);
      res.status(201).json(doc);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  });

  router.put('/:id', async (req, res) => {
    try {
      const doc = await Model.findOne({ _id: req.params.id, user: req.user._id });
      if (!doc) return res.status(404).json({ message: 'Not found.' });
      const wasCompleted = doc.completed;
      Object.assign(doc, req.body, { user: req.user._id });
      await doc.save();
      if (onUpdate) await onUpdate(doc, req, { wasCompleted });
      res.json(doc);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const doc = await Model.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!doc) return res.status(404).json({ message: 'Not found.' });
      res.json({ message: 'Deleted.' });
    } catch (e) {
      res.status(500).json({ message: e.message });
    }
  });

  return router;
};
