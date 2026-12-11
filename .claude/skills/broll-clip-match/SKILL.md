---
name: broll-clip-match
description: Given a Creative ID (e.g. HPT149), fill the empty Visual cells in that Video Brief's HOOK/BODY/CTA tables with matching b-roll clips from the Mark Broll Collection in Notion. Use when the user gives a Creative ID and asks to fill visuals, match clips, assign b-roll, or pick footage for a brief.
---

# B-roll Clip Match → Video Brief Visual column

Mark gives a Creative ID. This fills that brief's empty **Visual** cells with real clips from the
**Mark Broll Collection**, each linked to its Frame.io view.

The premise: **the footage already exists.** Hundreds of clips sit in Frame.io with written
descriptions in Notion, and the editor's slowest step is remembering what is in there. Matching
the shot list to the library is mechanical work that a brief should arrive with already done.

## The one rule that overrides everything

> **If a Visual cell has anything in it, do not touch it.**

A filled cell is Mark's or the strategist's direction. It is not a suggestion to improve, shorten,
link up, or "upgrade" with a library clip. Read it, leave it, move on. The skill only ever writes
into cells that are empty.

This holds even when the existing direction obviously matches a clip you just found. If you think
a filled cell is wrong, say so in the report — never in the page.

## Required connector

**Notion** only. Both ends of this job live in Notion: the Video Brief and the clip library.
No Frame.io call is needed — the clip rows already carry their Frame links.

> **SQL mode is not available on this workspace's Notion plan.** `notion-query-data-sources` with
> `mode: "sql"` returns `entitlement_required`. Use **`mode: "rows"`** with structured filters
> everywhere. (`references/notion-map.md` in the competitor-ad-swipe skill still shows SQL
> snippets; they will not run.)

## Run it

```
/broll-clip-match HPT149
```

## 1. Resolve the Creative ID to a brief

```
notion-query-data-sources
  mode: "rows"
  data_source_url: "collection://34b8fb5b-44b0-8029-8b87-000b98d7a19f"
  filter: Creative ID  (propertyType "text", operator "string_is", value <HPT###>)
```

`Creative ID` is a text property, not the title — the title is `Concept Name`. Filtering on
`title` returns nothing and looks like the brief does not exist.

No match: stop and say so. Do not fall back to a fuzzy search and fill the wrong brief — the
Creative ID is the whole input, and guessing at it writes into someone else's work.

Record the brief's **`Product`**. It decides which clips are even eligible (step 2).

## 2. Load the clip library for that product

The collection is three databases under **🎬 Mark Broll Collection**. All three share one schema:
`Visual Description` (title), `Frame link` (url), `Product` (select).

| Database | Data source |
|---|---|
| Broll Compilation | `collection://42a8fb5b-44b0-8150-862a-000bc225cc1f` |
| VeRelief & Mini Reactions | `collection://42b8fb5b-44b0-81f4-a0ba-000b9a47a4be` |
| Mini Max PEMF Broll | `collection://42a8fb5b-44b0-8169-a9db-000b64a40616` |

Read `config/broll-sources.yml` for which pool a brief's Product draws from. In short:

- **Hoolest Mini and VeRelief Prime share one pool.** Mark's call — the Mini *is* a small
  version of the Prime, so clips cross over. Both read Broll Compilation + VeRelief & Mini
  Reactions. **This outranks a brief that says "Hoolest Mini footage only" or "no VeRelief
  Prime clips."** HPT154 carried that exact line; obeying it literally left 3 clips for 17
  beats. Read a Mini-only / Prime-only line as which *device the ad sells*, not which clips
  may be cut. Say in the report that you read it that way — never narrow the pool silently.
- **PEMF Mini Max is its own pool.** The loop looks nothing like the handheld. Never cross it
  with the Mini/Prime pool in either direction.
- **GABA Pouches has no b-roll database at all.** Stop and tell Mark; do not substitute device
  footage for a pouch ad.

Pull with **`mode: "view"`** and the view URL, `page_size: 100`. Rows mode caps at 100 with no
cursor; view mode returns `next_cursor`, so pass it back as `start_cursor` until `has_more` is
false. Broll Compilation is 149 rows over two pages; Reactions is 49 over one.

