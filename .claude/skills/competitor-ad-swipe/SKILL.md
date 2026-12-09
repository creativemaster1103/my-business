---
name: competitor-ad-swipe
description: Find competitor ads that have been running longer than a threshold (default 30 days) on TrendTrack, extract their script, rewrite it for VeRelief Prime, and file it as a Video Brief in Notion. Use when the user asks to check competitor ads, mine long-running ads, build a swipe file, or run the weekly competitor sweep.
---

# Competitor Ad Swipe → VeRelief Prime Brief

Turn a competitor's proven long-running ads into VeRelief Prime scripts, filed in Notion.

The premise: **ad longevity is the only free performance signal we get.** A DTC brand does not
pay to run a creative for 30+ days unless it is profitable. Anything past that threshold is a
validated concept — the angle, the hook, and the structure have already survived a real auction.

## Required connectors

Check these are enabled in-chat before starting. If one is off, stop and tell the user which
one to toggle on — do not attempt to scrape a site as a workaround.

| Connector | Used for |
|---|---|
| **Trend Track MCP** | Discovery: competitor ads + how long each has run |
| **Notion** | Destination: Video Brief + Ad Creative Pipeline |
| **Higgsfield** | Fallback only — transcribing video when TrendTrack returns no transcript |
| **Shopify** | Live VeRelief Prime price / offer facts |

Direct HTTPS to `trendtrack.io` is blocked by the egress proxy in sandboxed sessions. This is
expected and is not a failure to route around — all TrendTrack access goes through the MCP
connector, which uses a different path. Never substitute scraping.

## Run the pipeline

### 1. Load the watchlist

Read `config/competitors.yml` for the brands to sweep, the `min_days_running` threshold, and
`max_new_briefs_per_run`. If the user named a specific competitor, that overrides the file.

### 2. Pull ads from TrendTrack

`list_tracked_brands` → grab the `brandtracker_id` for each watchlist brand. Everything the
watchlist names is already tracked; if the user adds a new one, `add_to_brandtracker` first.

Then per brand:

```
get_brandtracker_scaling_ads(
  brandtracker_id = <uuid>,
  min_days_running = <threshold from config>,
  status           = "active",
  media_type       = "video",
  ad_rank_sort     = "current_rank",
  limit            = 8
)
```

`min_days_running` does the 30-day filter server-side — do not filter by hand.

**Rank survivors by `metrics.duplicates`, not just `daysRunning`.** Duplicates are how many
times the brand has re-uploaded the same creative. A 272-day ad with 80 duplicates is a brand
shouting; a 392-day ad with 10 is one they forgot to switch off. Longevity × duplicates is the
real signal. `metrics.reach` and `estimatedSpend` break ties.

Two gotchas:
- `main_countries` only matches EU/UK (Meta transparency reporting). For US ads use
  `ad_countries`, or leave country unset and read `audience.targetedCountries`.
- Each call costs credits. Check `check_credits` if a sweep is large; a `limit: 8` call runs
  about 12 units.

### 3. Skip what we already swiped

`Creative ID` is a house number (`HPT085`) and carries no link to the source ad, so it cannot
be the dedupe key. The ledger lives in TrendTrack instead:

Two TrendTrack favorites folders carry the state between runs. **Read both before sweeping.**

| Folder | id | Meaning |
|---|---|---|
| `★ Mark's Picks (any vertical)` | `4c9e5267-210a-464e-99d0-1fc4ec25efe5` | **Highest priority.** Hand-picked by Mark, often from outside the category. |
| `Inspo Bank → To Remake` | `6985225d-84f3-4e72-b831-96938ac00b9a` | Queue. Candidates the sweep vetted. `★ Mark's Picks` is a subfolder of this. |
| `Swiped → VeRelief Briefs` | `a608a57a-d8fc-47cb-87a6-f3d1b08076b1` | Done. Never brief these again. |

### `★ Mark's Picks` — read this first, every run

Mark adds ads here by hand, including **winners from other verticals** — skincare, supplements,
finance, anything. They take priority over everything the sweep finds, and different rules apply:

