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
| `F` Self Variation/Awareness | step 5 |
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

**Stop rule.** If any of `Concept Name`, `Product`, `Content Type`, `Avatar`, `Offer`,
`Category`, `Strategist`, `Editor`, `Landing Page` is empty, do not generate anything. An empty
input produces a name with a hole in it (`..._Mark__NA_...`) that looks like a name and sorts
wrongly. Report exactly which properties are blank, say the fix is blocked until Mark fills
them in Notion, and stop. Do not fill them yourself and do not substitute a default.

### 4. Count the variants

**N = the number of data rows in the HOOK table**, header excluded. One cut per hook, one file
name per cut.

- No HOOK table, or its rows are all empty → fall back to the number of **filled** file-name
  rows already on the page. If that is zero too, stop and ask how many variants the brief is
  for.

  **A brief straight from the template is not a naming bug.** Empty naming tables, an empty
  HOOK table and `- 1` under Creative Brief Instruction mean the brief has not been written
  yet. The five blank rows under *File naming* are the template's default, not a request for
  five cuts — do not read a variant count out of them. Say the brief is empty and stop; there
  is nothing to fix until the hooks exist.
- The sheet computes **at most 5** names per pass. N > 5 → generate the first five, run the
  sheet again for the rest, and say in the report that it took two passes.

If the current page has a different number of file-name rows than N, that mismatch *is* the bug
being fixed — note it in the report.

### 5. The two fields Notion does not store

The awareness letter (the `A` in `1A`) and the date are not Notion properties. Reuse what the
page already carries; default only when it carries nothing.

**Letter** — read it from the existing file-name rows, the character after the variation digit.
All rows agree → use it. The page has none, or they disagree → default to `A` and say so in the
report.

**Date** — `MMDDYY`, read from the end of the existing names. None there → use the brief's
created date (the date part of `createdTime`) and say so.

**Never change a date that is already on the page.** The editor may already have a folder on
Drive under that name; a stale date costs nothing, a renamed folder costs a hunt.

### 6. Generate the strings

Video → worksheet `0`. Statics → worksheet `865461764`, which has a different layout *and a
different segment order*; read `references/generator-sheet.md` before running one.

1. **Clear the input rows first, every time.**

   ```
   google_sheets_clear_spreadsheet_row_s   spreadsheet 1LqXRQXs4WyGptVOmvsk1JIH1UnfyBExIC2Ls-rtBhL8
                                           worksheet "0"   row "2-18"
   ```

   Clearing is not optional and an empty string is not a substitute: passing `""` through
   `update_row_lines` is ignored, and the sheet's fill-down then repopulates the row and
   generates variants nobody asked for. Only `clear_spreadsheet_row_s` actually clears.

2. **Write rows `2` … `N+1`** with `google_sheets_update_spreadsheet_row_s`, one row per
   variant, `COL$E` = `1`…`N`, every other column the same across rows.

   **Write the date with a leading apostrophe — `'120126`.** Without it Sheets reads the value
   as the number `120126`, and a single-digit month loses its leading zero: `082926` silently
   becomes `82926` and ships in the file name.

3. **Read the output back after the write** — never assume it.

   ```
   google_sheets_get_data_range   worksheet "0"   a1_range "A19:A30"
   ```

   Row 20 onwards are the file/ad names, row 29 is the Batch name, row 30 is the Folder name.
   Take only the first N name rows; the rows past N show the formula running on empty input
   (`___-________` or a fragment) and are expected noise, not output.

   Check row 20 still carries its leading zero before going further.

4. **Paste verbatim.** If a string looks wrong, the input was wrong — fix the input, re-run,
   re-read. Never hand-edit a generated string, and never "correct" its casing back to match
   Notion: the sheet writes `Off-Ramper` where the Notion property says `Off-ramper`, and the
   sheet wins for file names.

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

- **Properties are read-only.** Blank or wrong, report it; never write it.
- **Verbatim from the sheet.** No hand-built strings, no casing corrections, no truncated
  concept names.
- **One file-name row per hook.** A row with no hook, or a hook with no row, means the editor
  delivers the wrong number of cuts.
- **Never move a date that is already on the page.**
- **Clear before writing, read after writing.** Both have burned this pipeline before.
- Video and static name formats are **not** interchangeable — they differ in the last two
  segments.
