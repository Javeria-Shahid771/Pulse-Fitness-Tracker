# Pulse - Fitness Tracker (MERN)

Workouts, nutrition, progress, analytics, reminders, reports and more.
MongoDB (view it in **MongoDB Compass**) + Express + React (Vite) + Node.

## 1. Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, plus MongoDB Compass (optional but recommended)

## 2. Setup
```bash
# from the project root
npm run install-all

# backend settings (a ready-made .env is included; edit if needed)
#   backend/.env  ->  MONGO_URI=mongodb://127.0.0.1:27017/pulse-fitness
```

## 3. Connect Compass
Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017`.
The database **pulse-fitness** appears after the first run (collections: users, workouts,
meals, progresses, notifications, reminders, supports).

## 4. (Optional) Load demo data
```bash
npm run seed
```
Login with username `demo` and password `demo123`.

## 5. Run
```bash
npm run dev
```
- Frontend: http://localhost:5173
- API:      http://localhost:5001/api/health

Or run them separately: `cd backend && npm run dev` and `cd frontend && npm run dev`.

## Features (mapped to the requirements)
| Requirement | Where |
|---|---|
| Registration with profile photo, secure login (bcrypt + JWT) | Register / Login |
| Profile view and update, goals | Profile |
| Workouts: create / edit / delete, exercises (sets, reps, weight, notes), categories, tags | Workouts |
| Nutrition: meals by type, items, calories and macros | Nutrition |
| Progress: weight, body fat, measurements, performance metrics + charts | Progress |
| Dashboard with activity rings, recent workouts / meals, progress | Dashboard |
| Workout and nutrition analytics | Analytics |
| Notifications: workout complete, goal reached, new followers, support updates | Notifications |
| Search and filters for workouts, meals and users (follow / unfollow) | Search + filters on each page |
| Responsive layout (phone, tablet, desktop) | Whole app |
| Reports: CSV and PDF export with date range | Reports |
| Reminders and alerts (in-app toast + browser notification) | Reminders |
| Settings: theme, units (metric / imperial), notification preferences, password | Settings |
| Support, issue reports and feedback with rating | Support |

## Project structure
```
backend/   Express API (models, routes, middleware, seed)
frontend/  React + Vite app (pages, components, design system in src/index.css)
```

## Notes
- Reminders fire while Pulse is open in a browser tab (allow browser notifications when asked).
- Profile pictures are resized in the browser and stored as small base64 images in MongoDB.
- Change `JWT_SECRET` in `backend/.env` before deploying anywhere public.