- **Brief them first.** A human picked these; that judgement outranks the ranking heuristic.
  Work through them before considering anything else, oldest first.
- **Do not apply the watchlist filter.** They will not be from tracked brands and usually will
  not be in the vagus-nerve category at all. That is deliberate, not an error.
- **Do not auto-drop them on the longevity check.** The 30-day rule exists to find validated
  ads; Mark adding one *is* the validation. If the data shows a short run, brief it anyway and
  mention the discrepancy in the report — never silently discard a human pick.
- **Do apply the compliance gate and the four-distinct-hooks rule.** Those never relax, whatever
  the source.
- Rewriting these is harder. Read the **"Swiping from another vertical"** section of
  `references/verelief-prime-brief.md` before starting one.

If `★ Mark's Picks` alone yields five, the sweep still runs — to top the bank up, not to file.

Both are **`scope: "personal"`** — Mark's own favorites, not the workspace's. Every favorites
call against them must pass `scope: "personal"` or it returns "this resource isn't in
TrendTrack", because workspace and personal are separate namespaces.

**These folders are Mark's working state, not team-facing. Keep them private.**

- Never call `set_favorite_folder_visibility` with `organization` on them. Note that
  visibility and scope are the same axis in TrendTrack: setting a workspace folder to
  `private` **moves it into personal scope**, which silently changes which `scope` argument
  every later call needs.
- Never call `create_favorite_folder_share_link` on them. A folder share link is a **public
  URL**, and there is no API to revoke one once created — `create_favorite_folder_share_link`
  only ever returns the existing link. Creating one is a one-way door.
- Any new folder the pipeline creates inherits the same rule: private, no share link.

Ad-level share links (`create_ad_share_link`) are different and *are* wanted — they are the
AD INSPO embed in each brief, which the team needs.

**Work the bank first.** A sweep surfaces ~100 eligible ads and files at most 3; without a queue
the other 97 are judged and thrown away every single week. Draw this run's picks from the bank
before considering anything new, and top the bank back up with the best of what the fresh sweep
turned up. That way the judgement accumulates instead of being redone.

When a banked ad is briefed, **move it**: add it to `Swiped` and remove it from the bank with
`remove_favorite_item`. An ad in both folders will be re-briefed.

Keep the bank near 20 ads. It has to run about four weeks ahead of a five-a-week target, or a
quiet fortnight from the competitors starves the pipeline. If it is much fuller than that, the
sweep is being too generous about what counts as worth remaking.

**A thin bank is the signal that matters.** If it keeps falling short of 20, the competitors are
not producing five keepers a week and the target is outrunning supply — say so in the report
rather than lowering the bar to hit the number.

The ledger folder in detail:

```
list_favorites(type="ads", scope="personal",
               folder="a608a57a-d8fc-47cb-87a6-f3d1b08076b1", limit=25)
```

Page through `pagination.totalPages` and collect every `ad.id`. Drop any candidate whose id is
already in that set — before spending effort on transcripts or rewriting.

Then, **immediately after filing each brief**, register it in `Swiped`:

```
add_favorite_item(type="ads", scope="personal", item_id="<ad.id>",
                  folder_id="a608a57a-d8fc-47cb-87a6-f3d1b08076b1")
```

Register it even if the run is later interrupted — an unregistered brief is one you will swipe
again next week. The ledger lives beside the ads rather than in this repo or a Notion column,
so it survives across sessions and machines and the team can see it in the TrendTrack UI.

Watch for **near-duplicates**, which the id check will not catch. Brands re-upload the same
creative under new ad ids — Pulsetto had 80 copies of one ad. Two ads sharing a
`content.body`, a `collationId`, or an obviously identical transcript are the same ad. Compare
against the folder's existing entries on those fields too, not just id.

Report skips as a count, not one line each.

### 3a. Hitting the floor of five

`min_new_briefs_per_run` is **5**. Falling short is a sourcing failure, not an acceptable
outcome — but so is padding. When the obvious candidates run out, widen the net in this order
and stop the moment you have five:

