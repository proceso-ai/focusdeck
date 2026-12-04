# weekly-review: handover

Branch `design/weekly-review` · brief: [brief.md](brief.md)

## Summary

Weekly review is a new screen, reached from a new **Review** tab in the header (and in the bottom bar on phones), that shows last week at a glance: every task finished, and the total focus time. It is a working prototype (checkpoint v1) on stand-in data. Loading, error ("Try again") and empty states are designed, it works in English and Chinese, and the two cards stack into one column on narrow screens.

## Screens

### `/`

On this branch's preview (or the app run locally), sign in and open `/`.

![/](handover/1-home-open.png)

## Decisions

- **Its own tab, not part of Overview.** Overview is about today; the review is a look back, and the brief asks for "one screen".
- **Two cards: tasks finished (wide) and focus time (narrow, on the right).** One card per question, as asked. The task list needs room; focus time is one number.
- **Each finished task shows its project dot and the weekday it was finished.** That lets people see where the week went without opening anything.
- **Focus time is amber** and reuses the app's summary-card style, because amber already means focus in the app.
- **Focus time shows hours and minutes ("11 h 25 m") with the number of focus sessions under it**, matching how the app shows focus time elsewhere.
- **"Last week" means Monday to Sunday for now**, matching the app's existing week. This is still an open question (below).
- **Built from the shared component library** (cards, summary card, empty state, button), and new screens follow the design rules.

## Engineering tasks

From `prototype/ledger.json`; the `ledger` check stays red until each is done (the harden skill walks them).

- [ ] Build GET /api/weekly-review returning WeeklyReview { weekStart: date; weekEnd: date; finishedTasks: { id, title, projectId, completedAt }[]; focusSeconds: integer; focusSessionCount: integer }. Replaces the stand-in `prototype/fakes/weekly-review/weekly-review.ts`, used by `review`. Tasks keep no completion time and focus time has no dates, so there is no per-week summary yet.

## Proposed contracts

In `src/types.ts`; the fakes are typed against them.

### GET /api/weekly-review

```
WeeklyReview { weekStart: date; weekEnd: date; finishedTasks: { id, title, projectId, completedAt }[]; focusSeconds: integer; focusSessionCount: integer }
```

## Open questions

- Should the week end on Friday or Sunday? (From the brief.) The prototype uses Monday to Sunday.
- If people open it on Friday, should it show *this* week so far instead of last week? The prototype shows last week.
- The brief also asks for **the day they focused most**. It is not on the screen yet. Should it be a third card or a line inside the focus card?
- Should the review show only last week, or let people step back to earlier weeks?

## Not designed

- Sharing the review with anyone (out of scope in the brief).
- The day focused most (see open questions).
- Browsing earlier weeks.
- A Friday reminder or notification that the review is ready.
- Phone screenshots: only the desktop layout was checked in a checkpoint.
