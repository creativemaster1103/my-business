# Hoolest — business automations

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

## Founder Ad (on demand)

Turns an inspiration ad into a script for Nick to shoot solo, for one Hoolest product, and files it
in Notion.

**You give it:** the inspo script (pasted) and the inspo link (TrendTrack). It then asks you to
select, from clickable options, the product (Hoolest Mini, GABA Pouches or PEMF Mini Max), the
awareness level for the hooks (1 or 2 of Schwartz's five), the offer (live prices) and the Founder
Angle, with its recommendation first. It never guesses these.

```
/founder-ad
```

Or just paste a script and link and ask for "a founder version".

```
inspo script + link
      ↓  pull live price/offer/claims from hoolest.com (PDP + Mini landing pages)
      ↓  take the inspo apart: block map, hook mechanism, angle, objection, proof, pace
      ↓  pick persona (High Performer / Wire Lifer / Off Ramper / Sleep Struggler / HRV Hunter)
      ↓  rewrite: keep the structure, replace every word: 5 hooks at the chosen awareness level(s) + 1 shared body, no CTA
      ↓  10-point claims gate against the live product page
Notion → Founder Ad Brief Database → Founder Video Brief (Status: Ready to Film)
```

The page mirrors the database template and nothing more: `### Ad Inspo` (the inspo video,
uploaded into Notion) and `### Full Script:` (Nick's lines: 5 hooks, one body, the on-screen
disclaimer; no CTA). The inspo script and link stay off the page, and the `URL` property is left empty for
Nick's finished video. The breakdown, source-to-script mapping and claims-gate results come back in
chat.

**Needs:** Notion and Trend Track MCP connectors, and network access to `hoolest.com` and
`app.trendtrack.io` (both added to the Default environment's allowed hosts on 2026-12-05). The
TrendTrack host is only for loading the inspo share link logged out, to prove anyone can view it and
to read the video file's address; Notion's servers fetch the video itself.

| Path | What |
|---|---|
| `.claude/skills/founder-ad/SKILL.md` | The pipeline |
| `.claude/skills/founder-ad/references/founder-and-products.md` | Nick's story and voice, personas, product facts, say/don't-say, known PDP contradictions, disclaimers, claims gate |
| `.claude/skills/founder-ad/references/awareness-levels.md` | The five awareness levels and how hooks are written at each |
| `.claude/skills/founder-ad/references/notion-template.md` | Database IDs, properties, page layout |
| `.claude/skills/founder-ad/scripts/page_text.js` | Renders a landing page and prints its text, prices included |
| `.claude/skills/founder-ad/scripts/check_share.js` | Loads a share link in a logged-out browser to prove it's public and print the video file URL |

It never writes to the Video Brief database, assigns HPT numbers, moves a page past `Ready to Film`, or
edits a page it didn't create that run.
