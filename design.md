# Learnova Design and Technical Overview

## 1. Product purpose

Learnova is an adaptive learning and mastery workspace, not merely a deadline tracker or a timer. Its central product loop is:

1. Organise subjects and topics.
2. Capture learning, assignment, practice and revision work.
3. Estimate effort, due dates, importance and energy demand.
4. Build a realistic daily plan around available capacity.
5. Complete focused learning sessions.
6. Practise retrieval and schedule spaced reviews.
7. Inspect progress and decide what to learn next.

## 2. Design principles

- **Learning before activity metrics:** time spent is not presented as proof of mastery.
- **Honest progress:** self-rated recall confidence is labelled as self-reported evidence.
- **Realistic planning:** the daily planner exposes work that does not fit instead of silently overloading the learner.
- **Learner control:** recovery planning is user-triggered; existing commitments are not silently rewritten.
- **Low-friction access:** the current MVP is guest-first and does not require account creation.
- **Responsive use:** workspace navigation supports desktop and mobile layouts.

## 3. Visual system

- Typography: Geist and Geist Mono.
- Interface: React components with project CSS stylesheets.
- Visual direction: focused, editorial learning workspace with clear hierarchy and restrained motion.
- Motion: Motion for React, with reduced-motion preferences respected.
- Icons: Lucide React plus project icon components.
- Responsive behaviour: desktop sidebar and mobile navigation patterns.

## 4. Application architecture

| Layer | Implementation |
|---|---|
| UI framework | React 19 |
| Build/dev server | Vite |
| Language | JavaScript ES modules |
| Styling | CSS |
| Motion | Motion for React |
| Icons | Lucide React |
| Persistence | Browser localStorage |
| Automated tests | Node.js built-in test runner |
| Linting | Oxlint |
| Hosting | Vercel |

### Main source areas

- `src/App.jsx`: workspace shell, navigation, session state and daily overview.
- `src/LandingPage.jsx`: public landing experience.
- `src/SessionsView.jsx`, `src/SessionCard.jsx`, `src/AddSessionForm.jsx`: learning sessions.
- `src/ProgressView.jsx`: progress and study history.
- `src/components/PlannerView.jsx`: daily planning interface.
- `src/components/LibraryView.jsx`: subject and topic library.
- `src/components/PracticeView.jsx`: active recall and spaced review.
- `src/components/FocusModeOverlay.jsx`: distraction-reduced focus experience.
- `src/utils/`: planning, session progress and study-history logic.

## 5. Navigation model

The application is a single-page React app with in-app hash destinations:

- `/` — landing page
- `#today` — Home
- `#learning` — Learning
- `#planner` — Plan
- `#library` — Library
- `#practice` — Practice
- `#mastery` — Mastery

These are client-side navigation destinations, not independent backend routes.

## 6. Data and privacy model

- Guest workspace data is stored in browser localStorage.
- Historical storage keys retain the `startstudy-` prefix for compatibility with existing guest data.
- There is no account system, server-side user database or cloud sync in the current MVP.
- Users should avoid entering sensitive information.
- A subject-library JSON import/export exists; it is not a full workspace backup.

## 7. Planning and mastery logic

The daily planner is deterministic and explainable. It considers visible task properties such as remaining effort, due dates, importance, available capacity and energy fit. It allocates breaks and identifies work that cannot fit in the current plan.

Practice uses learner-created recall prompts and self-ratings to determine spaced-review intervals. These ratings are evidence of perceived recall, not independently verified mastery.

## 8. Known technical/product boundaries

- Planning is daily, not multi-day.
- Missed-session detection and automatic reflow are not implemented.
- Authentication and cloud sync are not implemented.
- Full-workspace backup/restore is not implemented.
- Calendar integrations and notifications are not implemented.
- Product traffic analytics instrumentation has not yet been verified as enabled.
- End-to-end browser QA must be completed and documented separately from unit tests.

## 9. Local development and checks

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

## 10. Deployment

Production URL: https://learnova-workspace.vercel.app

The production deployment should be checked before each submission. A GitHub commit alone does not prove that the latest commit is live.
