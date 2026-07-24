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
| `index.html` | Δ splash. Static musing in the markup, JS swaps in a random one and cycles every 14s |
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
