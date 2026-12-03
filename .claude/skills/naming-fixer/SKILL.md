---
name: naming-fixer
description: Fix the file-naming tables on a Video Brief in Notion from a Creative ID. Rebuilds the Batch/Folder names and the per-variant file names using Mark's Naming Convention Generator sheet. Use when the user gives a Creative ID (HPT###) and asks to fix, check, regenerate or rebuild its naming, file names, batch name or folder name.
---

# Naming Fixer

**In:** a Creative ID (`HPT148`). **Out:** the two naming tables at the top of that Video Brief,
rebuilt from Mark's generator sheet and pasted back verbatim.

The naming tables are how the editor names deliverables. A name that looks right and is wrong
costs a re-export and a re-upload, so the strings always come from the sheet — never from
reconstructing the format by hand. The video and static tabs do not even order their last two
segments the same way.

## Scope — what this skill is allowed to touch

**Only the two naming tables in the page body.** The Batch/Folder table, and the file-naming
table under it.

It does **not** change Notion properties, not even a blank one and not even when a property
plainly disagrees with the name. Properties are Mark's to set; a fixer that quietly edits them
turns one wrong string into a wrong database row. When a property blocks the fix, say so and
stop (step 3).

It also does not touch the Hook/Body/CTA tables, AD INSPO, the icon, or any other brief.

### Forward-only

**The convention applies from now on and to the batches ahead. Briefs already named are left
alone.** Do not go back over the library looking for names to repair, do not offer to, and do
not flag an old brief's names as wrong in passing — whatever they carry, the cuts are already
exported and the folders already made under them. Renaming them costs the editor a hunt and
buys nothing.

Older names will not match the current format — a Batch name carrying `VID` and a date, a file
name missing the Landing Page, a `1Ab-Z3` variant token from before TEEP Stage and Valence Zone
were dropped. That is history, not a backlog.

Only fix an older brief when Mark names its Creative ID and asks for it.

## Run it

```
/naming-fixer HPT148
```

Several at once is fine: `/naming-fixer HPT146 HPT147 HPT148` — run the whole procedure per ID,
one sheet pass each, and report them together.

### 1. Find the brief

```sql
SELECT url, createdTime, "Creative ID", "Concept Name", "Format", "Product", "Content Type",
       "Avatar", "Offer", "Category", "Strategist", "Editor", "Landing Page", "TEEP Stage"
FROM "collection://34b8fb5b-44b0-8029-8b87-000b98d7a19f"
WHERE "Creative ID" = 'HPT148'
```

No match → say so and stop; do not fuzzy-match to a neighbouring number. More than one row
shares the ID → list them with their Concept Names and ask which one, rather than picking.

### 2. Read the page

`notion-fetch` the row's URL. Keep three things from it:

- the **current** Batch/Folder strings and file-name rows (this is the "before" for the report,
  and the source of the letter and date in step 5)
- the **HOOK table**, which decides how many file-name rows there should be
- the properties, as the generator's inputs

### 3. Collect the generator inputs

| Sheet column | From |
|---|---|
| `A` Creative ID | `Creative ID` |
| `B` Format | `Format` — `VID` |
| `C` Date | step 5 |
| `D` Concept name | `Concept Name`, **verbatim**, the whole title |
| `E` Hook Variation | `1`…`N` |
| `F` Self Variation/Awareness | `Awareness` — the letter, `A`–`E` (step 5 if unset) |
| `G` TEEP Stage | leave blank — the property was removed from the database on 2026-12-03 |
| `H` Valence Zone | leave blank — no such property |
| `I` Product | `Product` |
| `J` Content Type | `Content Type` |
| `K` Avatar | `Avatar` |
| `L` Offer | `Offer` |
| `M` Category | `Category` |
| `N` Strategist | `Strategist` |
| `O` Editor | `Editor` |
| `P` Landing Page | `Landing Page` |

`G` and `H` no longer reach the video file name — the sheet's formula dropped them, and the
`TEEP Stage` and `Valence Zone` properties have since been removed from the database. Leave
both columns blank. The database still moves; if a property named in this table is missing from
the schema the query returns, trust the schema and say so in the report.

**Use the title verbatim in `D`.** Shortening `Stay Away Warning - Iteration (Kenzie Williams)`
to `Stay Away Warning` is how a page ends up with a file name and a folder name that disagree.

**Blank `Offer` → `NA` in the name.** House convention, and `NA` is a real option on the
property. Do not stop for it and do not write it into Notion — use it in the name, and note in
the report that the name says `NA` while the property is still empty.

