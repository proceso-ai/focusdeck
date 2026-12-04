# weekly-review: handover

Branch `design/weekly-review` · brief: [brief.md](brief.md)

## Summary

Weekly review is a new screen, reached from the menu, the header tabs and the bottom bar on phones. It answers "what did I get done last week?" with two cards side by side: **Finished tasks** (how many, and each task with the day it was finished) and **Focus time** (last week's total). The cards stack on a narrow window. It is a working prototype on sample data (checkpoint v1); empty, loading and error states are designed and can be seen by adding `?state=empty`, `?state=loading` or `?state=error` to the preview link.

## Screens

### `/`

On this branch's preview (or the app run locally), sign in and open `/`.

![/](handover/1-home-open.png)

### `/?state=empty`

On this branch's preview (or the app run locally), sign in and open `/?state=empty`.

![/?state=empty](handover/2-state-empty-open.png)

## Decisions

- **Its own screen, not a section of Overview**: users asked for one screen they open on Friday, and Overview is about today.
- **One card per number**: finished tasks and focus time each get a card, as asked, following the app's page-of-cards layout with 16px gaps.
- **List the finished tasks, not just a count**: the problem is not knowing *what* got done, so the card names each task and the day it was finished.
- **"Last week" runs Monday to Sunday** for now, with the dates shown under each card title, until the open question below is settled.
- **Empty week**: each card says what's missing and what to do next ("Finish one in Tasks and it shows up here", "Start a timer and it counts here") instead of showing a zero.
- **Error**: one message with a Try again button, instead of two broken cards.
- **Every line is translated** into English and Chinese, like the rest of the app.

## Engineering tasks

From `prototype/ledger.json`; the `ledger` check stays red until each is done (the harden skill walks them).

- [ ] Build GET /api/reviews/weekly returning WeeklyReview { weekStart: number; weekEnd: number; finishedTasks: { id, title, completedAt }[]; focusSeconds: integer }. Replaces the stand-in `prototype/fakes/weekly-review/weekly-review.ts`, used by `review`. There is no weekly review endpoint, and tasks do not record when they were completed.

## Proposed contracts

In `src/types.ts`; the fakes are typed against them.

### GET /api/reviews/weekly

```
WeeklyReview { weekStart: number; weekEnd: number; finishedTasks: { id, title, completedAt }[]; focusSeconds: integer }
```

## Open questions

- Should the week end on Friday or Sunday? The prototype uses Monday to Sunday.
- Users asked for "this week" on Friday; the prototype shows last week. Which should Friday's review show: the week so far, or the week just ended?
- Should the review open by itself on Friday (a reminder or a prompt), or only when people go to it?
- The app has 986 colour and size values from before the design kit that are not design tokens; the new screen adds none. Plan to replace them over time.
- The app's full type check did not run on this computer before handover; please let CI confirm it.

## Not designed

- **The day they focused most**: it's in the brief's goals but wasn't built in v1; it needs focus time per day, which the app doesn't record yet.
- **Sharing the review** with anyone: out of scope for now, per the brief.
- Looking back at weeks before last week.
- A dark theme (the app is light-only).
