# Hoolest — business automations

## B-roll Clip Match

Automates: **give a Creative ID → every empty Visual cell in that brief is filled with real
b-roll clips, each linked to its Frame.io view.**

### Why

The footage already exists. Hundreds of clips sit in Frame.io with written descriptions in
Notion, and the editor's slowest step is remembering what is in there. Matching the shot list to
the library is mechanical work a brief should arrive with already done.

### How it runs

```
Creative ID (HPT149)
      ↓  look up the brief, read its Product
Mark Broll Collection  →  load the clip pool for that product
      ↓
brief HOOK/BODY/CTA tables  →  find Visual cells that are EMPTY
      ↓  match 2-3 clips per beat, best first
Notion  →  write into those cells only, linked to Frame.io
```

### Run it

```
/broll-clip-match HPT149
```

### The rule that overrides everything

**A Visual cell with anything in it is never touched.** Not edited, not appended to, not
relinked. Filled means done. The skill only ever writes into empty cells.

### Clip pools

Three databases under 🎬 Mark Broll Collection, all sharing one schema.

| Brief Product | Draws from |
|---|---|
| Hoolest Mini | Broll Compilation + VeRelief & Mini Reactions |
| VeRelief Prime | Broll Compilation + VeRelief & Mini Reactions |
| PEMF Mini Max | Mini Max PEMF Broll **only** |
| GABA Pouches | nothing exists — the skill stops and says so |

**Mini and Prime share a pool** (Mark, 2026-12-03): the two handhelds read closely enough on
camera, and the library is overwhelmingly tagged VeRelief Prime, so strict gating would starve
every Mini brief. **PEMF never crosses, in either direction** — the loop looks nothing like the
handheld.

Note the brief says `PEMF Mini Max` and the clip rows say `Mini Max PEMF`. Transposed, easy to
miss, and an equality check between them makes the PEMF library look empty.

### When nothing matches

The cell gets `⚠️ NEEDS FOOTAGE` plus one line on what to shoot. A stretched match is worse than
an admitted gap — the gap gets fixed, the stretch gets cut. Those rows are also collected in the
run report, which doubles as the shot list for the next shoot day.

That marker fills the cell, so a later run skips it under the rule above. **Clear the cell in
Notion to make the skill revisit a beat.**

### Files

| Path | What |
|---|---|
| `.claude/skills/broll-clip-match/SKILL.md` | The pipeline |
| `.claude/skills/broll-clip-match/references/clip-library.md` | Notion IDs, what is in the library, description flags |
| `config/broll-sources.yml` | Pools, aliases, options per cell |

### Notion plan limit

`notion-query-data-sources` **SQL mode is not available on this workspace** — it returns
`entitlement_required`. Everything uses `mode: "rows"` with structured filters. The SQL snippets
in `competitor-ad-swipe/references/notion-map.md` predate this and will not run.

## Competitor Ad Swipe

Automates: **find competitor ads running 30+ days → extract the script → rewrite for
VeRelief Prime → file it in Notion.**

### Why longevity

A DTC brand does not keep paying to run a creative for 30 days unless it is profitable. Ad
longevity is the only free performance signal available on a competitor, so "still running
after 30 days" is the filter that separates validated concepts from everything they tested and
killed. The pipeline mines that signal and nothing else.

### How it runs

The whole chain runs through MCP connectors, so it lives as a **Claude Code skill** rather than
a script on a cron box. There is no scraping and no stored competitor login.

```
TrendTrack MCP        →  competitor ads + days-running
      ↓  filter ≥ 30 days, drop already-swiped
Higgsfield MCP        →  transcribe the ad video when no text script exists
      ↓
brook-adblock-analyzer →  Hook/Body/CTA blocks + primary angle
      ↓
VeRelief Prime brief  →  rewrite structure, replace every word + claim, compliance gate
      ↓
Notion MCP            →  Video Brief page + Ad Creative Pipeline row, related
```

### Run it

```
/competitor-ad-swipe
```

Or scope it: `/competitor-ad-swipe Pulsetto only, last 60 days`.

### Required connectors

Enable all four in the chat's connector settings before the first run:

- **Trend Track MCP** — discovery
- **Notion** — destination
- **Higgsfield** — video transcription
- **Shopify** — live price/offer

Direct HTTPS to `trendtrack.io` is blocked by the sandbox egress proxy. That is expected: the
MCP connector reaches TrendTrack over a different path. Do not work around it by scraping.

### Files

| Path | What |
|---|---|
| `.claude/skills/competitor-ad-swipe/SKILL.md` | The pipeline |
| `.claude/skills/competitor-ad-swipe/references/verelief-prime-brief.md` | Voice, avatars, approved claims, compliance gate |
| `.claude/skills/competitor-ad-swipe/references/notion-map.md` | Notion IDs + property mapping |
| `config/competitors.yml` | Watchlist, thresholds, excluded angles |

### Schedule

A Routine fires a fresh session every **Monday 00:00 Philippine time** and runs the sweep end
to end. Trigger id `trig_01Awavxwivudwt9MurxicY7y`. Push and email notifications on.

The cron is `0 16 * * 0` — **Sunday** 16:00 UTC. Philippine time is UTC+8 with no daylight
saving, so midnight Monday local falls on Sunday afternoon UTC and the day-of-week shifts back
a day. Editing the hour without also moving the day would silently schedule it a day late.

> **Connectors must be attached from the claude.ai Routines UI.** This organization does not
> allow the API to grant connectors to a trigger, so the Routine as created runs *without*
> MCP tools and will stop at step 1. Open it in the Routines UI and attach **Trend Track MCP,
> Notion, Zapier, Shopify, Higgsfield** before the first fire. Its prompt tells it to stop and
> name the missing connector rather than improvise, so a misconfigured run fails loudly instead
> of filing something wrong.

Watchlist confirmed 2026-08-29 (all six competitors).

**Still open:** the regulatory posture of VeRelief Prime. The claim set in the brand brief is
written conservatively on purpose; whether the device is positioned as a general wellness
device or carries an FDA clearance (and for what indication) decides how far those claims can
stretch. Until that is confirmed, the conservative set stands.

### What it deliberately does not do

- Never edits or deletes an existing Notion row — it only creates.
- Never reuses a competitor's words, claims, or proof; only their structure and angle.
- Never files a script that fails the compliance gate.
- Never exceeds `max_new_briefs_per_run`.
