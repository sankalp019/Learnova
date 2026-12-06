# Learnova

> An adaptive learning and mastery workspace that helps learners organise knowledge, plan realistically, practise deliberately and retain what they understand.

## PRODUCT LINK — LATEST AUTH-ENABLED PREVIEW

**https://learnova-odoub7pr2-sankalpsingh2807-5651.vercel.app**

This is the feature-branch preview with Supabase email/password authentication and per-user cloud workspace sync. The production deployment remains unchanged until the pull request is reviewed and merged.

## GITHUB REPOSITORY

**https://github.com/sankalp019/Learnova**

## USERS / TRAFFIC DASHBOARD

**Status: Not yet verified/configured.** The product's Mastery screen is a learner progress view, not a website traffic dashboard. Enable Vercel Web Analytics for this project, verify that visits are being collected, and add the actual Analytics dashboard URL to [SUBMISSION.md](./SUBMISSION.md).

## DEMO ACCESS

**Email/password account required.** Create an account with a valid email address, confirm the email if prompted, then sign in to enter the workspace. Each account has its own cloud workspace snapshot. The preview uses Supabase Auth and per-user cloud sync. Supabase's built-in email sender has a low sending quota, so simultaneous account creation may be constrained until custom SMTP is configured.

## EVALUATOR QUICK LINKS

- [Submission overview and requirement checklist](./SUBMISSION.md)
- [Features and all in-app navigation destinations](./Features.md)
- [Design and technical overview](./design.md)

## Product loop

1. Organise learning into subjects and topics.
2. Capture assignments, learning goals, practice and revision as structured tasks.
3. Estimate remaining effort, due dates, importance and energy demand.
4. Generate a daily plan that respects available time, includes breaks and exposes work that will not fit.
5. Execute planned blocks with focus sessions and record actual progress.
6. Rebuild a plan when priorities or capacity change.
7. Practise recall and schedule future reviews to strengthen retention.

## Current capabilities

- Guest-first workspace with responsive landing page and desktop/mobile navigation.
- Focus sessions with start, pause, resume, reset, completion and a distraction-reduced focus view.
- Session queue, subtasks and 30-day study history.
- Workload capture for assignments, learning, practice and revision.
- Task metadata for due date, estimated and remaining effort, importance and energy demand.
- Deterministic daily planning with capacity limits, priority and urgency scoring, break allocation and an unscheduled-work list.
- User-triggered recovery planning from remaining task effort.
- Subject and topic library with curated starter sets and task relationships.
- JSON import/export for the subject library, topics and recall cards.
- Practice prompts with self-rated recall and spaced-review intervals.
- Topic-level recall evidence, clearly distinguished from time spent.

## Important boundaries

The planner is currently daily. Automatic missed-session detection, multi-day balancing and automatic reflow are not implemented. Recall confidence is self-reported and is not an objective mastery score. Subject-library JSON portability is available; full-workspace backup/restore is not yet implemented. Authentication and cloud sync are not implemented, so guest data remains in the current browser and device.

The scheduler is deterministic and explainable. It makes planning decisions from visible task priorities, remaining effort, due dates, capacity and energy fit.

## Technology

- React 19 and Vite
- JavaScript ES modules
- CSS with Geist typography
- Browser local storage for guest persistence
- Supabase Auth and per-user workspace snapshot sync for signed-in users
- Node test runner and Oxlint
- Vercel deployment

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

Run checks:

```bash
npm test
npm run lint
npm run build
```

## Data compatibility

The browser storage keys retain the historical `startstudy-` prefix so existing guest data is not silently abandoned during the brand rename. Do not rename these keys without adding and testing a one-time migration.

## Product principle

Learnova is an adaptive learning and mastery platform—not merely a deadline tracker or timer. Its job is to help learners choose the next useful action, fit work into real capacity, practise what matters and build lasting understanding without pretending that minutes alone prove mastery.
