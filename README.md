# XPulse

A mobile-first, 16-bit (SNES-style) web app where friends complete shared achievements. Every goal has its own real-life reward, like "1 hour on PC" or "headphones, $100". You finish a goal, the reward unlocks, and you claim it after enjoying it.

This is a learning project built by Mazen and a few friends in their free time. It is not a public product.

## How it works

1. **Create an achievement** with a title, an optional deadline and a list of goals. Each goal has a reward (free text, optional price).
2. **Choose a chain** (on by default): goals must be completed in order, top to bottom. This choice is fixed once saved.
3. **Invite friends** with a link. The link works for several people and expires after 1 hour. The owner can generate a new one at any time.
4. **Everyone completes the same goals**, each with their own progress bar. Only participants can see each other's progress. Nobody else sees anything.
5. **Finish it**: completing a goal plays an animation and unlocks its reward. Completing everything triggers an "ACHIEVEMENT COMPLETE!" screen.

Progress is never stored. It is calculated whenever you look at it, from your completed goals divided by the achievement's active goals.

## v1 scope

- Register, log in, reset a forgotten password, personal dashboard.
- Create, edit and archive achievements with goals and rewards.
- Per-person progress bars and a reward claim step.
- Invite by link, shared progress, leave an achievement.
- Retro pixel UI with chiptune sound effects (generated in the browser).

Postponed: badges, XP and levels, chat, an admin panel, notifications.

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React, Vite, TypeScript, Vitest, React Testing Library |
| Backend | FastAPI, Pydantic, SQLAlchemy 2, Alembic, pytest |
| Database and auth | Supabase Postgres and Supabase Auth |
| CI | GitHub Actions (lint and tests on every push) |

The browser never talks to the database. It logs in through Supabase Auth, then calls the FastAPI backend with the access token. The backend verifies the token, checks what the user is allowed to do, and queries Postgres.

## Project layout

```
backend/    FastAPI app: routers (thin), services (business rules), models, migrations, tests
frontend/   React app: features/ (by feature), components/ui/ (pixel design system)
```

## Running it

Commands for the backend and frontend will be added here as each is set up.
