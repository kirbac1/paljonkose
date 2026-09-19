# `alternatives.json` — what a sum could solve

The rest of this site answers *how big is this number*. This file
answers a different question: *this much public money exists in this
place — what documented problem could it be spent on, and what exactly
would the money buy?*

That is a more dangerous question, because the answer is composed
rather than measured. The schema below is built to make the
composition checkable: `validate-alternatives.mjs` enforces every rule
here, and `npm test` runs it.

## The file

```jsonc
{
  "schema": 1,
  "generated": "2026-09-19T10:00:00.000Z",
  "plans": [ /* packages */ ]
}
```

## A package

| field | what it is |
|---|---|
| `id` | kebab-case, unique. Used in the URL |
| `scope` | an id from `data.json`'s `scopes` — who pays. Not `tuleva` |
| `budget` | the sum being spent, in euros |
| `kind` | `kertaluonteinen` (the sum is spent once) or `vuosittainen` (every year) |
| `title` / `title_en` | what the package does, in one line |
| `problem` / `problem_en` | the documented problem, not a position |
| `urgency` / `urgency_en` | what gets worse this year if nothing is done, and how that is known |
| `evidence[]` | `{ publisher, figure, url, date }` — at least one. `figure` is mandatory: evidence without a number is an opinion |
| `lines[]` | what the money buys. Must total between 90% and 100% of `budget` |
| `recurring` | `{ amount, note, note_en }` — the running cost the package commits the payer to **next** year. `0` is a valid answer; omitting it is not |
| `decider` | `valtio` or `kunta`, and it must match the scope's level |
| `deciderBody` / `deciderBody_en` | the body that could actually decide it |
| `tradeoff` / `tradeoff_en` | what the money is doing instead today, or that it isn't raised at all |
| `confidence` | `laskettu`, `arvio` or `karkea` |
| `blindspots[]` / `blindspots_en[]` | at least one, same length in both languages |

## A line

```jsonc
{
  "label": "Kymmenen koulukuraattorin vuosipalkat",
  "label_en": "Ten school counsellors' annual salaries",
  "amount": 480000,
  "unit": "hoit", "count": 10,        // basis A: one of data.json's units
  "source": { "publisher": "…", "url": "…", "figure": "…", "date": "…" },  // basis B
  "note": "…", "note_en": "…"
}
```

Every line needs **one of the two bases**. Prefer `unit`: those prices
are editable by the reader on the front page, so a package priced from
them moves when the reader disagrees, instead of arguing with a number
they cannot touch. When a `unit` basis is given, `count × unit.cost`
must equal `amount` — the validator will not let the two drift apart.

## The rules the validator enforces, and why

- **Lines total 90–100% of the budget.** Under that, the headline sum
  stops describing the package beneath it. Any leftover is shown to
  the reader, not hidden, so it doesn't have to be exactly zero.
- **`count × unit.cost == amount`.** Otherwise the reader edits a unit
  price and the two numbers on screen disagree.
- **Both languages or neither**, every prose field. Half a card in
  Finnish is the one defect a reader of this feature can't work around.
- **`decider` matches the scope's level.** A city council cannot spend
  state money. The site prints a fungibility caveat on every other
  page; this is where it would be easiest for the site to break its own
  rule.
- **`recurring` is mandatory.** A million once builds a thing; a
  million a year staffs it. Mixing them is the most common way a
  proposal like this is wrong.
- **Evidence and blind spots are mandatory.** Without them a composed
  package reads like a finding.

## What does not go in this file

Problems whose *existence* is contested rather than measured. A queue,
a waiting time, a condition survey, a repair backlog in euros or a
missed statutory deadline qualifies. "Taxes are too high" does not,
whatever the source — that is a position, and this site does not hold
positions.

## Who writes it

Either a person, or the `allocator` agent
(`.claude/agents/allocator.md`), which researches and composes
packages and is bound by the same rules. Nothing it produces goes live
without being read; the validator checks the arithmetic and the
provenance, not the judgement.
