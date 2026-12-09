# Clip library map

Read live from the workspace on 2026-12-03. If a call rejects an ID, re-`fetch` the database
rather than guessing a replacement.

## Where it lives

**🎬 Mark Broll Collection** — page `4298fb5b-44b0-80dd-9446-ccc4183acde9`, workspace root.
Three databases hang off it. They share one schema exactly:

| Property | Type | Holds |
|---|---|---|
| `Visual Description` | title | One sentence describing the shot. Often ends `(@0:18)` — the timecode inside a longer file. |
| `Frame link` | url | `https://next.frame.io/project/a0d9bab3-.../view/<asset id>` |
| `Product` | select | Which device is on screen |

All clips sit in one Frame.io project, `a0d9bab3-dbdf-4d9a-af69-2b4716a85b37`. The `Frame link`
is per-asset, so link the asset, never the project.

| Database | Data source | Product options |
|---|---|---|
| Broll Compilation | `collection://42a8fb5b-44b0-8150-862a-000bc225cc1f` | VeRelief Prime · Hoolest Mini · VeRelief Prime + Hoolest Pro |
| VeRelief & Mini Reactions | `collection://42b8fb5b-44b0-81f4-a0ba-000b9a47a4be` | VeRelief Prime · Hoolest Mini |
| Mini Max PEMF Broll | `collection://42a8fb5b-44b0-8169-a9db-000b64a40616` | Mini Max PEMF · Mini Max PEMF + Hoolest Pro |

### The product names are transposed

The Video Brief property says **`PEMF Mini Max`**. The clip rows say **`Mini Max PEMF`**. Same
device, words swapped. An equality check between the two fails and makes the PEMF library look
empty. `config/broll-sources.yml` carries the alias map; use it rather than comparing strings.

## Reading it

SQL mode is unavailable on this plan (`entitlement_required`). Use rows mode:

```
notion-query-data-sources
  mode: "rows"
  data_source_url: "collection://42a8fb5b-44b0-8150-862a-000bc225cc1f"
  limit: 100
```

`limit` caps at 100 and Broll Compilation is longer than that, so **follow `has_more`** until it
is false. Rows mode takes no cursor argument — page by re-querying with a `sort` and a filter
that excludes what you already hold, or read each database in full and dedupe on `Frame link`.

## What is actually in there

Rough shape of the Mini/Prime pool, useful for knowing when a beat is hopeless before you spend
a pass looking:

- **Desk and office stills** — device beside a keyboard, on a mousepad, under neon, shallow focus.
  Good for problem beats and CTA cards. Mostly product-present but person-absent.
- **Person using it** — at ear, at neck, at jaw; indoors, park, car, plane, clinic, kitchen table.
  The bulk of the library.
- **Event and campus footage** — crowds trying it, handing it round, reacting. Conference halls,
  sports fields, paved lots.
- **Reactions** — the whole `VeRelief & Mini Reactions` database. Laughing, gasping, eyes closing,
  "whoa". Timecoded into longer files.
- **Founder / talking head** — man in blue polo in a warehouse, man in Hoolest tee at a desk,
  podcast two-shots. Many are captioned. **Do not use these** (Mark, 2026-12-09): no talking
  heads in any brief.
- **Product detail** — gel tips, electrodes, unboxing, 3D render, stop-motion flat-lay, X-ray scan.

**Not in there:** medical imagery that is not the device (bloodwork, ECG, lab results), anatomy
animations, phone-screen UI, sleep footage, anything with a competitor product, and anything at
all for GABA Pouches.

The PEMF pool is narrower and almost entirely demo: the loop going onto a knee, back, stomach,
shoulder or neck; the blue control case and its dial; recliner sessions; a few conference-room
and spark shots.

## Descriptions carry flags worth reading

The sentences are written consistently enough to filter on:

| Phrase in the description | Means |
|---|---|
| `captioned`, `text overlay`, `supers`, `Reels`, `burned in` | Already has on-screen text. Clashes with a beat that specifies its own super. |
| `(@0:18)` | A moment inside a longer file. The editor needs the timecode — keep it in the link text. |
| `close-up`, `extreme close-up` | Detail shot. Good for mechanism beats, weak as an establishing shot. |
| `wide`, `static`, `long shot` | Establishing. Weak for a 1-3 second cut. |
| `alt`, `take 2`, `take 3` | Another take of a shot already in the library. Don't offer both as options. |
| `no live footage` | Slides only. Almost never what a beat wants. |

## Related

The Video Brief database and its property mapping are documented in
`.claude/skills/competitor-ad-swipe/references/notion-map.md`. Two things there have since
drifted: its SQL snippets no longer run on this plan, and the `TEEP Stage` property has been
replaced by `Awareness` (A-E) in the live schema.
