const express = require('express');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const { startOfDay, startOfWeek, addDays, key } = require('../utils/dates');

const router = express.Router();

router.get('/workouts', async (req, res) => {
  try {
    const all = await Workout.find({ user: req.user._id, completed: true }).sort({ date: 1 });

    // Frequency: last 8 weeks
    const thisWeek = startOfWeek();
    const weeks = Array.from({ length: 8 }, (_, i) => addDays(thisWeek, (i - 7) * 7));
    const frequency = weeks.map((w) => {
      const end = addDays(w, 7);
      const inWeek = all.filter((x) => x.date >= w && x.date < end);
      return {
        label: w.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        workouts: inWeek.length,
        minutes: inWeek.reduce((a, x) => a + (x.duration || 0), 0)
      };
    });

    // Category split
    const catMap = {};
    all.forEach((w) => (catMap[w.category] = (catMap[w.category] || 0) + 1));
    const categories = Object.entries(catMap).map(([name, value]) => ({ name, value }));

    // Exercise history (top weight + volume per session)
    const ex = {};
    all.forEach((w) =>
      w.exercises.forEach((e) => {
        const name = e.name.trim();
        if (!name) return;
        (ex[name] = ex[name] || []).push({
          date: w.date,
          label: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          weight: e.weight || 0,
          volume: (e.sets || 0) * (e.reps || 0) * (e.weight || 0),
          sets: e.sets,
          reps: e.reps
        });
      })
    );

    res.json({
      totals: {
        sessions: all.length,
        minutes: all.reduce((a, w) => a + (w.duration || 0), 0),
        volume: Object.values(ex).flat().reduce((a, e) => a + e.volume, 0)
      },
      frequency,
      categories,
      exercises: ex,
      exerciseNames: Object.keys(ex).sort()
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/nutrition', async (req, res) => {
  try {
    const days = Math.min(parseInt(req.query.days) || 14, 90);
    const start = addDays(startOfDay(), -(days - 1));
    const meals = await Meal.find({ user: req.user._id, date: { $gte: start } });

    const daily = Array.from({ length: days }, (_, i) => {
      const d = addDays(start, i);
      const dm = meals.filter((m) => key(m.date) === key(d));
      const sum = (f) => dm.reduce((a, m) => a + m.items.reduce((b, it) => b + (it[f] || 0), 0), 0);
      return {
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calories: Math.round(sum('calories')),
        protein: Math.round(sum('protein')),
        carbs: Math.round(sum('carbs')),
        fat: Math.round(sum('fat')),
        logged: dm.length > 0
      };
    });

    const logged = daily.filter((d) => d.logged);
    const totals = logged.reduce(
      (a, d) => ({ protein: a.protein + d.protein, carbs: a.carbs + d.carbs, fat: a.fat + d.fat, calories: a.calories + d.calories }),
      { protein: 0, carbs: 0, fat: 0, calories: 0 }
    );
    const mealTypes = {};
    meals.forEach((m) => {
      const c = m.items.reduce((a, i) => a + (i.calories || 0), 0);
      mealTypes[m.mealType] = (mealTypes[m.mealType] || 0) + c;
    });

    res.json({
      daily,
      avgCalories: logged.length ? Math.round(totals.calories / logged.length) : 0,
      daysLogged: logged.length,
      goal: req.user.goals?.dailyCalories || 0,
      macros: [
        { name: 'Protein', value: totals.protein },
        { name: 'Carbs', value: totals.carbs },
        { name: 'Fat', value: totals.fat }
      ],
      byMealType: Object.entries(mealTypes).map(([name, value]) => ({ name, value: Math.round(value) }))
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