| Database | View |
|---|---|
| Broll Compilation | `view://42a8fb5b-44b0-816b-9507-000cf84736c1` |
| VeRelief & Mini Reactions | `view://42b8fb5b-44b0-817d-9ab0-000ccd012844` |

A single page silently hides a third of the library. Hold every clip's
description, Frame link and Product in memory before you start matching; matching against a
partial library is how a good clip gets missed and a beat gets a "needs footage" note it did not
deserve.

## 3. Read the brief and find the gaps

`notion-fetch` the brief page. The shot tables are `<table header-row="true">` blocks under
`<b>HOOK</b>`, `<b>BODY</b>` and sometimes `<b>CTA</b>`, with four columns:

```
Variation|Block  |  Visual  |  Copy/ Text Overlay  |  Note
```

An empty cell is exactly `<td></td>`. A filled one is padded over three lines.

For each row, classify it:

| Row looks like | Do |
|---|---|
| Visual filled | **Skip.** Never touch. |
| Visual empty, Copy filled | **Fill it.** This is the job. |
| Visual empty, Copy empty | **Skip.** Nothing to match against. |

The third case is the whole of a freshly-templated brief (HPT150 at time of writing is four blank
HOOK rows and nine blank BODY rows). A blank row carries no beat, so there is nothing to match —
and its `<tr>` is byte-identical to every other blank row, so there is no way to anchor a write to
it safely either. Report the count and leave them.

## 4. Match clips to beats

Two to three options per cell, best first. The editor picks on the timeline; you cannot judge
footage quality from a sentence, so options absorb your mistakes.

Read the row's **Copy/Text Overlay** (the VO and supers), its **Note**, and its **Block label**
together. The label carries the beat's job — "1. The runaround", "5. The Mini", "6. CTA" — and
that job constrains the shot more than any keyword in the VO does.

**Match the beat's role, not its words:**

| Beat role | Wants | Never |
|---|---|---|
| Problem / symptom, before the product is named | Someone tense, at a desk, on a phone, lying awake. Product absent or dormant on the desk. | A smiling person using the device. The ad has not introduced it yet. |
| Mechanism / explainer | Anatomy, close product detail, gel-tip and electrode shots | A crowd reaction |
| Demo / how it works | Hands fitting, placing at ear or neck, device powering on | A static desk still |
| Proof / reaction | **VeRelief & Mini Reactions** — that database exists for exactly this beat | A staged product shot |
| CTA / end card | Product on clean background, unboxing, packaging | A talking head mid-sentence |

**B-roll is pure action. No talking.** Mark's rule, 2026-12-10. A clip whose description says
*talks*, *explains*, *addressing*, *talking head* — or that is a *selfie* to camera — is not
b-roll, it is someone else's piece to camera. Cut under a founder VO it reads as a mistake, and
the lip-flap gives it away. Prefer *walks*, *holds*, *picks up*, *assembles*, *unboxes*, *closes
eyes*. Reaction clips (laughs, smiles, exhales) are fine — that is acting, not speaking.

**Six traps:**

1. **Narrative order.** A clip of someone calm and smiling with the device belongs after the
   product beat, never in the problem beat above it. Matching on keywords alone puts the payoff
   before the setup and quietly ruins the ad.
2. **Burned-in text.** Many descriptions say "captioned", "text overlay", "supers" or "Reels".
   If the beat specifies its own super, pick clean footage — two sets of on-screen text stacked
   on one cut is unusable. `Screen recording of white text slides, no live footage` is almost
   never what a beat wants.
3. **Don't repeat a clip inside one brief.** Track what you have already assigned. The same shot
   under two beats reads as a mistake even when both matches were reasonable.
4. **Hook variations are different openings, not the same one.** 1A, 2A and 3A each get their own
   distinct clips. Handing all three the same options defeats the point of testing them.
5. **Talking heads.** See the rule above the list — scan every description for speech verbs
   before you assign it, not after.
6. **A Problem Aware (B) brief bars the device from its hooks, and that bars the whole library.**
   HPT170 says "the hooks never name Hoolest Mini, in VO or on screen," and its first three body
   blocks each say "No device on screen yet." Every clip in the collection has the device in
   frame, so no library clip can legally open that ad. Read the brief's awareness line *before*
   you start matching hooks: when the product is held back until Product Block (Intro), every
   hook cell is a stock or Higgsfield instruction, and that is the right answer, not a failure to
   find something.

