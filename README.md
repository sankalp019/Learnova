# Learnova

> An adaptive learning and mastery workspace that helps learners plan realistically, practise deliberately, and retain what they understand.

**Live app:** https://learnova-workspace.vercel.app

Learnova is built around a simple distinction: time spent studying is not the same as learning. The product combines workload planning, subject and topic structure, focused execution, active recall, spaced review, and progress evidence in one workspace.

## Product loop

1. Capture assignments, learning goals, practice, and revision as structured tasks.
2. Organise work by subject and topic.
3. Estimate remaining effort, due dates, importance, and energy demand.
4. Generate a daily plan that respects available time, includes breaks, and exposes work that will not fit.
5. Execute planned blocks with focus sessions and record actual progress.
6. Rebuild the remaining plan when priorities or capacity change.
7. Practise recall and schedule future reviews to strengthen retention.

## Current capabilities

- Guest-first workspace with responsive desktop and mobile navigation.
- Focus sessions with start, pause, resume, reset, completion, and a distraction-reduced focus view.
- Session queue, subtasks, and 30-day study history.
- Workload task capture for assignments, learning, practice, and revision.
- Task metadata for due date, estimated and remaining effort, importance, and energy demand.
- Deterministic daily planning with capacity limits, priority and urgency scoring, break allocation, and an unscheduled-work list.
- User-triggered recovery planning from remaining task effort.
- Subject and topic library with task relationships.
- Practice prompts with self-rated recall and spaced-review intervals.
- Topic-level recall evidence, clearly distinguished from objective mastery.
- Optional AI Coach modes for planning, task breakdown, and insights; server-side Gemini configuration is required.

## Important boundaries

Learnova is still an evolving product. The current planner is daily and recovery is user-triggered; it does not yet automatically detect missed sessions, rebalance multiple days, or reflow a plan after every overrun. Practice confidence is self-reported and is not an objective mastery score. Authentication and cloud sync are not implemented; guest data remains in the browser on the current device.

The scheduler is deterministic and explainable. AI is an optional assistant, not the authority for time arithmetic or silently changing a learner's commitments.

## Technology

- React 19 and Vite
- JavaScript ES modules
- Vanilla CSS and Geist typography
- Browser local storage for guest persistence
- Node test runner and Oxlint
- Vercel deployment and server-side Gemini API route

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

Learnova is an adaptive learning and mastery platform—not merely a deadline tracker, timer, or AI chatbot. Its job is to help learners choose the next useful action, fit work into real capacity, practise what matters, and build lasting understanding without pretending that minutes alone prove mastery.
