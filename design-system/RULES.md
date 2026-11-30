# Design rules

Rules the code cannot express. Read before building a screen. One line each; no two rules may contradict.

## Components

- Build screens from `src/components/ui`: Badge, Button, Card, Chip, Dialog, EmptyState, IconButton, ProgressBar, SegmentedControl, SelectField, StatCard, TextField, ToggleChip.
- Existing screens still use their own class names; build new screens from the library and leave old ones as they are unless asked to move them.
- A summary card has at most one header action, a ghost button at the right of the title.
- A panel or list with nothing in it gets a boxed empty state; an empty section inside a card gets one inline line.
- A screen that opens a dialog or drawer registers it with `src/lib/overlayStack.ts`, so Escape and the Android back button close it.

## Layout

- A page is a set of cards with 16px gaps (`var(--space-16)`); overview and timer pages have a main column and a 320px side rail (`var(--size-rail)`).
- Below 900px the columns stack into one.
- At 760px and below, bottom navigation replaces the header tabs and dragging handles are hidden.
- Content scrolls inside its card or workspace, never the whole page.

## Status and colour

- Reuse the palette in `src/styles/index.css` and the values in `src/components/ui/tokens.css`; a new token goes in `tokens.css`.
- Green is the main action and the selected state, amber is the focus timer, edit mode and a missed habit, blue is events and work in progress, red is overdue and delete.
- Text on amber is dark (`var(--on-focus)`), never white.
- An overdue date is red; in task rows a date due today is dark amber and later dates are muted.
- A project's colour shows as a dot, a tint or a selected border; text on a tint is a darkened shade of that colour.
- The app has a light theme only; do not add dark-mode styles.

## Copy

- Every visible string goes through `t()`, with a key in both `src/i18n/zh.ts` and `src/i18n/en.ts`.
- Write a whole sentence for each case; never assemble one from translated fragments.
- English uses sentence case for titles and buttons: "Add task", "Go to schedule".
- Card subtitles are one short phrase saying what the card includes, with no full stop.
- An empty state says what is missing, and its hint or sentence says what to do next.
- Times are 24-hour (`14:30`) in tabular figures (class `tabular`); format dates with the helpers in `src/lib/utils.ts`.
