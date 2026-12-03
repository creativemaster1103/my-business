# Notion map

Exact destinations and property mappings. These IDs were read live from the workspace — if a
call rejects one, re-`fetch` the database rather than guessing a replacement.

## Databases

| What | ID |
|---|---|
| Video Brief (data source) | `collection://34b8fb5b-44b0-8029-8b87-000b98d7a19f` |
| Video Brief page template | `3528fb5b-44b0-80d6-85c5-cfd2c41793df` |

Under **Hoolest Creative Lab**.

## Write target

**Video Brief only.** This skill does not create Ad Creative Pipeline rows — the team promotes
briefs into the pipeline themselves. The Pipeline data source
(`collection://9ed8fb5b-44b0-8214-ba3f-87e0b7d225f7`) is listed here only so it is recognisable,
not as a destination.

## Creative ID

Sequential house number, `HPT` + three digits, zero-padded. Not derived from the source ad.

```sql
SELECT "Creative ID" FROM "collection://34b8fb5b-44b0-8029-8b87-000b98d7a19f"
WHERE "Creative ID" LIKE 'HPT%' ORDER BY "Creative ID" DESC LIMIT 5
```

Take the highest well-formed `HPT<nnn>` and add one. Ignore malformed entries — the database
contains a bare `HPT` and an `HPT0` that are not part of the sequence. Numbering is not strictly
dense (gaps and out-of-order creation dates exist); always go off the maximum, never off a count
of rows.

## Video Brief — property mapping

| Property | Value |
|---|---|
| `Concept Name` | title — a short descriptive name for the creative, house style, e.g. `Not Another Sleep Supplement`, `3 Signs Nervous System Never Shut Off`. **No em-dashes, no avatar suffix** — this string goes into filenames. |
| `Creative ID` | **`HPT<nnn>`** — next in sequence. Always set it. |
| `Category` | `Adaptation` (always — this is a competitor-derived brief) |
| `Product` | `VeRelief Prime` |
| `Format` | `VID` |
| `Status` | `Conceptualizing`, or `Brief In progress` if the script is complete |
| `Strategist` | `Mark` |
| `Avatar` | from analysis — `High Performer` / `Self Rescuer` / `Wired Lifer` / `Sleep Struggler` / `HRV Hunter` / `Off-Ramper` / `Multi` |
| `TEEP Stage` | `a - Trigger` / `b - Exploration` / `c - Evaluation` / `d - Purchase` (lowercase letters in this DB). Optional — it no longer reaches the file name. |
| `Landing Page` | the page the rewrite points at. **Required** — the video file name carries it. |
| `Event` | `Evergreen` unless the source ad is clearly seasonal |
| `Offer` | `NA` unless the rewrite carries a specific offer |
| `Content Type` | **defaults to `AI VO`** — production method, not framework. Only change it if the user says so. Must match the spreadsheet's value exactly, since it goes into filenames. |
| `Editor` | `JM` — the default editor. Only differs if the user says so. |
| Leave unset | `Assign`, `Performance`, `Winning version`, `Delivery link` |

## Video Brief page body

Mirror the existing template exactly. **The two naming tables at the very top are required** —
they carry the team's file-naming convention and the editor works from them. Never omit them.

### Naming convention

**Source of truth:** Mark's [Naming Convention Generator](https://docs.google.com/spreadsheets/d/1LqXRQXs4WyGptVOmvsk1JIH1UnfyBExIC2Ls-rtBhL8/edit),
"Video Naming Convention" tab. File id `1LqXRQXs4WyGptVOmvsk1JIH1UnfyBExIC2Ls-rtBhL8`.

**Generate the strings in that sheet each run.** The sheet's output is the truth. Its layout,
both output formats, and the traps are documented in one place —
`.claude/skills/naming-fixer/references/generator-sheet.md`. Read that; do not keep a second
copy of the format here, because the copy that goes stale is the one that gets followed.

The shape, for orientation only:

```
File/Ad name  <ID>_<Format>_<Concept>_<Var><Awareness>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>_<LandingPage>_<MMDDYY>
Batch name    <ID>_<Concept>_<Product>_<ContentType>_<Avatar>_<Offer>_<Category>_<Strategist>_<Editor>
Folder name   <ID>_<Concept>_<Product>
```

Two things that catch people out:

- **The Batch name carries no `VID` and no date.** A batch name that looks like a file name
  with the variant token removed is wrong.
- **Statics put the date before the Landing Page; video puts it last.** The tabs are not
  interchangeable.

The variant token is variation + awareness only — `1A`, `2C`. Older briefs show `1Ab-Z3`, with
TEEP Stage and Valence Zone jammed in; the sheet dropped both from the video output and the
database no longer has those two properties at all.

If a brief's names come out wrong, run `/naming-fixer <Creative ID>` rather than patching the
strings by hand.

### Body structure


No source attribution block, no swipe analysis, no compliance table. The brief is for the
editor — everything in it should be something they can act on.

Page icon: **⚡** (template default, every brief).

```
<table>  ← Batch name / Folder name
File naming
<table>  ← one row per hook variant

### AD INSPO
<embed src="https://app.trendtrack.io/share/ads/<slug>"></embed>

### GENERAL INSTRUCTION
- Always apply the 1-3 sec rule (change visual every 1-3 sec)
- Avoid awkward moments, remove dead air on the audio

### GLOSSARY
TC = Time Clips · Super = Black text on white box · Caption = White text on black box

---
## Creative Brief Instruction

**HOOK**
| Visual | Copy/ Text Overlay | Note |

**BODY**
| Visual | Copy/ Text Overlay | Note |

**CTA**
| Visual | Copy/ Text Overlay | Note |
```

One table row per beat. The `Visual` column is what the editor shoots or cuts — write it as a
direction, not a description. The `Note` column carries pacing and delivery.

**AD INSPO is the share-link embed alone.** `create_ad_share_link(ad_id)` returns a `shareUrl`
like `https://app.trendtrack.io/share/ads/pulsetto-acWuuw`; put it in an `<embed>`. That is the
house convention — see HPT079. Do not add a video block, and never hotlink
`medias.trendtrack.io` directly.

Header rows are colour-coded: HOOK `green_bg`, BODY `orange_bg`, CTA `blue_bg`. Use `<br>` for
line breaks inside a cell, and `SUPER:` to prefix on-screen text.

The swipe analysis (source structure, angle, why it ran, what changed) still gets **done** — it
is what makes the rewrite good — but it goes in the chat report, not the page.
