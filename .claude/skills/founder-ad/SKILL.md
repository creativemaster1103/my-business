---
name: founder-ad
description: On demand, turn an inspiration ad (a script plus its TrendTrack link) into a Hoolest founder ad fronted by Dr. Nick Hool, check every claim against the live hoolest.com product page, and file it in Notion's Founder Video Brief database. Use when the user pastes an inspo script or TrendTrack ad link and asks for a founder version, a founder ad, a Nick version, or "our version" of it.
---

# Founder Ad — inspo script → Nick's version

The user finds an ad that works on TrendTrack, any brand, any vertical, and hands over its script and
link. You keep what made it work, its **structure**, and write a new script for Nick to shoot solo,
for one Hoolest product. Then you check it against the live product page and file it.

One run = one inspo = one Notion page: the inspo video, then Nick's script (5 hooks, one shared body, no CTA).

## References

| File | Read it for |
|---|---|
| `references/founder-and-products.md` | Nick's story and voice, the five personas, per-product facts and claims, the seven places the Mini's pages contradict each other, disclaimers, **the claims gate** |
| `references/awareness-levels.md` | The five awareness levels, what a hook does at each, how to split hooks across two levels |
| `references/notion-template.md` | Database IDs, property values, the exact page layout (mirrors the DB template) |

Read all three at the start of every run. They are short, and the claim rules are not guessable.

## Required access

| What | Used for | If missing |
|---|---|---|
| **Notion** connector | Filing the page | Stop and name it. Don't hand over a page to paste unless the user asks. |
| **Trend Track MCP** connector | Turning a non-share link into a share link | Ask the user for the share link from TrendTrack's Share button. |
| Network access to `app.trendtrack.io` | Checking the inspo link opens for a logged-out viewer, and reading the video file URL off it | Tell the user you couldn't verify it's public, ask them to open it in a private window, and embed the link instead of uploading the video. |
| Network access to `hoolest.com` | Live price, offer, claim check (PDP and the Mini landing pages) | Stop and say `hoolest.com` must be allowed in the environment's network settings. Don't fall back to the snapshot prices in the reference. |

## Run it

### 1. Get the inputs

You need **the inspo script** and **the inspo link**, pasted by the user, plus four choices:
**the product**, **the awareness level for the hooks**, **the offer** and **the Founder Angle**.
**Ask first, then wait.** Don't analyse, write or file anything until the answers are in. That
includes existing pages: never label or rewrite a page's hooks by your own read of their level; ask.
The one thing you may do before asking is the live pull in step 3, so the offer options carry
today's prices.

**Let the user select at every checkpoint.** Ask the four choices as selectable questions, all in
one `AskUserQuestion` call, rather than in prose. Skip any question the request already answers
("Hoolest Mini, Solution-aware, Starter Pack" answers three). A missing script or link is the only
thing asked in plain text.

How to write the questions:

- Each one stands on its own: the user may see only the dialog. Name the inspo in a few words in
  the question ("the Polar Recovery 'we're not the cheapest' inspo").
- 2 to 4 options, single-select. The user can always type their own answer ("Other").
- Where you have a recommendation, put it first with ` (Recommended)` at the end of its label, and
  give the reason in its description, in one line.

| Checkpoint | Header | Options |
|---|---|---|
| Product | `Product` | Hoolest Mini · PEMF Mini Max · GABA Pouches. Recommend the one the inspo's mechanism suits best. |
| Awareness level | `Awareness` | Up to four combinations of one or two levels, never more than two in an option: the inspo's own level or pair first (Recommended), then the nearest alternatives, e.g. `Solution + Product-aware`, `Solution-aware only`, `Product-aware only`, `Problem + Solution-aware`. Say in the question which level the inspo is written for. A two-level option splits 3/2, first-named level first. |
| Offer | `Offer` | The offers live on hoolest.com today, each with its price from the step 3 pull (e.g. `Mini $99 Starter Pack`, `Mini 3 for $267`), plus `No offer`. No recommendation: offers rotate and the user decides. For PEMF Mini Max or GABA Pouches, use an offer only if the user picks one. |
| Founder Angle | `Angle` | The `Founder Angle` value matching the inspo's format first (Recommended), then the three nearest others (`notion-template.md`). |

