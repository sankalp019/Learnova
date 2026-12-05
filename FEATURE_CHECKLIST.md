# Product feature checklist

## Available in the current feature branch

| Capability | Status | Notes |
|---|---|---|
| Guest workspace and responsive navigation | Done | No account required. |
| Focus sessions | Done | Start, pause, resume, reset and complete. |
| Focus mode | Done | Dedicated distraction-reduced timer view. |
| Session queue and subtasks | Done | Local browser storage. |
| Study history | Done | 30-day activity and consistency summaries. |
| AI Coach | Existing | Plan, breakdown and insights; requires server-side Gemini configuration. |
| Workload task capture | Done | Assignments, learning, practice and revision tasks. |
| Due date, effort, priority and energy demand | Done | Inputs used by the planner. |
| Manual task progress logging | Done | Remaining effort decreases as work is logged. |
| Adaptive daily plan preview | Done | Deterministic priority, urgency, capacity and energy-fit scoring. |
| Break allocation and unscheduled-work list | Done | Plan stays within the available-time budget. |
| Manual recovery plan | Done | Rebuilds from remaining task effort when the user asks. |
| Timer-to-task progress | Done | Completed focus time from plan-created sessions updates linked task effort; persisted credit prevents duplicate progress after reset. |
| Permanent subject and topic library | Done | Custom subjects/topics stored locally and linkable to tasks. |

## Not implemented yet

| Capability | Status | Why it is deferred |
|---|---|---|
| Automatic missed-session detection and rescheduling | Not built | Requires schedule state and explicit recovery rules. |
| Automatic reflow after overruns or changing availability | Not built | Current recovery is user-triggered. |
| Multi-day workload balancing | Not built | Current plan is for one day at a time. |
| Curated subject/topic starter libraries | Not built | Custom library comes first. |
| Active recall prompts and practice sessions | Not built | Practice page remains an overview. |
| Spaced repetition | Not built | Requires practice evidence and revision history. |
| Evidence-based topic mastery | Not built | Time spent is not treated as mastery. |
| AI task capture using natural language | Not built | Existing Coach does not yet use the task/library model. |
| AI-assisted task estimates and recovery explanations | Not built | Deterministic planner remains the source of truth. |
| Authentication, database and cloud sync | Not built | Guest/local-first workflow remains. |
| Calendar and notifications | Not built | Deferred until core planning is validated. |

## Product rule

StartStudy is an adaptive learning and workload system, not a deadline tracker. Deadlines are only one input. The product must help decide what to do next, fit work into actual capacity, show what will not fit, and support recovery without silently overbooking the student.

## Verification status

The planner and session-progress logic have unit tests in `src/utils/`. GitHub Actions is the source of truth for the latest automated test, lint and build results. A passing CI run does not replace end-to-end browser testing.
