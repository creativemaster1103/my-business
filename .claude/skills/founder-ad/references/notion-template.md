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

Set these five. Names and option values must match exactly, spelling included. The schema changes:
if a name or value is rejected, re-`fetch` the data source and use what it lists.

| Property | Type | Value |
|---|---|---|
| `Concept name` | title | Short descriptive name for our concept, house style: `Not Ready To Go Inside`, `Calm Saved For Later`. No em-dashes. Name *our* concept, not the inspo brand. |
| `Founder Angle` | select | The user's pick at step 1; the option you recommend is the one matching the inspo's format (see below). |
| `Product` | select | `Hoolest Mini` / `GABA Pouches` / `PEMF Mini Max`, whichever the user named this run. |
| `Persona` | select | `High Performer` / `Wire Lifer` / `Off Ramper` / `Sleep Struggler` / `HRV Hunter` (spelling as in the DB). |
| `Status` | status | Create it as `Scripting`; once the page is fetched back and checked, move it to `Ready to Film` (SKILL.md step 8). The skill never moves a page past that; Mark does. |

**Leave `URL` empty.** It is reserved for Nick's finished video, added later by hand. Never put the
inspo link, a share link or a product link in it. (When a call needs to name it, it's
`userDefined:URL`.)

Page icon: **🏆** (the template's).

**Recommending `Founder Angle`.** The user picks it at step 1. Recommend the value matching the inspo's format,
which "structure only" keeps:

| Value (exact) | The inspo is… |
|---|---|
| `Why Started Interview` | the founder telling why they started the company, origin moment first (the Pairs sock drawer) |
| `Why We made it` | the reason the product exists: the problem it was built for, more than the founder's own story |
| `Founder Offer` | the founder presenting a deal: why it exists, what you get, the price (the MFi buy-one-get-one) |
| `Demo to Camera` | the founder showing the product working, hands-on |
| `Vs Cheaper Brand` | why it costs more than the cheap version, and what that buys you |
| `Underdog Story` | the small brand against the giants, or the struggle to get here |
| `Craftmanship` | how it's made: materials, process, details |

File the value the user picked, even if it differs from your recommendation.

## Page body

Mirror the template exactly. It is two headings, each followed by one thing:

```
### Ad Inspo

<video source="file-upload://<id>"></video>

### Full Script:

<the script>
```

Nothing above, between or after them: no callouts, no concept line, no shoot setup, no tables, no
caption, no deliverables. The page holds the script only; the shoot brief is built later, by hand,
once it's `Ready to Film`. (Status options read 2026-12-07: `Scripting`, `Ready to Film`, `Content to Review`, `Need Revisions`, `Done`.)

### `### Ad Inspo`: the inspo video, uploaded

The inspo itself as a playable video block, uploaded into Notion so it doesn't depend on TrendTrack
keeping the file. **Not** the inspo script; that stays out of Notion.

1. Get the file URL: `check_share.js` prints a `video src:` line for the share link (SKILL.md step 2).
2. `notion-create-attachment(source_url = <video src>, filename = "inspo-<angle-slug>.mp4")`. Notion's
   servers fetch the file, so the sandbox needs no access to the media host. Limit: 50 MiB on paid
   workspaces.
3. Place it as `<video source="file-upload://<file_upload_id>"></video>`. Use the `file_upload_id`
   from step 2, not the `<file>` block the tool suggests. Unplaced uploads expire after an hour, so
   create the page straight after uploading.

Fallback, if there is no file URL (image ad, non-TrendTrack link) or the upload fails: put the
public share link there as `<embed source="<link>"></embed>` and say so in the chat report. Never
write a `<video>` whose source is a web page.

### `### Full Script:`: what Nick says

Plain text, in this order:

```
**Hook (5 options, same body)**

H1 · `<awareness level>`: <line>

H2 · `<awareness level>`: <line>

H3 · `<awareness level>`: <line>

H4 · `<awareness level>`: <line>

H5 · `<awareness level>`: <line>

**Body**

<one paragraph per beat>

*Disclaimer (on screen): <the product's end-card line from founder-and-products.md>*
```

Each hook is tagged with its awareness level (`Unaware`, `Problem-aware`, `Solution-aware`,
`Product-aware` or `Most aware`), formatted as inline code (backticks, Notion's "Mark as code"), so the reviewer can see the split at a
glance.

Only Nick's spoken words, plus the disclaimer line, which is compliance and is never dropped. No
CTA, no visual directions, timings, supers or lower thirds.

The structure analysis, the source-to-script mapping and the claims-gate results do **not** go on the
page. They go in the chat report.