1. **Deepen.** `get_brandtracker_scaling_ads` returns the top ranks by default. Page further in
   — Pulsetto alone had 81 eligible video ads and a single call sees eight of them. Most
   shortfalls die here.
2. **Add brands.** Sweep every tracked brand via `list_tracked_brands`, not just the watchlist.
3. **Discover.** `search_advertisers` for new brands in the category (vagus nerve, stress
   device, sleep wearable, HRV), `add_to_brandtracker` anything promising, then sweep it. This
   grows the watchlist permanently — report what you added.
4. **Recently ended.** Ads that genuinely ran 30+ days and stopped within the last 90. A
   creative that ran four months and was retired last month is still a validated structure.
   Use `status: "all"` and filter on true run length.
5. **Escalate.** Still short after all four: file what is genuinely good, and tell Mark plainly
   that the category did not produce five keepers this week. That is real information about the
   market — it is not a failure to hide by padding.

**What never gives, at any rung:** `min_days_running: 30`, the compliance gate, and four
distinct hook mechanisms per brief. Widening the net is legitimate; lowering the bar is not.
If the only way to reach five is to break one of those, stop at four and say why.

### 3b. Steer away from sameness

Passing the dedupe check is not enough. Six different ads that all land on the same avatar make
a library that looks varied and behaves identically. Before picking, read what is already there:

```sql
SELECT "Avatar", COUNT(*) AS n
FROM "collection://34b8fb5b-44b0-8029-8b87-000b98d7a19f"
WHERE "Creative ID" LIKE 'HPT%'
GROUP BY "Avatar" ORDER BY n DESC
```

At time of writing that returns Wired Lifer 32, Multi 25, unset 24, Off-ramper 3,
Sleep Struggler 2, HRV Hunter 1. The library is heavily skewed and two avatars are barely
served.

Apply these, in order:

1. **Prefer the under-served avatar.** When two candidate ads are close on longevity and
   duplicates, take the one mapping to the thinner column. A good ad for HRV Hunter is worth
   more right now than a slightly better one for Wired Lifer.
2. **No per-competitor quota. Follow the winners.** A competitor with nothing worth remaking
   this week gets skipped entirely — do not reach for their best mediocre ad to give them a
   slot. All five may come from one brand if that brand is the one producing winners. Pulsetto
   ships ~1,500 ads a month and Sensate has nine in total; expecting them to contribute
   equally would trade real winners for cosmetic spread.

   What must stay varied is the **message**, not the source. Within a single run, no two briefs
   may share the same angle + avatar pairing, and none may repeat a framework from the last
   `framework_lookback` briefs. Five ads from one competitor is fine; five briefs that say the
   same thing to the same person is not, whoever they came from.
3. **Do not repeat a recent framework**, and do not repeat one *within* the batch. Check the
   last `framework_lookback` briefs, plus everything already picked this run.
4. **Five is the floor.** Do not stop at four because the obvious candidates ran out. Work the
   escalation ladder below until you have five.

Report the avatar counts in step 8 so the skew stays visible.

### 4. Extract the script

Usually already done for you. `get_brandtracker_scaling_ads` returns `content.transcript` as a
JSON string of timed segments — parse it and you have the full spoken script with timings, which
also gives you the pacing. `content.body` carries the ad copy, `content.ctaDescription` the CTA
headline.

In order of preference:

1. **`content.transcript`** — parse the segments. Timings are the pacing map; use them.
2. **`get_brandtracker_transcripts`** — grouped transcripts for the brand, sorted by
   `longestRunning` or `usageCount`. Useful for sweeping a brand's whole library at once.
3. **Higgsfield** — only if both are empty. Some brands (Truvaga, at time of writing) return
   `transcript: null` on every ad; their `content.body` is long-form and often carries the whole
   argument, so read that before reaching for transcription.
4. **Say so.** If none work, file with what you have, status `Conceptualizing`, noting the script
   needs manual capture. Do not invent a script.

Capture the **visual beats** too, not just the words. A script without its visual pacing is
half a brief, and the editor cannot build from it.

