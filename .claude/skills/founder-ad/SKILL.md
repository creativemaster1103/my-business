---
name: founder-ad
description: On demand, turn an inspiration ad (a script plus its TrendTrack link) into a Hoolest founder ad fronted by Dr. Nick Hool, check every claim against the live hoolest.com product page, and file it in Notion's Founder Video Brief database. Use when the user pastes an inspo script or TrendTrack ad link and asks for a founder version, a founder ad, a Nick version, or "our version" of it.
---

# Founder Ad — inspo script → Nick's version

The user finds an ad that works on TrendTrack, any brand, any vertical, and hands over its script and
link. You keep what made it work, its **structure**, and write a new script for Nick to shoot solo,
for one Hoolest product. Then you check it against the live product page and file it.

One run = one inspo = one Notion page with 3 hook variants and a shared body.

## References

| File | Read it for |
|---|---|
| `references/founder-and-products.md` | Nick's story and voice, the four personas, per-product facts and claims, the four known PDP contradictions, disclaimers, **the claims gate** |
| `references/notion-template.md` | Database IDs, property values, the exact page layout |

Read both at the start of every run. They are short, and the claim rules are not guessable.

## Required access

| What | Used for | If missing |
|---|---|---|
| **Notion** connector | Filing the page | Stop and name it. Don't hand over a page to paste unless the user asks. |
| **Trend Track MCP** connector | Turning a non-share link into a share link for the embed | Carry on: put the link in the URL property and a plain link under Ad Inspo, and say so. |
| Network access to `app.trendtrack.io` | Checking the inspo link opens for a logged-out viewer | Tell the user you couldn't verify it's public and ask them to open it in a private window. |
| Network access to `hoolest.com` | Live price, offer, claim check | Stop and say `hoolest.com` must be allowed in the environment's network settings. Don't fall back to the snapshot prices in the reference. |

## Run it

### 1. Get the three inputs

You need **the inspo script**, **the inspo link** and **the product**. Ask for whatever is missing,
all in one message.

**The user supplies the inspo, always.** Never go looking for one: don't browse TrendTrack, pull
from a favorites folder, or pick an ad for them, even to "test".

**Always get the product from the user.** Hoolest Mini is most runs, but GABA Pouches and PEMF Mini
Max come up, and the user wants to choose every time. If the request names it, that's the answer.
Otherwise ask, even when the inspo obviously suits one product; you can say which one you'd pick and
why.

Optional overrides the user may give, which win over the defaults here: persona, number of hooks
(default 3), target length, offer to mention.

### 2. Resolve the inspo

**The script** is what the user pasted, verbatim. Don't tidy it. If they gave only a link, ask for
the script. Don't fetch a transcript from TrendTrack or anywhere else, and don't fill gaps yourself.

**The embed** needs a TrendTrack share link that **anyone can open without logging in**:

