const Support = require('../models/Support');
const crud = require('../utils/crud');
const notify = require('../utils/notify');

module.exports = crud(Support, {
  dateField: 'createdAt',
  filters: ['status', 'category'],
  onCreate: async (doc, req) =>
    notify(req.user._id, 'support', `We received your message: "${doc.subject}". We'll get back to you soon.`, '/support')
});