### 5. Analyse the structure

Run the `brook-adblock-analyzer` skill on the extracted script. You need, at minimum:

- The **Hook / Body / CTA** split
- Which **Person Blocks** are present (Problem Statement, Failed Alternative, Desired Result,
  Before & After, Social Proof, Storytelling)
- The **primary angle** (Comparison, Transformation, Problem-Solution, Authority, …)

This analysis is what gets transferred. **We are copying the structure, never the words.**

### 6. Rewrite for VeRelief Prime

**Ask Mark which product the recreation is for before writing anything.** Hoolest Mini,
VeRelief Prime, PEMF Mini Max or GABA Pouches. This skill is named for VeRelief Prime, but that
is not a default: ask every time, even when the last script used a product. In the same question
round, ask whether the concept is Evergreen or for a seasonal promotion such as Holiday Sale.
Ask both together with the four gates (core desire, awareness stage, ad angle, persona).

Read `references/verelief-prime-brief.md` in full before writing a single line.

Hard rules:

- Keep the competitor's **structure and angle**. Replace **every** word, claim, and story beat.
- Never reuse a competitor's sentence, tagline, or on-screen text verbatim.
- Never carry over a competitor's **claim** — their device is not ours and their substantiation
  is not ours. Re-derive each claim from the approved list in the brand brief.
- Run the compliance gate in the brand brief on the finished script. It is not optional. A
  script that fails the gate does not get filed — fix it or drop the ad. **Do not print the
  gate into the brief** — it is a check you run, not a section editors need to read. If a
  script cannot pass, raise it with the user rather than filing a watered-down brief.
- Pull live price/offer from Shopify. Never hardcode a price.

### 7. File it in Notion

**Video Brief database only.** Do not create an Ad Creative Pipeline row — the team promotes
briefs into the pipeline themselves. Follow `references/notion-map.md` exactly.

1. Get the next `Creative ID` with a **SQL query, never a search**:

   ```sql
   SELECT "Creative ID", "Concept Name", createdTime
   FROM "collection://34b8fb5b-44b0-8029-8b87-000b98d7a19f"
   WHERE "Creative ID" LIKE 'HPT1%' ORDER BY "Creative ID" DESC
   ```

   Increment the highest, zero-padded to three digits (`HPT084` → `HPT085`). Numbers are
   sequential house IDs, unrelated to the source ad.

   > **Re-run this query immediately before creating the page, not once at the top of a
   > session.** Mark files briefs by hand into the same database while you work, so an ID that
   > was free when you started the script may be taken by the time you file it. Collided twice
   > on 2026-09-28: once by trusting `notion-search` (fuzzy, reported HPT100 free when it was
   > the highest) and once by reserving HPT102 half an hour before filing, in which time Mark
   > created his own HPT102.
   >
   > If a collision happens anyway, **renumber your own brief** — Creative ID, batch name,
   > folder name and every file-name row. Never renumber Mark's.
2. Create the page with the layout the Notion template uses, and **only** that layout: the
   Batch/Folder table, `File naming`, `### AD INSPO`, `### GENERAL INSTRUCTION`, `### GLOSSARY:`,
   `---`, `## Creative Brief Instruction`, `**HOOK**` table, `**BODY**` table. Read the template
   page before writing rather than reconstructing it from memory.

   > **Do not invent sections.** A strategy-gate table, a compliance-gate table or an
   > open-items list is not in the template and does not belong on the page. The gates you
   > resolved, the compliance result and anything you need Mark to decide all go as bullets
   > under `## Creative Brief Instruction`, where the editor already reads. Mark has corrected
   > this once (2026-09-28); the template is the contract.

   The CTA is the last row of the **BODY** table. There is no separate CTA table.
3. Fill `Avatar` and `Landing Page` from your step-5 analysis. **Do not set `TEEP Stage`,
   `Self Targeting` or `Valence Zone`** — retired 2026-09-14, see `references/notion-map.md`.
