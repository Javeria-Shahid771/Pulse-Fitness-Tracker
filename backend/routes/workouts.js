const Workout = require('../models/Workout');
const crud = require('../utils/crud');
const notify = require('../utils/notify');
const { startOfWeek } = require('../utils/dates');

async function afterComplete(doc, req) {
  await notify(req.user._id, 'workout', `Workout complete: ${doc.title}. Nice work!`, '/workouts');
  const goal = req.user.goals?.weeklyWorkouts || 0;
  if (!goal) return;
  const count = await Workout.countDocuments({
    user: req.user._id,
    completed: true,
    date: { $gte: startOfWeek() }
  });
  if (count === goal)
    await notify(req.user._id, 'goal', `Goal reached: you completed ${goal} workouts this week!`, '/dashboard');
}

module.exports = crud(Workout, {
  filters: ['category', 'completed'],
  search: (q) => {
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    return { $or: [{ title: re }, { tags: re }, { 'exercises.name': re }, { notes: re }] };
  },
  onCreate: async (doc, req) => doc.completed && afterComplete(doc, req),
  onUpdate: async (doc, req, { wasCompleted }) => doc.completed && !wasCompleted && afterComplete(doc, req)
});
