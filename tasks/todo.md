# ptolichus.com — build log

## Plan

- [x] Audit what the domain actually does today (DNS, MX, forwarding)
- [x] Decide email approach — Cloudflare Email Routing (free, catch-all)
- [x] Decide apex page — minimal Δ splash (YouTube + X link here, so it can't be a tools host)
- [x] Build the splash
- [x] Harvest @ptolichus writing and digest the voice
- [x] Weave musings into the site (rotating footer + `/musings`)
- [x] Write the DNS/email runbook (`SETUP.md`) — Thomas executes, account access needed
- [ ] **Thomas:** move nameservers to Cloudflare, enable Email Routing, push to GitHub Pages
- [ ] Later: move private trackers off `tgwatson.com` → `tools.ptolichus.com`

## What was found

`ptolichus.com` was a bare 302 forward to `ptolichus.wordpress.com` (one post, Oct 2024).
Registrar/DNS is Squarespace, inherited from the Google Domains sale — nameservers still
read `ns-cloud-*.googledomains.com`. **No MX, no SPF/DKIM/DMARC.** The only job it had was
handing traffic and ad impressions to Automattic.

The domain is *not* spare: the [YouTube channel](https://www.youtube.com/channel/UCRIpL4CBBHoIC3rx13G2chw)
and [@ptolichus](https://x.com/ptolichus) both link to it. That's why the apex is a real
landing page and the private tools go to a subdomain instead.

## What was built

| File | Purpose |
|---|---|
| `index.html` | The lake (see below). Δ splash + reflection + rotating musing |
| `musings/index.html` | Generated. Full collection, content baked in |
| `musings.json` | Single source of truth — 22 own-voice musings, 3 attributed borrowings |
| `scripts/build-musings.js` | Regenerates the musings page. Zero deps |
| `SETUP.md` | Cloudflare + Pages runbook |

## Corpus

80 posts harvested from `from:ptolichus` search (the profile timeline only renders 9 —
search reaches the rest). Nov 2021 → May 2025.

Style: stacked short lines instead of paragraphs; setup → reversal on the last line; flat
declaratives with no hedging; mirror constructions ("Your mind, the clay / Your body, the
sculptor"); sensory metaphor for abstract virtue. Median aphorism under 15 words.

The corpus was curated down to the aphorisms. Selection reasoning is kept out of the repo
in `editorial-notes.local.md` (gitignored) — it's working material, not something to
publish next to the writing.

## Verification

- Served over `python3 -m http.server`, not `file://` — the runtime `fetch('/musings.json')`
  needed a real origin to be exercised at all.
- Confirmed the footer draws from the pool (`footerIsFromPool: true`), that reloads pick
  different musings, and that 9 over-length entries are correctly excluded from the splash
  (13 of 22 in pool, longest 99 chars).
- Confirmed `white-space: pre-line` renders his line breaks as real breaks in both places.
- Checked desktop + mobile (375×812). No horizontal overflow; footer unpins under 34rem
  height so it can't collide with the mark.
- Contrast: `--dim` (#35343a on #08080a) is ~1.6:1 — unreadable. Caught it twice (footer
  quote, then the year markers) and restricted `--dim` to hairlines only; all text now uses
  `--whisper` or lighter. Verified only `.rule` still references it.

## Residual concerns

- **Nothing is live yet.** Every DNS/account step in `SETUP.md` needs Thomas — creating the
  Cloudflare account and changing nameservers require credentials.
- **Email is receive-only.** Cloudflare Email Routing forwards but can't send; replies still
  come from Gmail until an SMTP relay is wired into "Send mail as".
- **Search capped at 80 posts.** Probably his whole public output, but X's search index may
  be truncating; replies were not swept.
- No `og:image`, so shared links render a bare card. Wants a 1200×630 Δ if it matters.
- `/musings` is generated — edits belong in `musings.json`, not the HTML, or they'll be
  overwritten on the next build.


## The lake (2026-07-24)

Concept art-directed by Fable, built and tuned here. The page is black water:
everything above the hairline rule is fixed and real, and below it hangs the mark's
reflection as ∇. **One rule governs it — the world above the line never moves, only
its image does.** Δ inverted is ∇: delta is change, nabla is the gradient. That rule
is the concept; if the above-world is ever allowed to move (parallax, cursor tilt),
it demotes to a nice effect.

- **STILL** — pure-CSS mirror, zero JS. Also exactly what `prefers-reduced-motion`
  and no-JS visitors get. Not a fallback; the composed still is the point.
- **WAKE** — 1D damped-wave heightfield (~320 columns) displacing vertical slices of
  a pre-rendered mirror. Two incommensurate swells (9s / 13s) so it never visibly
  loops; a cursor wake that only works below the waterline; and a crossing every
  45–70s (first seeded at 8s so phones get one guaranteed sighting).

### Tuning constants that matter

The reflection lives in a narrow opacity window — below ~0.10 it vanishes on cheap
LCDs, above ~0.20 it reads as a car-ad novelty. It sits at **0.15**, and the CSS
mirror and canvas must carry the *same* value or the crossfade pops.

### Bugs found in build, and their causes

1. **Reflection rendered at 2× intended alpha** (measured 0.310 vs 0.17). The 1px
   anti-seam overlap made adjacent slices composite over each other:
   0.17 + 0.17·0.83 = 0.31. Fix: build the rippled surface opaque in an offscreen
   buffer, composite **once** at the target alpha. Now measures 0.149.
2. **Specular glitter landed on empty black** — light glinting off nothing, reading
   as dust. Fix: per-column reflectivity sampled from the source at build time; a
   column with nothing in it cannot glint.
3. **A background tab painted nothing** — rAF never fires while hidden, so the canvas
   stayed blank. Fix: draw one frame synchronously in `start()`.
4. **Nav landed inside the reflection.** The mirrored mark hangs ~0.88 of its own
   height below the waterline, so the gap must scale with `--mark-size`, not sit at
   a fixed rem.

### Verification

0.30ms/frame (56× under the 60fps budget), no console errors, mobile 390×844 clean
with no overflow, and the ∇ does not shift between STILL and WAKE — the crossfade
mismatch was the top-flagged risk. Confirmed live on https://ptolichus.com.