4. **Four hook variants per brief, always.**

   > **The arithmetic: 5 concepts = 5 briefs = 5 `HPT` numbers, and each one carries exactly
   > 4 hooks. That is 20 file-name rows and 20 cuts for the editor.**

   The four hooks are four ways into **one** concept — same body, same CTA, same avatar, same
   `HPT` number, four different openings. They are *not* four concepts, and a concept is not
   allowed to ship with one hook and count as one of the five.

   Make them four genuinely different *mechanisms*, not four rewordings: reframe, cost,
   in-medias-res, direct callout are four; rephrasing one line four ways is one. If a concept
   genuinely cannot carry four distinct openings, it is the wrong concept — drop it and take
   the next candidate rather than shipping a short brief.
5. **Start the page body with the two naming tables** — Batch name / Folder name, then File
   naming. They carry the team's file-naming convention and are the first thing the editor
   reads. **One file-name row per hook variant**, so four by default.

   **Build the names from the page's own properties** — see `references/naming-convention.md`.
   No spreadsheet and no Zapier: that procedure was retired 2026-09-14 and the old sheet now
   emits a different, wrong format.

   The variant token is `<hook number><awareness letter>` — `1B` is hook 1 of a Problem Aware
   brief. `A` Unaware · `B` Problem Aware · `C` Solution Aware · `D` Product Aware · `E` Most
   Aware. All four hooks on a brief carry the same letter.
6. Put the TrendTrack share link in **AD INSPO** as an `<embed>`, on its own:

   ```
   ### AD INSPO
   <embed src="https://app.trendtrack.io/share/ads/<slug>"></embed>
   ```

   Call `create_ad_share_link(ad_id)` to get the URL. It renders as a card carrying days
   running, rank movement, advertiser and ad copy. No video block — the embed alone is house
   style.
7. **Set `Status` to `Ready for Visuals`** once the script is on the page — always. A finished
   brief left at `Brief In progress` never reaches the editor.
8. Set the page **icon to ⚡** — the Video Brief template default. Every brief uses it. Do not
   pick a per-brief emoji, however apt: a consistent icon is how the database stays scannable.

   > **How.** `icon` is a **top-level argument** on `notion-update-page`, not a page property.
   > Passing it inside `properties` fails with *"Property \"icon\" not found in the data
   > source"*, and page creation does not take it at all — so set it in a follow-up
   > `update_properties` call. Missed once (2026-09-28, HPT100) and read as "the API cannot
   > set icons", which is wrong.

### 8. Report

Give the user a short table: competitor, days running, angle, avatar, Creative ID, brief link.
Then:

- one line naming anything skipped and why (already swiped, near-duplicate, angle repeat)
- the current avatar spread, so the skew is visible before it becomes a problem

Nothing else.

Source details (days running, duplicates, ad ID) belong in this report, **not** in the brief.

## Guardrails

- **Five is a floor, seven is the ceiling.** Never file fewer than five without having worked
  the whole escalation ladder and said so explicitly.
- **Register every filed brief in the favorites ledger.** A brief that is not registered will
  be swiped again.
- **Longevity is necessary, not sufficient.** If a long-running ad's angle cannot legally or
  honestly transfer to a $399 non-prescription wellness device, drop it and say why. A retail
  gummy brand's "eat 2 before bed" angle is not our angle.
- **Do not touch existing rows.** This skill only creates. If something looks wrong in an
  existing brief, tell the user; never edit or delete their work.
- **Icon is always ⚡.** No exceptions, no thematic emoji.
- **Four hook variants, four file rows, every brief.** They must match exactly: a file row
  with no hook, or a hook with no row, means the editor delivers the wrong number of cuts.
  Five briefs means 20 rows in total, four under each `HPT` number — never 20 under one.
- **Never drop the naming tables.** They are not decoration and not source attribution — they
  are how the editor names deliverables. Any brief without them is incomplete.
- **The brief is for the editor, not the strategist.** It carries AD INSPO, general instruction,
  glossary, and the Hook/Body/CTA tables — nothing else. No source attribution block, no swipe
  analysis, no compliance table. Anything the editor cannot act on is noise.
