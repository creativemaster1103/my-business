# Mark's Naming Convention Generator — the sheet

**This file is the source of truth for the sheet's layout and output formats.** It was read live
on 2026-12-03. The sheet changes; if a read disagrees with this file, the sheet wins and this
file is what needs updating.

| | |
|---|---|
| Spreadsheet | `1LqXRQXs4WyGptVOmvsk1JIH1UnfyBExIC2Ls-rtBhL8` ("Naming Convention Generator") |
| Worksheet (video) | `0` — "Video Naming Convention" |
| Worksheet (static) | `865461764` — "Static Naming Convention" |
| Worksheet (hidden) | `1585785246` — "Archive". Leave it alone. |
| Sheet timezone | Asia/Manila. Recalc on change. |
| Writes | **Zapier → Google Sheets**, connection `mark@hoolest.com`. The Google Drive connector is read-only for content. |

## Input columns — both tabs, same order

```
A Creative ID   B Format      C Date (MMDDYY)  D Concept name   E Variation
F Self Variation / Awareness  G TEEP Stage     H Valence Zone   I Product
J Content Type  K Avatar      L Offer          M Category       N Strategist
O Editor        P Landing Page
```

`P Landing Page` is a real input and reaches the file name. It is not optional.

`E` is 1-indexed, one row per variant. `F`, `G` and `H` take the **letter only** —
`b - Exploration` → `b`.

## Video tab (`0`)

| Range | What |
|---|---|
| Row 1 | Headers |
| Rows 2–18 | Inputs, one row per variant |
| Row 19 | Label `File/ Ad name` |
| Rows 20–24 | Output — file/ad names, **max 5** |
| Row 29 col A | Output — Batch name |
| Row 30 col A | Output — Folder name |

```
File/Ad name  <ID>_<Format>_<Concept>_<Var><Awareness>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>_<LandingPage>_<MMDDYY>
Batch name    <ID>_<Concept>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>
Folder name   <ID>_<Concept>_<Product>
```

Live example, read from the sheet:

```
HPT110_VID_Hoolest Mini Launch - Hayden 3_1C_Hoolest Mini_UGC_Self Rescuer_Launch Offer_New_Mark_JM_Fight-or-Flight Listicle_100626
HPT110_Hoolest Mini Launch - Hayden 3_Hoolest Mini_UGC_Self Rescuer_Launch Offer_New_Mark_JM
HPT110_Hoolest Mini Launch - Hayden 3_Hoolest Mini
```

**The Batch name carries no `VID` and no date.** A batch name that looks like a file name with
the variant token removed is wrong — that is the most common bad string on an old brief.

## Static tab (`865461764`)

Split by designer. **Mark's block is the top one**; Dominic's starts at row 33 with its own
header and inputs. Use Mark's unless told otherwise.

| Range | What |
|---|---|
| Row 1 | `Designer: Mark` |
| Row 2 | Headers |
| Rows 3–17 | Inputs |
| Row 20 | Label `File/ Ad name` |
| Rows 21–25 | Output — file/ad names, max 5 |
| Row 28 col A | Output — Batch name |
| Row 29 col A | Output — Folder name |
| Row 33+ | `Designer: Dominic` — a second, independent block. Column K is `Persona`, not `Avatar`. |

```
File/Ad name  <ID>_IMG_<Concept>_<Var><Awareness>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>_<MMDDYY>_<LandingPage>
```

Live example:

```
HPT062_IMG_High Performers_1A_Hoolest Mini_Static_Self Rescuer_NA_New_Nick_Nick_102326_Hoolest Mini PDP
HPT062_High Performers_Hoolest Mini_Static_Self Rescuer_NA_New_Nick_Nick
HPT062_High Performers_Hoolest Mini
```

> **The last two segments are swapped between the tabs.** Video ends
> `..._<Editor>_<LandingPage>_<Date>`; static ends `..._<Editor>_<Date>_<LandingPage>`.
> Nothing about the inputs hints at this. It is the single best reason never to reconstruct a
> name by hand.

## What the formula no longer does

The video file name used to carry TEEP Stage and Valence Zone in the variant token — `1Ab-Z3`.
**It does not any more.** The current token is variation + awareness only: `1A`, `2C`. Columns
`G` and `H` are still accepted as inputs and still appear on the static tab's inputs, but the
video output ignores them. Anything in Notion or in an old brief showing `1Ab-Z3` predates the
change.

## Four traps, all learned the hard way

**The date loses its leading zero.** Writing `082926` lets Sheets coerce it to the number
`82926`, and the file name silently ends `_82926`. Write `'082926` — the leading apostrophe
forces text. Re-read row 20 and confirm the zero survived.

**Empty strings do not clear cells.** Passing `""` through `update_row_lines` is ignored, and
the sheet's fill-down repopulates the row, generating variants nobody asked for. Only
`clear_spreadsheet_row_s` clears. Clear the whole input range before writing, every run.

**Read after the write, never assume.** A read taken while someone has the sheet open in a
browser can catch a half-applied state — one run briefly returned `New` for a `Category` that
was `Adaptation` moments later. If a value looks stale, read again before acting on it.

**The sheet normalises some values.** It returns `Off-Ramper` where the Notion Avatar property
reads `Off-ramper`. The sheet's casing wins for file names; paste what it gives you rather than
"correcting" it back toward Notion.

## Trailing output rows

The formula runs on every output row whether or not its input exists, so rows past the last
real variant show a skeleton (`___-________`) or a fragment. Expected. Take only the first N.

## Read-only

**Never write to this sheet.** No clearing rows, no filling inputs. The input rows are Mark's
working scratchpad and clearing them destroys what he had there — the fixer did exactly that on
its first run and wiped a set of HPT110 inputs.

Names are built from the formats above and checked against the worked examples. Read the sheet
when the reference needs verifying; never to generate.
