const Progress = require('../models/Progress');
const crud = require('../utils/crud');

module.exports = crud(Progress, {
  search: (q) => {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    return { $or: [{ 'metrics.name': re }, { notes: re }] };
  },
  sort: { date: 1 }
});
