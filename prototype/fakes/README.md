# Fakes

One folder per feature (`prototype/fakes/<feature>/`), one file per faked endpoint. Loaded only in prototype mode; product code never imports from `prototype/`.

## Kinds

| Kind       | Use when                                         | Helper (`prototype/fake.ts`)   |
| ---------- | ------------------------------------------------ | ----------------------------------- |
| `stand-in` | the endpoint does not exist                      | `standIn(method, path, schema, fn)` |
| `overlay`  | a real endpoint lacks a field or needs a new one | `overlay(method, path, schema, fn)` |

Both take a schema from the app's contract (`src/types.ts`), so a fake cannot drift from it. For something new, add the proposed schema to `src/types.ts` and the call to `src/lib` exactly as the real thing will be; the fake answers it until engineering builds it. Keep state in module-level variables so creating, editing and deleting work within a session. To build fake records around real ones, read them with `real(schema, path, request)`; a `Response` thrown inside a fake is sent as the answer.

## Header

Every fake starts with this block; `node scripts/protolane/ledger.mjs` reads it to regenerate `prototype/ledger.json`. Never edit the ledger by hand.

```ts
/**
 * @fake stand-in
 * @feature spare-parts
 * @for GET, PATCH /api/spare-parts
 * @why Spare parts have no table or API yet.
 * @contract SparePart[] { id: uuid; name: string; site: Site; quantity: integer; asset: { id, name } | null }
 * @screens /spare-parts
 */
```

The file exports `handlers`, an array of what `standIn` or `overlay` return.
