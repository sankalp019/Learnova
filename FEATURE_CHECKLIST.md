# Learnova product checklist

## Working in the current repository

| Capability | Status | Notes |
|---|---|---|
| Guest-first workspace | Done | No account required; data stays in this browser. |
| Responsive landing page and workspace navigation | Done | Separate introduction and learning workspace. |
| Focus sessions | Done | Start, pause, resume, reset, complete and fullscreen focus mode. |
| Session queue and subtasks | Done | Sessions can be created manually or from planned workload blocks. |
| Study history | Done | Daily activity, consistency, streaks and subject breakdowns. |
| Workload capture | Done | Assignments, learning, practice and revision tasks. |
| Workload metadata | Done | Due date, estimated and remaining effort, importance and energy demand. |
| Deterministic daily planner | Done | Respects available time, urgency, importance, effort and energy fit. |
| Breaks and unscheduled-work reporting | Done | The plan shows what fits and what must wait. |
| Manual recovery planning | Done | Rebuilds a proposal from remaining task effort. |
| Timer-to-task progress | Done | Completed focus time updates linked task effort without duplicate credit. |
| Subject and topic library | Done | Custom subjects and topics can be linked to workload tasks. |
| Starter subject libraries | Done | Curated starting structures for common learning areas. |
| Subject-library import/export | Done | JSON portability includes topics and recall cards. |
| Active-recall practice | Done | Learners create prompts, reveal answers and self-rate recall. |
| Spaced review | Done | Review intervals adapt to self-ratings (1/2/4/7/14 days). |
| Topic recall evidence | Done | Self-reported confidence is separate from study time. |

## Not implemented yet

| Capability | Status | Boundary |
|---|---|---|
| Multi-day workload balancing | Not built | Current planner proposes one day at a time. |
| Automatic missed-session detection | Not built | Recovery is initiated by the learner. |
| Automatic reflow after overruns | Not built | Existing commitments are not silently changed. |
| Full-workspace backup/restore | Not built | JSON portability currently covers the subject library and recall cards. |
| Authentication and cloud sync | Not built | Guest data remains local to one browser/device. |
| Cross-device conflict handling | Not built | Depends on a future account and sync layer. |
| Objective mastery assessment | Not built | Recall confidence is self-rated, not a verified test score. |
| Curated syllabus-specific content | Not built | Starter sets are topic outlines, not authoritative curricula. |
| Calendar integrations and notifications | Not built | Deferred until core planning is validated. |

## Product rule

Learnova is a learning and mastery workspace, not a deadline tracker or timer. It helps learners structure a subject, decide what to work on next, fit work into actual capacity, practise retrieval and see honest evidence of what they can recall.

## Verification

The pull-request workflow runs unit tests, lint and a production build. Browser-level testing is still required for end-to-end confidence.
