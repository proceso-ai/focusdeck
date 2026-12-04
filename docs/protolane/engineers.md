# For engineers: designers in the codebase

**Target: nothing changes for engineers.** The kit acts only on `design/` branches, which designer commands create; on any other branch your Claude sessions get no designer rules and no edit refusals, and your dev server and previews run without fakes or the badge. None of it reaches your default branch until you merge a designer's handover pull request, which carries the kit with the design; from then on the production checks run on every pull request (below).

## What the kit adds or changes

A designer's own Claude set the kit up on her `design/` branch (protolane 0.6.0); no engineer step came before it. The rows match `git diff --stat` of that setup and of the component library it adopts, which this branch proposes. The checks workflow `.github/workflows/protolane.yml` arrives with her first handover, copied from `scripts/protolane/protolane.yml`, and each handover pull request lists the kit files it carries.

| File | This setup | What changes for an engineer |
| --- | --- | --- |
| `.claude/launch.json` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `.claude/settings.json` | removed | The kit's earlier plugin offer, edit hook and permission rules are removed, so Claude no longer offers the protolane plugin here. |
| `.gitignore` | changed | Changed for the proposed library or its Storybook; review the diff in this pull request. |
| `.storybook/main.ts` | added | Nothing in the app: only Storybook reads it. |
| `.storybook/preview-head.html` | added | Nothing in the app: only Storybook reads it. |
| `.storybook/preview.css` | added | Nothing in the app: only Storybook reads it. |
| `.storybook/preview.tsx` | added | Nothing in the app: only Storybook reads it. |
| `design-system/baseline.json` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `design-system/deprecated.json` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `design-system/RULES.md` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `docs/protolane/cheat-sheet.md` | added | Nothing: guides and the designer rules. |
| `docs/protolane/designer-lane.md` | added | Nothing: guides and the designer rules. |
| `docs/protolane/engineers.md` | added | Nothing: guides and the designer rules. |
| `docs/protolane/first-hour.md` | removed | Nothing: guides and the designer rules. |
| `package.json` | changed | Storybook's dev dependencies and scripts, for the proposed library; review the diff in this pull request. |
| `pnpm-lock.yaml` | changed | Storybook's dev dependencies and scripts, for the proposed library; review the diff in this pull request. |
| `pnpm-workspace.yaml` | added | Changed for the proposed library or its Storybook; review the diff in this pull request. |
| `protolane.config.json` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `prototype/Badge.tsx` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/env.d.ts` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/fake.ts` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/fakes/README.md` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/ledger-exceptions.json` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/ledger.json` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/main.tsx` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/mode.ts` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `prototype/vite.ts` | added | Nothing: loaded only on `design/` branches (dev server and previews), never in a production build. |
| `scripts/protolane/capture.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/check-prod-bundle.sh` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/checks.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/config.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/design-rules.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/edit-guard.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/feature.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/kit.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/lane.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/ledger.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/protolane.yml` | added | Nothing until a designer's handover copies it to `.github/workflows/protolane.yml`: then every pull request runs quarantine and production-bundle, which can block, and design-system and ledger, which only warn off `design/` branches. |
| `scripts/protolane/raw-values.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/session.mjs` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `scripts/protolane/setup.sh` | added | Nothing: read or run only by designer commands and the kit's checks. |
| `src/components/ui/Badge.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Badge.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/Badge.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Button.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Button.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/Button.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Card.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Card.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/Card.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Chip.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Chip.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/Chip.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Dialog.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/Dialog.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/Dialog.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/EmptyState.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/EmptyState.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/EmptyState.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/IconButton.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/IconButton.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/IconButton.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/index.ts` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/ProgressBar.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/ProgressBar.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/ProgressBar.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/SegmentedControl.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/SegmentedControl.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/SegmentedControl.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/SelectField.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/SelectField.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/StatCard.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/StatCard.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/StatCard.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/TextField.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/TextField.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/TextField.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/ToggleChip.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/ToggleChip.stories.tsx` | added | Nothing in the app: only Storybook reads it. |
| `src/components/ui/ToggleChip.tsx` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/components/ui/tokens.css` | added | Nothing until a screen imports it: the component library and tokens built from the app, which no screen uses yet. |
| `src/lib/variant.ts` | added | Nothing unless a screen imports it (designers' variants). |
| `vite.config.ts` | changed | Changed for the proposed library or its Storybook; review the diff in this pull request. |

**Build config**: `vite.config.ts`: import `prototype` from `./prototype/vite.ts` and add `...prototype({ command, env })` to `plugins`, made by the adopt skill after these rows; it is the only change to the app's build config and does nothing off `design/` branches.

## What designers can touch

Designers prototype on `design/<name>` branches through Claude and the protolane plugin, using `src/components/ui` and the tokens in `src/components/ui/tokens.css`. Anything without a backend is faked under `prototype/fakes/<feature>/` and listed in `prototype/ledger.json`. You get a draft pull request with a handover page, and you replace the fakes with the real thing.

| Designers can | Designers cannot (engineering's) |
| --- | --- |
| Screens under `src/features`, built from `src/components/ui` and tokens | Authentication, permissions, payments, tenancy, business rules |
| Proposed schemas in `src/types.ts` and calls in `src/lib` | `protected` in `protolane.config.json`, and any path in `.github/CODEOWNERS`, including the checks and `prototype/ledger-exceptions.json` |
| Fakes under `prototype/fakes/<feature>/`, regenerated with `node scripts/protolane/ledger.mjs` | Raw colours, arbitrary sizes, deprecated components (`design-system/deprecated.json`) |
| `design-system/RULES.md` (rules saved from their corrections) | |

`design-system/RULES.md` holds only designer rules, because Claude sessions and design tools read it whole. How a rule gets saved is rule 6 of `docs/protolane/designer-lane.md`. Design-system proposals from promote stay on the designer's branch and travel in that feature's handover pull request, listed for the owner, @jmdelpinob (`owner` in `protolane.config.json`).

The designer rules are `docs/protolane/designer-lane.md`; the plugin loads them only into sessions on a `design/` branch. Designer permissions (the kit's commands and `pnpm lint`) live in each designer's untracked `.claude/settings.local.json`, written by setup and start; nothing tracked grants them.

## Checks

| Check | Where | When | Refuses |
| --- | --- | --- | --- |
| Edit hook | protolane plugin → `scripts/protolane/edit-guard.mjs` | Claude sessions on a `design/` branch | an edit to a protected path outside `LANE=engineer`; a raw colour, an arbitrary size or a deprecated import |
| design-system | CI, `node scripts/protolane/checks.mjs design-system` | blocks on `design/` branches; elsewhere warns, changed files only | an off-token value in the design scope (`protolane.config.json` → `designScope`), beyond those recorded at adoption in `design-system/baseline.json` |
| quarantine | CI, `node scripts/protolane/checks.mjs quarantine` | blocks on every pull request | product code importing from `prototype/` |
| ledger | CI, `node scripts/protolane/checks.mjs ledger` | blocks on `design/` branches; elsewhere warns, only when the change touches `prototype/` | a stale ledger, or any fake whose feature has no entry in `prototype/ledger-exceptions.json` (`feature`, `why`, `approved_by`) |
| production-bundle | CI, `sh scripts/protolane/check-prod-bundle.sh` | blocks on every pull request and every push to `main` | fake code in a production build; a second step proves it fails on a prototype build |

**The production-bundle trigger covers a release build** because release builds are cut from `main`, and every push to it runs the check. If you release from another branch or a tag, add it under `on.push` in `.github/workflows/protolane.yml`.

## Who can open a shared preview

`share` sends the branch preview your host already builds; setup and share change no hosting setting. Its `login` line says who can open the link: `none` (anyone with it), `needed` (only people signed in to the team's host account) or `unknown` (the link did not answer in 5 seconds).

To let people outside the team open previews on Vercel (Settings → Deployment Protection), pick the narrowest that works:

| Opens | How | Production |
| --- | --- | --- |
| One deployment | Its page → Share → "Anyone with the link" (Hobby: one link per account) | unchanged |
| One branch | Deployment Protection Exceptions → Add Domain → the branch URL on its deployment page (`<project>-git-<branch>-<team>.vercel.app`) | unchanged |
| Every preview | Vercel Authentication → off | its generated URLs (`<project>-<hash>-<team>.vercel.app`) open too; Vercel has no previews-only setting below Enterprise |

Before opening every preview, check what one exposes: a `design/` preview fakes only what its feature adds, and every other request, like every request from any other branch's preview, reaches the backend previews use. Confirm that backend allows no public sign-up and that the preview's client bundle holds no secret (a publishable key is public by design).

Netlify, Render and Cloudflare Pages are untested: share reads their link from a commit status or GitHub deployment, and their access settings are not covered here.

## How to read a handover page

`docs/features/<feature>/handover.md`, also the draft pull request's description: Summary and Screens (what was built, each screen's path and screenshot), Decisions, Engineering tasks (one per fake, your to-do list), Proposed contracts (the schema each fake answers with; build the real endpoint to it), Open questions, Not designed. The brief beside it holds the user problem and draft user stories.

## How to harden

1. Check out the designer's `design/<name>` branch and run the app exactly as the designer did (prototype mode on, badge in the corner).
2. Start Claude in the engineer lane: `LANE=engineer claude`. On a `design/` branch the edit hook then allows protected paths; designer sessions never set it.
3. Say "harden" (`/protolane:harden`). For each fake: keep its contract, build the real endpoint, then `node scripts/protolane/feature.mjs harden --retire <fake file>` deletes it, regenerates the ledger and prints the command that shows it as a fixture.
4. The feature's screens should not change. If one must, the fake did not match its contract: say so in the pull request.
5. When none remain, the ledger check turns green. To merge a long-running feature with fakes, add an entry to `prototype/ledger-exceptions.json`.
