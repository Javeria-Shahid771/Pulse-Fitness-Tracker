const Meal = require('../models/Meal');
const crud = require('../utils/crud');

module.exports = crud(Meal, {
  filters: ['mealType'],
  search: (q) => {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    return { $or: [{ 'items.name': re }, { notes: re }] };
  }
});
