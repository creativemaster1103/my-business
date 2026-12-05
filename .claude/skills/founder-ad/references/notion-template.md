# Notion map — Founder Video Brief

Where a founder script is filed and how the page is laid out. IDs were read live on 2026-12-05. If a
call rejects one, re-`fetch` the database rather than guessing a replacement.

## Destination

| What | ID |
|---|---|
| Parent page | `Founder Ad Brief Database` — `39e8fb5b-44b0-80f1-8937-f66805269b5e` (under Hoolest Creative Lab) |
| Database | `Founder Video Brief` — `6898fb5b-44b0-82c2-b213-0164d15e8960` |
| **Data source (write here)** | `collection://2b38fb5b-44b0-833c-ac95-07e8077538f7` |
| Default page template | `6488fb5b-44b0-8339-ad3e-016c1187c6a0` |

This is **not** the `Video Brief` database (`collection://34b8fb5b-…`) the competitor-swipe skill
writes to. Founder scripts get no HPT number and no naming-convention tables. If Mark later promotes a
founder script into production, that happens in the Video Brief database by hand.

## Properties

Set every one of these. Names and option values must match exactly, spelling included.

| Property | Type | Value |
|---|---|---|
| `Angle name` | title | Short descriptive name for the angle, house style: `Massage Gun Buyers`, `Stress Wearables`, `I'm Fine Gift`. No em-dashes. Name *our* angle, not the inspo brand. |
| `Product` | select | `Hoolest Mini` / `GABA Pouches` / `PEMF Mini Max` — whatever the user named this run. |
| `Persona` | select | `Wire Lifter` / `Off Ramper` / `Sleep Struggler` / `HRV Hunter` (spelling as in the DB). |
| `Status` | status | `Scripting`. The skill never moves a page past this; Mark does. |
| `userDefined:URL` | url | The inspo link exactly as the user gave it. The property is named `URL`; the API needs the `userDefined:` prefix. |

Page icon: **🏆** (the template's).

## Page body

The template has exactly two sections. Keep both headings verbatim, in this order, and add nothing
above, between or after them.

```
### Ad Inspo
### Full Script:
```

### `### Ad Inspo`

1. The inspo, embedded, as a share link that passed the public check (SKILL.md step 2). Both
   TrendTrack share formats work: `<embed source="https://app.trendtrack.io/share/ads/<slug>"></embed>`
   or `<embed source="https://app.trendtrack.io/en/share/ad/<token>"></embed>`. Never hotlink
   `medias.trendtrack.io` and never invent a `<video>` source.
2. The inspo script as the user pasted it, in a gray callout, so the reviewer can check that no line
   survived:

```
<callout icon="📄" color="gray_bg">
Inspo script (as provided)

<line 1>

<line 2>
</callout>
```

### `### Full Script:`

In this order:

1. **One-line concept** in bold: what the angle is and which job the inspo's structure does for it.
   Then the persona and product on one line.
2. **Shoot setup** — one short paragraph: location, framing, props, wardrobe, light. Solo and
   phone-on-tripod (see founder-and-products.md).
3. **HOOK** — one table, one row per hook variant (default 3):

```
<table header-row="true">
<tr color="green_bg">
<td>Variation</td>
<td><b>Visual</b></td>
<td><b>Nick says</b></td>
<td><b>On-screen text</b></td>
</tr>
<tr>
<td>H1</td>
<td>…direction, not description…</td>
<td>…</td>
<td>SUPER: …</td>
</tr>
</table>
```

4. **BODY** — same columns with `Beat` in the first column (`1. Problem`, `2. Why`, …), header row
   `orange_bg`. One row per beat. Shared by every hook.
5. **CTA** — same columns, header row `blue_bg`. Close with the end card row (the product's end-card
   line from founder-and-products.md).
6. **Caption** — the post caption, then the product's caption footer, verbatim.
7. **Deliverables** — one line: number of cuts (one per hook), aspect ratios `9:16 (1080x1920)` and
   `4:5 (1080x1350)`, target length.

Cell conventions, carried from the house briefs:

- `Visual` is what Nick shoots or the editor cuts, written as a direction.
- Prefix on-screen text with `SUPER:` (black text on white box) or `CAPTION:` (white on black).
- Line breaks inside a cell: `<br />`.
- Approximate timing goes at the end of the `Visual` cell in brackets, e.g. `(0:00–0:03)`.

The structure analysis, the source-to-script mapping and the claims-gate results do **not** go on the
page. They go in the chat report. The page is for the person shooting and editing.
