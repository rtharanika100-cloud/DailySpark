# Daily Spark

*Make time. Find focus. Get things done.*

A calm, minimalist productivity web application built with React, TypeScript, Vite, Tailwind CSS, and `localStorage`.

## Implemented Features

- **Dashboard**: Personalized greeting, current date, daily focus goal progress, key daily metrics (`Today's Focus`, `Completed Tasks`, `Completed Sessions`, `Productivity Streak`), task preview with quick-add, quick focus timer widget, daily perspective quotes, and subtle companion feedback.
- **Focus Timer**: Timestamp-accurate countdown (`Focus`, `Short Break`, `Long Break` with `25 / 5 / 15` min defaults), circular progress dial, isolated running companion animation, customizable durations, task linking, tab-inactivity recovery, and `localStorage` persistence across refreshes.
- **Task Manager**: Full CRUD (add, inline edit, delete, toggle completed/pending), priority levels (`High`, `Medium`, `Low`), status filtering (`All`, `Pending`, `Completed`), search, and empty states.
- **Statistics**: Real-time totals shared across Dashboard and Statistics, 7-day focus bar chart with daily goal line, 14-day consistency rhythm, task completion breakdown by priority, and midnight rollover handling.
- **Settings & Themes**: Validated timer durations and daily focus goal, Web Audio completion chime toggle with sound test, auto-start breaks option, JSON export/reset/clear controls, and coordinated Light & Dark themes.
- **Minimal Gamification**: Daily streak tracking with current/best streak and weekly activity calendar, XP and level progression, 8 achievement badges, daily challenges, and milestone toast notifications.

## Tech Stack

- React 18 & TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Browser `localStorage` & Web Audio API

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```
