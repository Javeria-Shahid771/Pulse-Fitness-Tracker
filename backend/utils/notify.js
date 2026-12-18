const Notification = require('../models/Notification');
const User = require('../models/User');

const prefKey = { workout: 'workouts', goal: 'goals', social: 'social', reminder: 'reminders' };

// Creates a notification unless the user switched that category off.
module.exports = async function notify(userId, type, message, link = '') {
  try {
    const user = await User.findById(userId).select('preferences');
    const key = prefKey[type];
    if (user && key && user.preferences?.notifications?.[key] === false) return null;
    return await Notification.create({ user: userId, type, message, link });
  } catch (e) {
    console.error('notify failed', e.message);
    return null;
  }
};
