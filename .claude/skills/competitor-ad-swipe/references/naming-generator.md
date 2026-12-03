# Naming generator — Zapier → Google Sheets

The file names in every brief are produced by **Mark's Naming Convention Generator**, not by
reconstructing the format by hand. Reconstruction is how you ship a filename that looks right
and is wrong.

> **The sheet's layout, both output formats and the traps live in one place:**
> `.claude/skills/naming-fixer/references/generator-sheet.md`.
> Read it before writing to the sheet. Do not keep a second copy of the format here — the two
> drifted apart once already, and the stale copy was the one being followed.

Short version: spreadsheet `1LqXRQXs4WyGptVOmvsk1JIH1UnfyBExIC2Ls-rtBhL8`, worksheet `0` for
video. Clear the input rows, write one row per hook variant, read rows 20–24 (file names), 29
(batch) and 30 (folder) back, paste verbatim.

## Defaults this pipeline sets

Content Type `AI VO`, Editor `JM`, Strategist `Mark`.

**Set them in both places.** They go into the Notion properties *and* the spreadsheet row.
Changing one without the other leaves the filename disagreeing with the database.

`Landing Page` is a required input — the video file name carries it. Pick the one the rewrite
actually points at; there is no sensible default.

## If a brief's names come out wrong

Do not patch them by hand. Run `/naming-fixer <Creative ID>`, which rebuilds both naming tables
from the sheet and reports what changed.