**Stop rule.** If any of `Concept Name`, `Product`, `Content Type`, `Avatar`, `Category`,
`Strategist`, `Editor`, `Landing Page` is empty, do not generate anything. An empty input
produces a name with a hole in it (`..._High Performer__Iteration_...`) that looks like a name
and sorts wrongly. Report exactly which properties are blank, say the fix is blocked until Mark
fills them in Notion, and stop. Do not fill them yourself and do not substitute a default.
`Offer` is the one exception, above.

### 4. Count the variants

**N = the number of data rows in the HOOK table**, header excluded. One cut per hook, one file
name per cut.

**Three is the house standard.** When the HOOK table has filled rows, N is that count. When it
does not, N = 3.

Never read a count out of blank rows. The template leaves four empty rows in the HOOK table and
five under *File naming*; those are defaults, not a request for four or five cuts.

**An unwritten brief still gets its names.** Empty naming tables, an empty HOOK table and `- 1`
under Creative Brief Instruction mean the brief has not been written yet — generate the three
names anyway. The editor needs the Batch name, the Folder name and the file names regardless of
whether the hooks have landed, and filling them is the whole job. Never leave any of the three
blank.
- The sheet computes **at most 5** names per pass. N > 5 → generate the first five, run the
  sheet again for the rest, and say in the report that it took two passes.

If the current page has a different number of file-name rows than N, that mismatch *is* the bug
being fixed — note it in the report.

### 5. The awareness letter and the date

**Letter** — the `A` in `1A`. The `Awareness` property (`A`–`E`, added 2026-12-03) is the
source of truth. Use it whenever it is set.

It wins over the letter already in the page's file names. If the two disagree, the names are
what is being fixed — regenerate with the property's letter and **call the change out in the
report**, because any cut already exported under the old letter needs renaming. Note that the
letter only appears in the file names; the Batch and Folder names do not carry it, so a Drive
folder made from this brief keeps its name.

`Awareness` unset → fall back the old way: take the letter from the existing file-name rows
(the character after the variation digit). They agree → use it. None, or they disagree →
default to `A`. Either way say in the report that the property was empty, so Mark can set it.

**Date** — `MMDDYY`, read from the end of the existing names. None there → use the brief's
created date (the date part of `createdTime`) and say so.

**Never change a date that is already on the page.** The editor may already have a folder on
Drive under that name; a stale date costs nothing, a renamed folder costs a hunt.

### 6. Build the strings

> **Notion is the only thing this skill writes to. Never write to the generator sheet** — no
> clearing its rows, no filling its inputs, nothing. Those rows are Mark's working scratchpad
> and clearing them destroys whatever he had in there. (This rule exists because the fixer did
> exactly that on its first run and wiped a set of HPT110 inputs.) Reading the sheet is fine.

Build the names from the format in `references/generator-sheet.md`, which was read live from
the sheet's own output:

```
File/Ad name  <ID>_<Format>_<Concept>_<Var><Awareness>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>_<LandingPage>_<MMDDYY>
Batch name    <ID>_<Concept>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>
Folder name   <ID>_<Concept>_<Product>
```

Statics put the date before the Landing Page instead of after — see the reference.

Before writing, check the built string against the worked examples in the reference segment by
segment. The Batch name takes no `VID` and no date; the Folder name is three fields only.

**What this costs.** The sheet used to be the proof that a name was right. Building by hand
means a change to its formula will not announce itself — it will quietly produce wrong names.
So when a name looks off, or a new property shows up on the database, **read** the sheet's
output rows (`A19:A30` on worksheet `0`) and bring the reference back into step before
trusting this step again.

### 7. Write the tables back

One `notion-update-page` with `update_content`, replacing the two tables and nothing else:

- the two-row table — `Batch name` → row 29, `Folder name` → row 30
- the table under **File naming** — one row per variant, in variation order, N rows exactly

Match the surrounding table markup as fetched. If the file-naming table has the wrong number of
rows, replace the whole table rather than patching cells.

### 8. Report

Short. For each ID:

- a before → after line for every string that changed, and a note of what was already correct
- the letter and date used, flagged as *reused* or *assumed*
- any blanks that blocked the run (step 3), or a variant-count mismatch (step 4)

Nothing else.

## Guardrails

- **Notion is the only write target.** Never write to the generator sheet, and never to any
  other brief.
- **Properties are read-only too.** Blank or wrong, report it; never write it. Blank `Offer`
  becomes `NA` in the name only.
- **Three names, always filled.** Batch name, Folder name, file names. Leaving any of the three
  blank is the failure this skill exists to prevent.
- **Never truncate the concept name**, and never "correct" a value's casing — the Notion
  property's spelling goes in as it stands.
- **One file-name row per hook**, or three when there are no hooks yet. A row with no hook, or
  a hook with no row, means the editor delivers the wrong number of cuts.
- **Never move a date that is already on the page.**
- Video and static name formats are **not** interchangeable — they differ in the last two
  segments.
