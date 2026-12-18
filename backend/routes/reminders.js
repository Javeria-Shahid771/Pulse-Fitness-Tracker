const Reminder = require('../models/Reminder');
const crud = require('../utils/crud');

module.exports = crud(Reminder, { dateField: 'createdAt', sort: { time: 1 }, filters: ['type'] });