Prefer a clip whose description names the brief's own product. Within the shared Mini/Prime pool
a cross-product clip is allowed, but when two clips are otherwise equal, take the one that
matches.

### When nothing fits

**Just write the instruction. Never write the warning** — Mark's rule, 2026-12-10. The editor
does not need to be told the library came up empty; they need to know what to go and get. No
`NO CLIP`, no `NEEDS FOOTAGE`, no explanation of what the library lacks. One line, same shape as
a library pull:

```
Stock footage of <what to get>
Higgsfield clip of <what to generate>
```

**Stock is the default.** The editor knows where to source stock images and video, so anything
ordinary — supplement bottles, a dark bedroom, a journal and pen — just needs naming.

**Higgsfield** when the shot is too complex or too specific to find: an unbranded version of a
competitor product, a precise anatomical move, a scene that must match the brand's own set.

Keep the reason out of the cell — it goes in the report (step 6), where Mark reads it. That is
the split: **the cell is an instruction, the report is the diagnosis.**

Be honest about reaching for these. Some beats genuinely have no clip — HPT145 calls for a
bloodwork tube and an ECG strip, and no amount of looking will find those in a vagus-nerve
library. A stretched match is worse than an admitted gap, because the gap gets fixed and the
stretch gets cut.

> **This counts as filling the cell.** A later run sees text and skips it under the rule in the
> header. To get the skill to revisit a beat, clear the cell in Notion first. Say this in the
> report whenever you write one.

## 5. Write it back

`notion-update-page`, `command: "update_content"`, one `old_str`/`new_str` pair per cell.

**Anchor each `old_str` on the label cell plus the empty Visual cell:**

```
old_str:  <td>\n1. Who it's for\n</td>\n<td></td>
new_str:  <td>\n1. Who it's for\n</td>\n<td>\nA — Broll clip of [desc](frame link)<br />B — Broll clip of [desc](frame link)\n</td>
```

`<td></td>` on its own matches dozens of places on the page — the empty Note cells among them.
Anchored this way the match is unique, and an empty Note cell two columns over is left alone.

Cells are inline-only: `<br />` between options, never a newline or a list. Keep the three-line
padding (`<td>`, content, `</td>`) that the surrounding cells use.

Format each option as **`Broll clip of ` + the clip's own `Visual Description`, linked to its
Frame link**. Mark's wording, 2026-12-10 — it tells the editor at a glance that the cell is a
library pull and not direction:

```
A — Broll clip of [Man closes eyes and exhales, visibly relieved with Mini against his jaw (@0:18)](https://next.frame.io/...)
```

A single option drops the letter: `Broll clip of [desc](link)`. The prefix sits outside the link
so the link text stays the searchable description.

Use the description verbatim from the library. Do not re-word it: the editor searches Frame.io on
those exact strings, and a tidied-up description no longer finds the file.

Set `allow_async: false` so a failure surfaces now rather than after you have reported success.

If a label cell is blank or duplicated so no unique anchor exists, **skip the row and report it**.
Never widen the anchor until it matches something — that is how you overwrite a neighbouring row.

## 6. Report

A short table: beat, what you put there, and why in a few words. Then:

- every row that got a `Stock footage of` or `Higgsfield clip of` line instead of a clip, with
  **why** the library could not serve it — the cell carries only the instruction, so the report is
  the only place this is said. Consolidate: the same stock item often covers several beats or
  several briefs, and one generated asset usually serves every beat that needs it
- that clearing a cell is what makes a re-run revisit it
- the count of rows skipped because Visual was already filled
- the count skipped as wholly blank
- anything you would have matched if the library had it — this is the shot list for the next shoot
  day, and it is the most useful thing this skill produces

## Guardrails

- **A filled Visual cell is never edited, never appended to, never relinked.**
- **Never invent a clip.** Every link comes from a library row you actually read. A plausible
  Frame.io URL that 404s costs the editor more time than an empty cell.
- **Never cross the PEMF pool with the Mini/Prime pool**, in either direction.
- **Only the Visual column.** Copy, Note, Block labels, properties and the naming tables are not
  yours to touch.
- **Page the library to exhaustion before matching.** One page is not the library.
- **This skill only fills.** It does not create briefs, rows, or clip-library entries.
