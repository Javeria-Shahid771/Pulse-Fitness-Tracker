const express = require('express');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const Progress = require('../models/Progress');
const { startOfDay, endOfDay, startOfWeek, addDays, key } = require('../utils/dates');

const router = express.Router();
const sumMeal = (meals, f) => meals.reduce((a, m) => a + m.items.reduce((b, i) => b + (i[f] || 0), 0), 0);

router.get('/', async (req, res) => {
  try {
    const uid = req.user._id;
    const today = startOfDay();
    const weekStart = startOfWeek();
    const sevenAgo = addDays(today, -6);

    const [weekWorkouts, totalWorkouts, recentWorkouts, recentMeals, progress, mealsWeek, completedDates] = await Promise.all([
      Workout.find({ user: uid, completed: true, date: { $gte: weekStart } }),
      Workout.countDocuments({ user: uid, completed: true }),
      Workout.find({ user: uid }).sort({ date: -1 }).limit(4),
      Meal.find({ user: uid }).sort({ date: -1, createdAt: -1 }).limit(4),
      Progress.find({ user: uid, weight: { $ne: null } }).sort({ date: -1 }).limit(2),
      Meal.find({ user: uid, date: { $gte: sevenAgo, $lte: endOfDay() } }),
      Workout.find({ user: uid, completed: true, date: { $gte: addDays(today, -60) } }).select('date')
    ]);

    const mealsToday = mealsWeek.filter((m) => key(m.date) === key(today));

    // 7-day series
    const days = Array.from({ length: 7 }, (_, i) => addDays(sevenAgo, i));
    const weeklyCalories = days.map((d) => ({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      calories: sumMeal(mealsWeek.filter((m) => key(m.date) === key(d)), 'calories')
    }));

    // streak
    const set = new Set(completedDates.map((w) => key(w.date)));
    let streak = 0;
    let cursor = set.has(key(today)) ? today : addDays(today, -1);
    while (set.has(key(cursor))) {
      streak++;
      cursor = addDays(cursor, -1);
    }

    res.json({
      stats: {
        workoutsThisWeek: weekWorkouts.length,
        weeklyGoal: req.user.goals?.weeklyWorkouts || 0,
        minutesThisWeek: weekWorkouts.reduce((a, w) => a + (w.duration || 0), 0),
        totalWorkouts,
        caloriesToday: sumMeal(mealsToday, 'calories'),
        calorieGoal: req.user.goals?.dailyCalories || 0,
        proteinToday: sumMeal(mealsToday, 'protein'),
        carbsToday: sumMeal(mealsToday, 'carbs'),
        fatToday: sumMeal(mealsToday, 'fat'),
        latestWeight: progress[0]?.weight ?? null,
        weightChange: progress.length === 2 ? +(progress[0].weight - progress[1].weight).toFixed(1) : null,
        targetWeight: req.user.goals?.targetWeight ?? null,
        streak
      },
      weeklyCalories,
      recentWorkouts,
      recentMeals
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
