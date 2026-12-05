# Learnova — Product implementation plan

## Product definition

Learnova is an adaptive learning and mastery workspace. It helps learners structure what they want to understand, decide what to work on next, make realistic plans, practise retrieval and return to concepts until they can recall them.

It is not primarily a deadline tracker or a timer. Time is useful operational data, but it is not proof of learning.

## Core learning loop

1. Organise learning into subjects and topics.
2. Capture assignments, learning goals, practice and revision as structured tasks.
3. Estimate remaining effort, due dates, importance and energy demand.
4. Generate a daily plan that respects available time and includes breaks.
5. Execute study blocks and record actual progress.
6. Rebuild a proposal when priorities or available time change.
7. Create active-recall prompts, review them on a spaced schedule and inspect topic-level recall evidence.

## Product principles

- Planning decisions are deterministic, visible and testable.
- A plan must respect the stated time budget and show work that will not fit.
- Deadlines are one input alongside importance, learning goals, remaining effort and energy.
- Missed work is a planning event, not a personal failure.
- Existing commitments are never silently rewritten.
- Study minutes and self-rated recall are separate signals; neither is presented as independently verified mastery.
- Guest use remains available without requiring an account.
- Data portability and local persistence come before mandatory account creation.

## Current implementation

### Learning structure
- [x] Custom subject and topic library.
- [x] Curated starter topic sets for common learning areas.
- [x] JSON export/import for the subject library and recall cards.
- [x] Subject/topic relationships on workload tasks.

### Workload and planning
- [x] Normalized workload task model.
- [x] Task types for assignments, learning, practice and revision.
- [x] Due date, remaining effort, priority and energy-demand metadata.
- [x] Deterministic daily plan with capacity limits and break allocation.
- [x] Explicit list of work that cannot fit.
- [x] Manual recovery plan from remaining task effort.
- [x] Planned study blocks connect to focus sessions.
- [x] Actual completed focus time updates linked task effort without duplicate credit.

### Practice and progress
- [x] Manual active-recall prompts.
- [x] Reveal-answer flow and learner self-rating.
- [x] Simple spaced-review schedule.
- [x] Topic-level recall evidence with clear limitations.
- [x] Study activity and consistency analytics.

## Next build stages

### Stage 1 — Reliability and recovery
- [ ] Detect missed or interrupted blocks without assuming the learner failed.
- [ ] Offer a recovery preview using remaining capacity and unfinished work.
- [ ] Add multi-day workload balancing with explicit weekly capacity.
- [ ] Add a complete workspace backup and restore format.
- [ ] Add validation for imported data and migration tests.

### Stage 2 — Learning depth
- [ ] Add curated, editable subject outlines labelled by source and level.
- [ ] Add topic prerequisites and learner-defined learning paths.
- [ ] Add practice-session history and trend views.
- [ ] Add evidence-backed mastery checks that go beyond self-ratings.

### Stage 3 — Accounts and sync
- [ ] Evaluate authentication and cloud storage only after local workflows are stable.
- [ ] Preserve guest mode and provide explicit guest-to-account migration.
- [ ] Add cross-device conflict resolution, privacy controls and data export/deletion.
- [ ] Keep infrastructure costs and operational responsibilities transparent.

### Stage 4 — Integrations
- [ ] Evaluate calendar import/export and optional reminders.
- [ ] Make notification timing fully user-controlled.
- [ ] Add integrations only when they improve the learning loop without adding setup friction.

## Definition of done

A learner can organise a subject into topics, add coursework and learning goals, set realistic capacity, generate a plan that fits, run study blocks, record actual progress, recover from interruptions, practise recall and inspect honest topic-level evidence. The app remains useful without an account and never treats time logged as proof of mastery.