The answers are final for the run. If an answer comes back as free text ("Other"), use it as given;
if it's ambiguous (say, three awareness levels), ask that one question again.

**The user supplies the inspo, always.** Never go looking for one: don't browse TrendTrack, pull
from a favorites folder, or pick an ad for them, even to "test".

**Always get the product, the awareness level and the Mini offer from the user**, even when the
inspo obviously suits one product or level; recommend, but the user decides. Every hook of the
concept sits at the level or levels chosen (`awareness-levels.md`). Mini offers rotate (guarantee,
bundles, sale pricing), so never pick one from the product page or the reference file.

Optional overrides the user may give, which win over the defaults here: persona (otherwise your
pick, step 5), number of hooks (default 5), target length.

### 2. Resolve the inspo

**The script** is what the user pasted, verbatim. Don't tidy it. If they gave only a link, ask for
the script. Don't fetch a transcript from TrendTrack or anywhere else, and don't fill gaps yourself.

**The link** must be a TrendTrack share link that **anyone can open without logging in**:

- Already a share link: `https://app.trendtrack.io/share/ads/<slug>` or
  `https://app.trendtrack.io/en/share/ad/<token>` (the app's Share button) → use it as-is. `scan_ad`
  does not accept the `/en/share/ad/` form, so don't try to resolve it.
- Any other TrendTrack ad URL, Meta Ad Library URL or ad id → `scan_ad(ad_identifier = <link>)` for
  the ad id, then `create_ad_share_link(ad_id)` → `shareUrl`. Use `scan_ad` for the id only, never
  as a source for the script.
- Not an ad link at all (TikTok, YouTube, Instagram) → no upload; it gets embedded under Ad Inspo.

**Check it's public and get the video, every run.** Load it in a fresh headless browser with no
cookies:

```bash
node .claude/skills/founder-ad/scripts/check_share.js "<link>" <scratchpad>/share.png
```

Public means: `status: 200`, the final URL is still the share URL (no redirect to a login page),
`login form: 0`, and the body text shows the ad (advertiser name, ad copy, `has <video>: 1` for a
video ad). Look at the screenshot to rule out a login wall over the ad. A sign-up prompt in a corner,
and locked tabs (Product & shop, Transcript), are normal for public links.

The `video src:` line is the inspo's video file. Keep it for step 8, where it is uploaded into the
page.

If it isn't public, get the ad id and make one with `create_ad_share_link(ad_id)`, then check that
link too. If you can't get a public link, tell the user before filing.

The inspo link and the inspo script are inputs only: neither goes on the Notion page, and the `URL`
property stays empty (it is reserved for Nick's finished video).

### 3. Pull the live product page

Prices, offers and stock lines change weekly; the reference file holds rules, not prices.

```bash
D=<scratchpad>/pdp-$(date +%s) && mkdir -p "$D"
H=hoolest-mini-1   # or gaba-calm-pouches, mini-max-pemf
curl -sSL --max-time 30 -o "$D/$H.json" "https://hoolest.com/products/$H.json"
curl -sSL --max-time 30 -o "$D/$H.html" "https://hoolest.com/products/$H"
```

Read variant prices from the JSON. Strip the HTML to text (drop `script`/`style`/`svg`) and read
the offer banner, the guarantee wording and the FAQ.

**Hoolest Mini: read its landing pages too** (listed in `founder-and-products.md`). Their prices
and countdowns are filled in by JavaScript, so render them rather than curl:

```bash
for P in hoolest-mini-7-reasons-dark hoolest-mini-7-reasons-to-switch hoolest-mini-7-reasons bundles; do
  node .claude/skills/founder-ad/scripts/page_text.js "https://hoolest.com/pages/$P" > "$D/$P.txt"
done
```

A claim is usable if it's on the PDP or one of these pages and the reference allows it. The price in
the offer the user named must match the page that ad will send traffic to.

Compare with `founder-and-products.md`. Anything that changed (a new price, a fixed contradiction, a
new claim on the page) goes in the chat report under **Site drift**. Use the live value in the
script; don't edit the reference file unless the user asks.

### 4. Take the inspo apart

This is what makes the rewrite good. It goes in the chat report, not on the page.

- **Block map.** Hook / each body beat / CTA, with rough timings and word counts. Our script
  rebuilds the hook and body only; the inspo's CTA is noted, not remade.
- **Awareness level** the inspo is written for, and whether it matches the level the user chose.
- **Hook mechanism.** What job the first three seconds do: call-out, confession, contrarian claim,
  pattern interrupt, demo-first, question, "I'm the founder and…", reply-to-comment, and so on.
- **Angle.** Problem-solution, comparison, identity, transformation, social proof, curiosity,
  authority… For a deeper read, run the `anthropic-skills:brook-adblock-analyzer` skill on the script.
- **Objection handled**, and where.
- **Proof shape.** Demo, story, authority, side-by-side, numbers.
- **Pace.** Total length and roughly words per second.

Then write **one sentence: why this ad worked on its audience.** If you can't, you don't understand
it well enough to remake it. Reread it before writing.

### 5. Pick the persona

One of the five in `founder-and-products.md`. Choose the one the *mechanism* fits: what the hook
exploits and what the viewer has to already feel for it to land. Don't go by the inspo's surface. A
skincare ad about "the routine you do at night" might be a Sleep Struggler ad; a finance ad about
"what the rich do differently" might be an HRV Hunter ad. If nothing fits, say so instead of forcing
it.

### 6. Write Nick's version — structure only, fresh writing

**Keep:** the block order and beat count of the hook and body, the hook mechanism, the angle, the
objection and where it gets handled, the shape of the proof, the pacing, and the length of the
inspo's hook plus body (within about 20%).

**Replace everything else:** every word, every claim, every proof point, the persona, the setting,
the offer.

**No CTA.** The script ends where the body ends. Don't write a call to action or tell Nick what to
ask for; that's decided later. **The offer** the user named is the only one the script may mention:
use it where the body naturally touches the offer (a risk-reversal or price beat the inspo's
structure calls for), otherwise leave it out. Never mention a different offer.

**Make it a founder ad.** Whatever credibility carried the original (a creator's experience, a
doctor's authority, a customer's before-and-after), Nick's own story does the job here: the panic
that cost him his golf scholarships, eight years of biomedical engineering, building the thing
himself. Use what he can honestly say. Don't give him an experience the site doesn't.

**Name the company whenever Nick is the founder in the line.** Any line that leans on him as founder
or builder (introducing himself, "I started…", "I built…") names Hoolest: "I'm Nick, founder of
Hoolest", "I started Hoolest because…", "I built the Hoolest Mini". Never a bare "I'm the founder",
"this company" or "the thing I built" as his only introduction. A hook is watched on its own, so a
hook that introduces Nick names Hoolest itself; and the body names Hoolest at least once, so viewers
from every hook hear it.

**Hooks.** Default five, one shared body. Every hook sits at the awareness level the user chose
(one level, or two split 3/2; `awareness-levels.md`). Within that, five **different mechanisms**, not
five wordings of one line. H1 is the inspo's own mechanism, rebuilt at the chosen level; H2 to H5
each try another. Every hook must hand off cleanly into the first line of the body, which is written
for the less aware of the chosen levels.

**Solo-shootable.** Nick films alone, phone on a tripod, one location. No line should need a second
person, a crowd or a location he can't get to by himself.

**Two failure modes:**

1. *Find-and-replace.* The inspo's sentences with the product name swapped in. If a reviewer could
   lay the two scripts side by side and match lines, start over.
2. *Generic.* So much stripped out that only "hook, problem, product" is left. If you can't point
   to the beat where our script does the same job the inspo's hook did, the remake failed.

**Self-check before the gate:** each hook passes the per-hook awareness check in
`awareness-levels.md`, every founder line names Hoolest, and no run of four or more words shared with the inspo, except product-neutral
glue ("if you're one of", "link below"). Read the inspo, then ours, aloud.

### 7. Claims gate

Run the 10 checks at the end of `founder-and-products.md`. Fix and run again until every check passes.
Keep the result of each check for the report.

Every use of the word "panic" gets flagged in the report, even when it passes.

### 8. File it in Notion

Check for a duplicate first. Query the data source for a row with the same `Concept name`. If one
exists, give this one a different name, or ask whether it's a new version. Never edit or delete an
existing row.

**Upload the inspo video** (`notion-template.md`, Ad Inspo):
`notion-create-attachment(source_url = <video src from step 2>, filename = "inspo-<angle-slug>.mp4")`.
No video src, or the upload fails → embed the share link instead and say so in the report.

Then create the page straight away (unplaced uploads expire after an hour):

```
notion-create-pages(
  parent = { type: "data_source_id", data_source_id: "2b38fb5b-44b0-833c-ac95-07e8077538f7" },
  pages  = [{
    icon: "🏆",
    properties: {
      "Concept name":  "<concept name>",
      "Founder Angle": "<the user's pick: Why Started Interview | Founder Offer | Demo to Camera | Vs Cheaper Brand | Underdog Story | Why We made it | Craftmanship>",
      "Product":    "<Hoolest Mini | GABA Pouches | PEMF Mini Max>",
      "Persona":    "<High Performer | Wire Lifer | Off Ramper | Sleep Struggler | HRV Hunter>",
      "Status":     "Scripting"
    },
    content: "### Ad Inspo\n\n<video source=\"file-upload://<id>\"></video>\n\n### Full Script:\n\n…"
  }]
)
```

No `URL` property: it stays empty for Nick's finished video. Don't pass `template_id` together with
`content`; the template only provides the two headings, which you write yourself.

Fetch the page back once. Check: the two headings are there verbatim and nothing else is around them;
Ad Inspo holds a `<video>` block (its source now reads `notion-file-block://…`); `URL` is empty. If
something broke, fix that page, the one you just created, and nothing else.

**Then move it to `Ready to Film`**, once the check passes:
`notion-update-page(page_id = <new page>, command = "update_properties", properties = { "Status": "Ready to Film" })`.
If the check fails and you can't fix it, leave it at `Scripting` and say why in the report.

### 9. Report in chat

Keep it scannable:

1. **Link** to the Notion page, with product, offer, awareness level(s), Founder Angle and persona, whether the inspo link passed the public
   check, and whether the inspo video uploaded (or fell back to an embed).
2. **Why the inspo worked**, in one sentence.
3. **Structure map.** Inspo beat → our beat, one line each. Note the inspo's awareness level
   against the one chosen, and what changed if they differ.
4. **Why this persona**, in one line.
5. **Claims gate.** Ten lines, pass or fixed (what changed).
6. **Flags.** Every "panic"; any held-back claim you were tempted by; site drift; the date of any price
   used; anything Mark has to confirm before shooting.

## What this skill does not do

- Write to the `Video Brief` database, assign an HPT number or generate filenames. Promotion to
  production is Mark's call, made by hand.
- Move a page past `Ready to Film`.
- Edit or delete any existing Notion page except the one created this run.
- Reuse the inspo's words, claims, proof or offer.
- Find or choose the inspo. The user always supplies the script and link.
- Put the inspo script or inspo link on the page, or fill the `URL` property.
- Write a CTA.
- Pick the awareness level, or put hooks at more than two levels in one concept.
- Guess the product, the Mini offer, a price, or a missing line of the inspo script.
