# Focus streaks

## User problem

People who use focusdeck every day lose motivation because nothing shows them their consistency.

## Who asked and why

- Our support inbox has several requests asking for a streak counter.
- The product lead asked for it after a user interview round in November.

## Goals

- On the overview page, show how many days in a row the user has completed at least one focus session (current streak).
- On the same page, show the user's best streak.

## Out of scope

- Notifications (for example reminders to keep a streak alive).
- Sharing streaks.
- Any reward system (badges, points, unlocks).

## Open questions

- Should a day with only a short session count? (From the notes.) Working assumption for the prototype: any completed focus session counts, whatever its length; a minimum length can be added later.
- When does a day end: at midnight in the user's own time zone? Working assumption: yes.
- Before today's first session, does the current streak show as still alive (counting up to yesterday) or as broken? Working assumption: it stays alive until the end of today.
- What does "completed" mean: a session that ran to its planned end, or any session that was started and stopped? Working assumption: ran to its planned end.
- Does the best streak include history from before launch, or start counting from launch day?
- What does a new user with no sessions see? Working assumption: a friendly empty state inviting them to complete a first session.

## Insights

- The demand is for visible consistency, not rewards: the notes rule rewards out, so the counter itself has to carry the motivation.
- Daily users are the audience, so the streak should be visible at a glance on the overview page, without extra clicks.

## Sources

- Designer's notes for focus streaks, pasted into the session on 2026-12-04.
- Support inbox requests for a streak counter (referenced in the notes, not attached).
- User interview round, November 2026 (referenced in the notes, not attached).
