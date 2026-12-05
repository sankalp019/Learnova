# Adaptive Learning System — Product Implementation Plan

## Product definition

StartStudy is an adaptive learning and workload system. It helps a student decide what to work on next, make a realistic plan, and recover when the day does not go to plan. It is not primarily a deadline tracker, timer, or AI chatbot.

## Product loop

1. Capture learning goals and coursework as structured tasks.
2. Organise tasks under subjects and topics.
3. Estimate remaining effort, due date, importance, and energy demand.
4. Build a daily plan within the student's actual available time.
5. Execute study blocks and record progress.
6. Rebuild the remaining plan when time, energy, or priorities change.
7. Use practice results to update topic confidence and revision timing.

## Product principles

- The scheduler is deterministic, explainable, and testable. AI must not own time arithmetic or silently change commitments.
- Due dates are one input among several, alongside importance, learning goals, remaining effort, energy, and available time.
- A missed block is a planning event, not a student failure. Recovery should redistribute work, not blindly stack it onto tomorrow.
- Plans must fit the stated time budget, include breaks, and clearly show what could not fit.
- Mastery must be based on recall/practice evidence, not minutes spent.
- Local-first guest use remains available. Authentication and cloud sync come after the core workflow is proven.

## Build sequence

### Stage 1 — Workload foundation
- [x] Define a normalized task model.
- [x] Add deterministic plan generation with time budgets, priority, due-date urgency, energy demand, and breaks.
- [x] Add recovery-plan recalculation from unfinished tasks.
- [x] Add unit tests for task validation, progress, scheduling, breaks, and recovery.
- [x] Integrate task creation and task state into the workspace UI.
- [x] Link queued study blocks to tasks and subtract actual completed focus time.
- [x] Persist applied task-progress credit so resetting a session cannot credit the same minutes twice.
- [x] Add a permanent local-first Subject & Topic Library and task relationships.

### Stage 2 — Adaptive execution
- [x] Provide a manual recovery action that rebuilds a plan from remaining task effort.


- [ ] Connect planned blocks to the existing session timer.
- [ ] Track actual elapsed focus time rather than assuming the planned duration was completed.
- [ ] Detect overruns, interruptions, and missed blocks.
- [ ] Offer a transparent recovery plan using remaining time and unfinished tasks.
- [ ] Preserve user control: preview changes and confirm before replacing a plan.

### Stage 3 — Learning structure and energy
- [x] Build a custom Subject & Topic Library.
- [ ] Add curated starter libraries and import/export.
- [ ] Add a lightweight energy check-in and realistic capacity settings.
- [ ] Protect recurring revision and skill-practice time from being crowded out by assignments.
- [ ] Add workload limits and avoid overbooking.

### Stage 4 — Practice and mastery
- [x] Add manual active-recall prompts and confidence ratings.
- [x] Add a simple spaced-review schedule based on self-ratings (1/2/4/7/14-day intervals).
- [x] Show topic-level self-reported recall evidence and label its limitations honestly.
- [ ] Replace time-only "mastery" claims with demonstrated-learning indicators.

### Stage 5 — AI assistance
- [ ] Keep AI optional and non-blocking.
- [ ] Use AI for natural-language task capture, task breakdown, estimate suggestions, and explanations.
- [ ] Validate every AI result against schemas and the deterministic scheduler.
- [ ] Require confirmation before AI-generated tasks or plan changes are saved.
- [ ] Avoid duplicating Coach and quick-add AI workflows.

### Stage 6 — Reliability and accounts
- [ ] Add export/import and resilient local persistence.
- [ ] Add authentication and cloud sync only after the local workflow is stable.
- [ ] Add cross-device conflict handling and privacy controls.
- [ ] Add notifications only when students can control timing and frequency.

## Current implementation boundary

The first implementation slice now includes a persistent task workload, custom subject/topic library, a deterministic daily plan preview, breaks, explicit unscheduled-work reporting, manual recovery, and timer-to-task effort updates for sessions created from the plan. Recovery is user-triggered; missed-session detection, automatic reflow, calendar awareness, and cross-day workload balancing are not implemented yet. Energy is a manual check-in, not inferred from device or behaviour data.

## Definition of done

A student can enter a mix of assignments, learning goals, and revision tasks; set the time and energy they actually have; receive a plan that fits; complete or partially complete work; and regenerate the remaining plan after a missed or overrun block without losing task progress. The product explains what moved and why. Practice cards now use self-ratings to schedule simple review intervals and show topic-level recall confidence; these ratings are not objective mastery tests and do not yet change the adaptive workload priority score.

## Validation note

The original student conversations are exploratory, not proof of demand. Test the core loop with students before adding complex automation, accounts, notifications, or paid AI usage.
