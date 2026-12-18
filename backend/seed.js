// Fills the database with a demo account so the app looks alive on first run.
// Usage: npm run seed   ->  login with  demo / demo123
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Workout = require('./models/Workout');
const Meal = require('./models/Meal');
const Progress = require('./models/Progress');
const Reminder = require('./models/Reminder');
const Notification = require('./models/Notification');

const day = (offset, hour = 12) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hour, 0, 0, 0);
  return d;
};
let seedN = 7;
const rnd = () => ((seedN = (seedN * 9301 + 49297) % 233280) / 233280);
const pick = (a) => a[Math.floor(rnd() * a.length)];

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pulse-fitness');
  const oldDemo = await User.findOne({ username: 'demo' });
  if (oldDemo) {
    await Promise.all([Workout, Meal, Progress, Reminder, Notification].map((M) => M.deleteMany({ user: oldDemo._id })));
  }
  await User.deleteOne({ username: 'demo' });
  await User.deleteMany({ username: { $in: ['hamza', 'sara'] } });
  const user = await User.create({
    name: 'Ayesha Khan', username: 'demo', email: 'demo@pulse.app', password: 'demo123',
    bio: 'Training for my first half marathon and getting stronger on the side.',
    age: 27, gender: 'female', height: 168,
    goals: { weeklyWorkouts: 4, dailyCalories: 2100, targetWeight: 66 }
  });
  const buddy = await User.create({ name: 'Hamza Ali', username: 'hamza', email: 'hamza@pulse.app', password: 'demo123', bio: 'Lifting, rice and good sleep.' });
  await User.create({ name: 'Sara Malik', username: 'sara', email: 'sara@pulse.app', password: 'demo123', bio: 'Yoga every morning.' });
  const uid = user._id;
  await Promise.all([Workout, Meal, Progress, Reminder, Notification].map((M) => M.deleteMany({ user: uid })));

  // Workouts: ~4 per week for 6 weeks, strength numbers creep up
  const plan = [
    { title: 'Push day', category: 'strength', tags: ['chest', 'gym'], ex: [['Bench press', 4, 8, 40], ['Overhead press', 3, 10, 22], ['Tricep dips', 3, 12, 0]] },
    { title: 'Easy 5K run', category: 'cardio', tags: ['outdoor', 'endurance'], ex: [['Run 5K', 1, 1, 0]] },
    { title: 'Leg day', category: 'strength', tags: ['legs', 'gym'], ex: [['Back squat', 4, 8, 55], ['Romanian deadlift', 3, 10, 45], ['Walking lunges', 3, 12, 12]] },
    { title: 'HIIT circuit', category: 'hiit', tags: ['quick', 'fatburn'], ex: [['Burpees', 4, 15, 0], ['Kettlebell swing', 4, 20, 12]] },
    { title: 'Pull day', category: 'strength', tags: ['back', 'gym'], ex: [['Deadlift', 4, 6, 70], ['Lat pulldown', 3, 10, 40], ['Bicep curls', 3, 12, 10]] },
    { title: 'Morning yoga', category: 'flexibility', tags: ['mobility', 'calm'], ex: [['Sun salutations', 5, 1, 0]] }
  ];
  const workouts = [];
  for (let i = 41; i >= -2; i--) {
    if (i % 7 === 3 || i % 7 === 6) continue; // rest days
    const p = plan[(41 - i) % plan.length];
    const progress = (41 - i) / 41;
    workouts.push({
      user: uid, title: p.title, category: p.category, tags: p.tags, date: day(-i, 7 + Math.floor(rnd() * 11)),
      duration: 30 + Math.floor(rnd() * 40), completed: i > 0,
      exercises: p.ex.map(([name, sets, reps, w]) => ({ name, sets, reps, weight: w ? Math.round((w + progress * 10) / 2.5) * 2.5 : 0 })),
      notes: pick(['Felt strong today.', 'Short on sleep but got it done.', 'New personal best on the last set.', ''])
    });
  }
  await Workout.insertMany(workouts);

  // Meals: last 14 days
  const foods = {
    breakfast: [['Oats with banana', '1 bowl', 340, 11, 62, 6], ['Egg omelette + toast', '2 eggs, 1 slice', 360, 22, 20, 21], ['Greek yogurt & berries', '1 cup', 220, 18, 24, 5]],
    lunch: [['Chicken biryani', '1 plate', 640, 34, 78, 20], ['Grilled chicken salad', '1 large bowl', 420, 38, 18, 20], ['Daal chawal', '1 plate', 520, 20, 88, 9]],
    dinner: [['Salmon & vegetables', '1 fillet', 560, 40, 22, 32], ['Chicken karahi + roti', '1 serving', 610, 42, 38, 30], ['Beef stir-fry', '1 plate', 540, 36, 36, 26]],
    snack: [['Almonds', '30 g', 175, 6, 6, 15], ['Protein shake', '1 scoop', 130, 25, 4, 2], ['Apple', '1 medium', 95, 0, 25, 0]]
  };
  const meals = [];
  for (let i = 13; i >= 0; i--) {
    for (const t of ['breakfast', 'lunch', 'dinner', 'snack']) {
      if (i === 0 && (t === 'dinner' || t === 'snack')) continue;
      if (t === 'snack' && rnd() > 0.7) continue;
      const [name, quantity, calories, protein, carbs, fat] = pick(foods[t]);
      meals.push({ user: uid, mealType: t, date: day(-i, { breakfast: 8, lunch: 13, dinner: 20, snack: 16 }[t]), items: [{ name, quantity, calories, protein, carbs, fat }] });
    }
  }
  await Meal.insertMany(meals);

  // Progress: weekly check-ins for 8 weeks
  const prog = [];
  for (let w = 7; w >= 0; w--) {
    const k = 7 - w;
    prog.push({
      user: uid, date: day(-w * 7 - 1), weight: +(72.4 - k * 0.45 + rnd() * 0.3).toFixed(1), bodyFat: +(27 - k * 0.4).toFixed(1),
      measurements: { chest: 91 - k * 0.2, waist: +(78 - k * 0.6).toFixed(1), hips: +(98 - k * 0.3).toFixed(1), arms: +(28 + k * 0.1).toFixed(1), thighs: +(57 - k * 0.15).toFixed(1) },
      metrics: [{ name: '5K run time', value: +(33 - k * 0.55).toFixed(1), unit: 'min' }, ...(k % 2 === 0 ? [{ name: 'Bench press 1RM', value: 40 + k * 1.5, unit: 'kg' }] : [])]
    });
  }
  await Progress.insertMany(prog);

  await Reminder.insertMany([
    { user: uid, title: 'Morning workout', type: 'workout', time: '07:00', days: [1, 2, 4, 5] },
    { user: uid, title: 'Log your lunch', type: 'meal', time: '13:30', days: [] },
    { user: uid, title: 'Sunday weigh-in', type: 'goal', time: '09:00', days: [0] }
  ]);
  await Notification.insertMany([
    { user: uid, type: 'goal', message: 'Goal reached: you completed 4 workouts this week!', link: '/dashboard' },
    { user: uid, type: 'social', message: 'Hamza Ali (@hamza) started following you.', link: '/search' },
    { user: uid, type: 'workout', message: 'Workout complete: Leg day. Nice work!', link: '/workouts' }
  ]);
  buddy.following.push(uid);
  user.followers.push(buddy._id);
  await buddy.save();
  await user.save();

  console.log('Seeded demo data. Log in with  username: demo   password: demo123');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
