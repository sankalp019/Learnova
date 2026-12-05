# StartStudy behaviour baseline

Recorded on branch `redesign/learning-platform` before the redesign (from `main` @ 50dc0e0).
Re-run this checklist after every stage. Every item must still pass.

## Tooling baseline

- `npm run lint` (oxlint): 0 warnings, 0 errors
- `npm run build` (vite): passes

## Storage contract (must not change)

- Key per day: `startstudy-sessions-YYYY-MM-DD` (local date).
- Value: JSON array of sessions, newest first:
  `{ id, subject, duration, remaining, status, createdAt, completedAt }`
  - `duration`: planned minutes; `remaining`: seconds left
  - `status`: `pending` | `running` | `paused` | `completed`
  - `createdAt` / `completedAt`: epoch ms (`completedAt` is `null` until completed)
- On load, any `running` session becomes `paused`.
- Earlier days' keys are left untouched.

## Functional checklist

- [ ] Add a session with a subject and a duration (5–120 min select, default 25)
- [ ] The 15/25/45/60 presets set the duration and highlight the active chip
- [ ] An empty subject shows "Please enter a subject name."; typing clears it
- [ ] The subject is trimmed and capped at 80 characters; the form resets after adding
- [ ] A new session appears at the top with status Ready and the full duration shown
- [ ] Start: the countdown decreases once per second and the status reads In Progress
- [ ] Pause and Resume work, and the remaining time is kept
- [ ] Several sessions can run at the same time
- [ ] When the countdown hits 00:00 the session completes automatically and gets `completedAt`
- [ ] The complete button marks a session done early
- [ ] Delete removes active sessions and completed history
- [ ] The progress bar on each card reflects elapsed time
- [ ] Completed sessions go into the "Completed today" accordion (toggle, count, minutes)
- [ ] Stats: sessions planned, completed, completion %, time focused, daily focus out of 120 min
- [ ] Empty state appears when there are no active sessions
- [ ] Refreshing during a running session leaves it paused with the remaining time kept
- [ ] Data survives a reload and is scoped to today's key
- [ ] Layout works at 360px, 768px and 1280px widths

## Test fixture

Paste in the devtools console on the app origin, then reload:

```js
const d = new Date(), k = 'startstudy-sessions-' + [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
localStorage.setItem(k, JSON.stringify([
  { id: 'fx1', subject: 'Calculus problem set', duration: 25, remaining: 900, status: 'running', createdAt: Date.now() - 6e5, completedAt: null },
  { id: 'fx2', subject: 'Organic chemistry', duration: 45, remaining: 2700, status: 'pending', createdAt: Date.now() - 3e5, completedAt: null },
  { id: 'fx3', subject: 'History reading', duration: 30, remaining: 0, status: 'completed', createdAt: Date.now() - 4e6, completedAt: Date.now() - 2e6 }
]));
```

Expected after reload: fx1 is Paused at 15:00, fx2 is Ready at 45:00, fx3 is in Completed, and the stats show 30 min focused, 1 of 3 completed (33%).

## Known gaps (not regressions)

- The countdown counts ticks, so it can drift in background tabs (to be fixed in the Focus stage).
- `/api/coach` and the Gemini integration are not in this repository on any branch as of this baseline.