- Already a share link: `https://app.trendtrack.io/share/ads/<slug>` or
  `https://app.trendtrack.io/en/share/ad/<token>` (the app's Share button) → use it as-is. `scan_ad`
  does not accept the `/en/share/ad/` form, so don't try to resolve it.
- Any other TrendTrack ad URL, Meta Ad Library URL or ad id → `scan_ad(ad_identifier = <link>)` for
  the ad id, then `create_ad_share_link(ad_id)` → `shareUrl`. Use `scan_ad` for the id only, never
  as a source for the script.
- Not an ad link at all (TikTok, YouTube, Instagram) → embed the URL directly; if Notion won't embed
  it, a plain link line.

**Check it's public, every run.** Load it in a fresh headless browser with no cookies:

```bash
node .claude/skills/founder-ad/scripts/check_share.js "<link>" <scratchpad>/share.png
```

Public means: `status: 200`, the final URL is still the share URL (no redirect to a login page),
`login form: 0`, and the body text shows the ad (advertiser name, ad copy, `has <video>: 1` for a
video ad). Look at the screenshot to rule out a login wall over the ad. A sign-up prompt in a corner,
and locked tabs (Product & shop, Transcript), are normal for public links. The video itself won't
play in the sandbox because TrendTrack's media hosts are blocked; that's the sandbox, not the link.

If it isn't public, get the ad id and make one with `create_ad_share_link(ad_id)`, then check that
link too. If you can't get a public link, tell the user before filing.

The page's `URL` property gets the link as the user gave it once it passes the check, or the
public share link you made if theirs didn't.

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

Compare with `founder-and-products.md`. Anything that changed (a new price, a fixed contradiction, a
new claim on the page) goes in the chat report under **Site drift**. Use the live value in the
script; don't edit the reference file unless the user asks.

### 4. Take the inspo apart

This is what makes the rewrite good. It goes in the chat report, not on the page.

- **Block map.** Hook / each body beat / CTA, with rough timings and word counts.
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

One of the four in `founder-and-products.md`. Choose the one the *mechanism* fits: what the hook
exploits and what the viewer has to already feel for it to land. Don't go by the inspo's surface. A
skincare ad about "the routine you do at night" might be a Sleep Struggler ad; a finance ad about
"what the rich do differently" might be an HRV Hunter ad. If nothing fits, say so instead of forcing
it.

### 6. Write Nick's version — structure only, fresh writing

**Keep:** the block order and beat count, the hook mechanism, the angle, the objection and where it
gets handled, the shape of the proof, the pacing, and the length (within about 20%).

**Replace everything else:** every word, every claim, every proof point, the persona, the setting,
the offer.

**Make it a founder ad.** Whatever credibility carried the original (a creator's experience, a
doctor's authority, a customer's before-and-after), Nick's own story does the job here: the panic
that cost him his golf scholarships, eight years of biomedical engineering, building the thing
himself. Use what he can honestly say. Don't give him an experience the site doesn't.

**Hooks.** Default three, written as **three different mechanisms**, not three wordings of one line.
H1 is the inspo's own mechanism, rebuilt; H2 and H3 try others that fit the same body. All three must
hand off cleanly into the shared body.

**Visuals** must be solo-shootable: phone on a tripod, one location, things Nick can grab alone.

**Two failure modes:**

1. *Find-and-replace.* The inspo's sentences with the product name swapped in. If a reviewer could
   lay the two scripts side by side and match lines, start over.
2. *Generic.* So much stripped out that only "hook, problem, product, CTA" is left. If you can't point
   to the beat where our script does the same job the inspo's hook did, the remake failed.

**Self-check before the gate:** no run of four or more words shared with the inspo, except product-neutral
glue ("if you're one of", "link below"). Read the inspo, then ours, aloud.

### 7. Claims gate

Run the 10 checks at the end of `founder-and-products.md`. Fix and run again until every check passes.
Keep the result of each check for the report.

Every use of the word "panic" gets flagged in the report, even when it passes.

### 8. File it in Notion

Check for a duplicate first. Query the data source for a row whose `URL` matches this inspo link. If
one exists, ask whether to file a new version beside it. Never edit or delete an existing row.

Then create the page, per `notion-template.md`:

```
notion-create-pages(
  parent = { type: "data_source_id", data_source_id: "2b38fb5b-44b0-833c-ac95-07e8077538f7" },
  pages  = [{
    icon: "🏆",
    properties: {
      "Angle name": "<angle name>",
      "Product":    "<Hoolest Mini | GABA Pouches | PEMF Mini Max>",
      "Persona":    "<Wire Lifter | Off Ramper | Sleep Struggler | HRV Hunter>",
      "Status":     "Scripting",
      "userDefined:URL": "<inspo link as given>"
    },
    content: "### Ad Inspo\n…\n\n### Full Script:\n…"
  }]
)
```

Don't pass `template_id` together with `content`. The template only provides the two headings, which
you write yourself.

Fetch the page back once. Check that the two headings are there verbatim, the tables rendered with
their coloured header rows, and the embed resolved. If something broke, fix that page, the one you
just created, and nothing else.

### 9. Report in chat

Keep it scannable:

1. **Link** to the Notion page, with product and persona, and whether the inspo link passed the
   public check.
2. **Why the inspo worked**, in one sentence.
3. **Structure map.** Inspo beat → our beat, one line each.
4. **Why this persona**, in one line.
5. **Claims gate.** Ten lines, pass or fixed (what changed).
6. **Flags.** Every "panic"; any held-back claim you were tempted by; site drift; the date of any price
   used; anything Mark has to confirm before shooting.

## What this skill does not do

- Write to the `Video Brief` database, assign an HPT number or generate filenames. Promotion to
  production is Mark's call, made by hand.
- Move a page past `Scripting`.
- Edit or delete any existing Notion page except the one created this run.
- Reuse the inspo's words, claims, proof or offer.
- Find or choose the inspo. The user always supplies the script and link.
- Guess the product, a price, or a missing line of the inspo script.
