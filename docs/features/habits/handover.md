# habits: handover

Branch `design/habits` · brief: [brief.md](brief.md)

## Summary

A new Habits page, reached from its own tab between Tasks and Schedule. It lists habits with their schedule, current streak and status. Opening a habit slides in a drawer with its streak, status and last 14 days. Text is in English and Chinese, and there are loading, empty and "couldn't load" states.

It is a prototype: every habit is sample data and nothing is saved.

What has been checked: the lint check passes, and the screenshots below show the table and the open drawer on a desktop-sized screen. No type check or tests were run. The loading, empty and error states, the narrow-screen layout and the Chinese text have not been reviewed on screen. A shared preview link had not arrived when sharing timed out.

## Screens

### `/?view=habits`

On this branch's preview (or the app run locally), sign in and open `/?view=habits`.

![/?view=habits](handover/1-view-habits.png)

### `/?view=habits`

On this branch's preview (or the app run locally), sign in and open `/?view=habits`.

![/?view=habits](handover/2-view-habits-open.png)

## Decisions

- **Habits open in a drawer.** A drawer, a modal and an inline row were compared, and the drawer was chosen. It replaced an earlier side panel. The saved versions "v1 drawer" and "v2 inline" still contain all three options.
- **A missed habit is amber, not red.** Red stays for overdue and delete. This is now a design rule. The library tag has no amber tone, so the colour is applied on this page only.
- **A streak counts scheduled days done in a row**, shown as "12 in a row", so it reads correctly for weekly habits too. This is the prototype's assumption.
- **The table is made for this page**, because the component library has none. It uses the library's colours and spacing.
- **A link ending in `?view=habits` opens straight on Habits**, for sharing and screenshots.

Notes for engineering:

- `OpenInModal.tsx` and `OpenInRow.tsx` in `src/features/habits` are empty leftovers of the options not chosen and can be deleted.
- `src/lib/habits.ts` works out the server address itself; consider moving the call next to the other server calls.
- This work starts from the design system branch (`chore/create-design-system`). Until that is merged, this pull request also shows its changes.

## Engineering tasks

From `prototype/ledger.json`; the `ledger` check stays red until each is done (the harden skill walks them).

- [ ] Build GET /api/habits returning Habit[] { id: string; name: string; scheduledDays: (0-6, 0 = Monday)[]; currentStreak: integer; status: on_track | due_today | missed | paused; lastDays: { date: yyyy-MM-dd; outcome: done | missed | open | off | paused }[14] }. Replaces the stand-in `prototype/fakes/habits/habits.ts`, used by `/?view=habits`. Habits have no table or API yet.

## Proposed contracts

In `src/types.ts`; the fakes are typed against them.

### GET /api/habits

```
Habit[] { id: string; name: string; scheduledDays: (0-6, 0 = Monday)[]; currentStreak: integer; status: on_track | due_today | missed | paused; lastDays: { date: yyyy-MM-dd; outcome: done | missed | open | off | paused }[14] }
```

## Open questions

- Who asked for habit tracking, and why?
- Should people add, edit, pause and tick off habits in the first release?
- Should a streak count scheduled days in a row?
- Are On track, Due today, Missed last time and Paused the right statuses, and which wins when more than one applies?
- Should habits work on this device without signing in and sync across devices, as tasks do? The proposed contract only reads habits from the server.
- Should the library tag get an amber tone?
- With a habit name focused, the Space key starts the focus timer (an app-wide shortcut) instead of opening the habit; Enter opens it. Is that acceptable?

## Not designed

- Adding, editing, deleting, pausing and ticking off habits.
- History older than 14 days.
- Reminders and notifications.
- Sorting, filtering and searching habits.
- Habits on the Overview page.
