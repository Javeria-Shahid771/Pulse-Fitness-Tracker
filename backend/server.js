require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const auth = require('./middleware/auth');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || true, credentials: true }));
app.use(express.json({ limit: '5mb' })); // profile pictures arrive as base64

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', auth, require('./routes/users'));
app.use('/api/workouts', auth, require('./routes/workouts'));
app.use('/api/meals', auth, require('./routes/meals'));
app.use('/api/progress', auth, require('./routes/progress'));
app.use('/api/notifications', auth, require('./routes/notifications'));
app.use('/api/reminders', auth, require('./routes/reminders'));
app.use('/api/support', auth, require('./routes/support'));
app.use('/api/dashboard', auth, require('./routes/dashboard'));
app.use('/api/analytics', auth, require('./routes/analytics'));
app.use('/api/search', auth, require('./routes/search'));
app.use('/api/export', auth, require('./routes/export'));

app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side.' });
});

const PORT = process.env.PORT || 5001;
connectDB().then(() => app.listen(PORT, () => console.log(`Pulse API running on http://localhost:${PORT}`)));
