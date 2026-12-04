# focus-streaks: handover

Branch `design/focus-streaks` · brief: [brief.md](brief.md)

## Summary

A "Focus streak" card at the top of the overview page's right-hand column shows the user's current streak (days in a row with at least one finished focus session) and their best streak. A short line under the numbers changes with the day: today already counts, today is still to do, the streak broke, or this is a new best. The card also has loading, error (with "Try again"), and new-user states, plus a "Start focusing" button that opens the timer. All wording exists in English and Chinese. To see it, open the app and pick the Overview tab; add `?streak=pending`, `broken`, `new-best`, `empty`, `loading` or `error` to the address to see each state.

State: the design is finished and checkpointed (v1). The numbers come from a stand-in for a new endpoint, `GET /api/streaks`, which does not exist yet; engineering needs to build it to the proposed contract.

## Screens

### `/`

On this branch's preview (or the app run locally), sign in and open `/`.

![/](handover/1-home-open.png)

### `/?streak=pending`

On this branch's preview (or the app run locally), sign in and open `/?streak=pending`.

![/?streak=pending](handover/2-streak-pending-open.png)

### `/?streak=empty`

On this branch's preview (or the app run locally), sign in and open `/?streak=empty`.

![/?streak=empty](handover/3-streak-empty-open.png)

### `/?streak=error`

On this branch's preview (or the app run locally), sign in and open `/?streak=error`.

![/?streak=error](handover/4-streak-error-open.png)

## Decisions

- **Placement: top of the overview's side rail.** The brief asks for the streak "at a glance" for daily users; the rail's top slot is visible without scrolling on desktop and comes first when the columns stack on small screens.
- **Full card kept over a compact one-line strip.** Both were built and compared side by side (`variants-streak-card.png`). The full card was chosen: it keeps the status sentence and the "Start focusing" action, which carry the motivation now that rewards are out of scope.
- **Current streak in amber, best streak in neutral.** Amber is the app's focus colour; the flame turns amber once today counts.
- **A day counts when it has at least one finished focus session, whatever its length** (working assumption for the brief's open question on short sessions).
- **Days are counted in the user's own time zone.** The app sends its time zone as `?tz=` on the request.
- **The streak stays alive until the end of today.** Before today's first session the card shows the streak up to yesterday with "Finish a focus session today to keep your streak going", not a broken streak.
- **The server computes the streak, not the app.** The app only syncs sessions; a server count stays correct across devices.
- **No dark-mode styles,** per the design rules (light theme only).

## Engineering tasks

From `prototype/ledger.json`; the `ledger` check stays red until each is done (the harden skill walks them).

- [ ] Build GET /api/streaks returning StreakSummary { currentStreak: integer; bestStreak: integer; todayCounted: boolean; lastActiveDate: YYYY-MM-DD | null }. Replaces the stand-in `prototype/fakes/focus-streaks/streaks.ts`, used by `/`. Streaks have no table or API yet; the server should count days with at least one finished focus session in the user's time zone.

## Proposed contracts

In `src/types.ts`; the fakes are typed against them.

### GET /api/streaks

```
StreakSummary { currentStreak: integer; bestStreak: integer; todayCounted: boolean; lastActiveDate: YYYY-MM-DD | null }
```

## Open questions

- Should a day with only a short session count? The prototype counts any finished session; a minimum length could be added later.
- What counts as "finished": a session that ran to its planned end, or any started-and-stopped session? The prototype assumes ran to its end.
- Does the best streak include history from before launch, or start at launch day?
- Time zone changes (travel): which zone wins for a day already counted?
- The overview's "Focus invested" card reads local data while the streak comes from the server; until sync runs they can disagree (visible in the v1 screenshots with fake data).
- 986 older off-token colour and size values exist in product code (outside this feature); a team clean-up, not part of this work.

## Not designed

- Notifications or reminders to keep a streak alive (out of scope).
- Sharing streaks (out of scope).
- Any reward system: badges, points, unlocks (out of scope).
- A streak history or calendar view; only current and best are shown.
- Streak freezes or grace days.
- Mobile-specific layout beyond the existing stacking rules (the card follows the rail's behaviour).
