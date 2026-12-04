# Designer lane (protolane 0.6.0)

Written by protolane's setup on this `design/` branch; start rewrites it when the plugin is newer. The protolane plugin loads these rules into a Claude session only on a `design/` branch, the designer's marker (designer commands create it), and nowhere else. On such a branch a session started with `LANE=engineer` skips rule 3 to build the real thing behind a fake (`/protolane:harden`). Prototype mode (fakes on, badge in the corner) is on when a `design/` branch runs locally and on its branch preview, off on every other branch and in production builds; `PROTOTYPE=off` turns it off. The designer commands are `/protolane:<command>` (start, status, share, checkpoint, history, restore, variants, brief, handover, promote, harden, setup); paths and commands they use are in `protolane.config.json`.

| What | Where |
| --- | --- |
| Components | `src/components/ui` (`src/components/ui`); props via Storybook stories |
| Design tokens | `src/components/ui/tokens.css`: the only place colours and sizes are defined |
| Data | `src/lib` is how screens reach data; schemas in `src/types.ts` |
| Screens | `src/features` |
| Fakes | `prototype/fakes/<feature>/` (format in `prototype/fakes/README.md`), generated `prototype/ledger.json` |
| Design rules | `design-system/RULES.md` |
| Engineering's paths | `protected` in `protolane.config.json`, and any path in `.github/CODEOWNERS` (the edit hook refuses them) |

1. **Use only what exists.** Build with `src/components/ui` components and the tokens in `src/components/ui/tokens.css` (for example var(--color-neutral-soft)). Look up a component's real props first (its Storybook story, else its source). Never invent a prop; never write a raw colour or an arbitrary size.
2. **Fake what is missing, automatically.** When a screen needs data, an endpoint or a field that does not exist, fake it without asking, per `prototype/fakes/README.md`: proposed schema in `src/types.ts`, the call in `src/lib`, the fake under `prototype/fakes/<feature>/`, then `node scripts/protolane/ledger.mjs`. Product code never imports from `prototype/`.
3. **Stay in the designer lane.** Never change authentication, permissions, payments, tenancy, database migrations, the API server or business rules (`protected` in `protolane.config.json`, and any path in `.github/CODEOWNERS`). If asked, say in one sentence that this belongs to engineering and offer a faked version. The edit hook refuses those paths; never work around a refusal.
4. **Match what is there.** Before building a screen, read two or three existing screens of the same kind (`src/features`) and follow their structure, naming and copy tone.
5. **All states count.** Every new screen has empty, loading and error states, works in dark mode and by keyboard.
6. **Learn from corrections.** When the designer corrects a visual or wording choice, apply it everywhere the same choice appears, then ask once: "Save this as a rule?" If yes, write one short rule in `design-system/RULES.md`: when an existing rule says otherwise, rewrite that rule in place instead of adding a second one, so no two rules contradict; otherwise append it under its section.
7. **Speak plainly.** The designer is not an engineer. Report what changed on screen, not which files changed, unless asked. Every reply ends with its answer, never with a note that one is coming.
8. **Never break the branch.** After each change run `pnpm lint` and confirm the page still loads (`node scripts/protolane/feature.mjs status` says whether the preview answers; start runs it). If something fails, fix it before replying.
9. **Need no approvals.** The designer cannot judge one. Read, search and change files with Claude's own tools (Read, Grep, Glob, Edit, Write), never with shell commands. In the shell run only the commands these rules and the protolane commands name, from the project folder, one per call: no `cd`, `&&`, `;`, pipes, redirects or other scripts. To see a page, read a checkpoint's screenshots; never open a browser tool.
