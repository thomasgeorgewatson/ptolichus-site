# ptolichus.com — setup runbook

Starting state (verified 2026-07-23):

| Thing | Was |
|---|---|
| DNS / registrar | Squarespace Domains (inherited from the Google Domains sale — NS still read `ns-cloud-*.googledomains.com`) |
| Apex | 302 domain forward → `ptolichus.wordpress.com` |
| MX | none — no email on the domain |
| TXT | none — no SPF/DKIM/DMARC |

Inbound links point here from the [YouTube channel](https://www.youtube.com/channel/UCRIpL4CBBHoIC3rx13G2chw)
and [@ptolichus](https://x.com/ptolichus), so the apex has to serve a real page —
it can't become a tools host.

---

## 1. Move DNS to Cloudflare

Cloudflare is the hinge: it's what makes the free catch-all email work.

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. **Add a site** → `ptolichus.com` → Free plan. It scans and imports existing records.
3. It gives you two nameservers, e.g. `xxx.ns.cloudflare.com`.
4. In **Squarespace → Domains → ptolichus.com → DNS → Nameservers**, switch from
   Squarespace/Google defaults to Cloudflare's two. Propagation is usually minutes.
5. **Delete the WordPress domain forward** in Squarespace while you're in there, or it
   will fight the new records.

Verify:

```bash
dig +short ptolichus.com NS
```

Should return the two `*.ns.cloudflare.com` names, not `googledomains.com`.

---

## 2. Email — Cloudflare Email Routing (free, catch-all)

In Cloudflare → **Email** → **Email Routing** → Get started.

1. Click **Add records automatically** — it writes the MX + SPF for you.
2. **Destination address:** `thomaswatson32@gmail.com`. Cloudflare sends a
   verification email; click the link in it before routing will work.
3. **Routing rules → Catch-all address → Action: Send to → your Gmail → Enable.**

That's the whole trick. Every address at the domain now works without being created:

| You hand out | Lands in |
|---|---|
| `me@ptolichus.com` | Gmail |
| `amex@ptolichus.com` | Gmail |
| `zonda@ptolichus.com` | Gmail |

When one of them starts getting spam you know exactly who sold you out — kill that
one alias, everything else is untouched.

**Known limitation:** this is receive-only. Replies still go out as your Gmail
address. To *send* as `me@ptolichus.com` you need an SMTP relay wired into Gmail's
"Send mail as" (Resend or Brevo both have free tiers). Worth doing only once you
actually give the address to a human.

Verify:

```bash
dig +short ptolichus.com MX && dig +short ptolichus.com TXT
```

Should show three `*.mx.cloudflare.net` hosts and a `v=spf1 include:_spf.mx.cloudflare.net ~all`.

---

## 3. Publish the splash page

Mirrors how `tgwatson-site` already works, so nothing new to learn.

1. New **public** GitHub repo, e.g. `ptolichus-site`. (Pages on the Free plan only serves
   from public repos — private-repo Pages needs Pro. `tgwatson-site` is public for the
   same reason.)
2. From this folder:

```bash
git init && git add -A && git commit -m "ptolichus.com splash" && git branch -M main
```

3. Add the remote and push (swap in your repo URL):

```bash
git remote add origin https://github.com/thomasgeorgewatson/ptolichus-site.git && git push -u origin main
```

4. **Settings → Pages → Source: main / root.** The `CNAME` file in this folder
   already claims `ptolichus.com`, so Pages picks it up.
5. Back in Cloudflare DNS, add these — **set every one to "DNS only" (grey cloud),
   not proxied**, or GitHub's cert issuance fails:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `thomasgeorgewatson.github.io` |

6. In GitHub Pages settings, tick **Enforce HTTPS** once the cert issues (can take
   a few minutes to an hour).

> Alternative: **Cloudflare Pages** instead of GitHub Pages skips step 5 entirely —
> it wires its own DNS. Slightly simpler, but a second deploy pipeline to remember.
> GitHub Pages is recommended purely because you already run one.

---

## 4. Adding a musing

`musings.json` is the single source of truth. Add an entry to `musings`, then:

```bash
node scripts/build-musings.js
```

That regenerates `musings/index.html` with the content baked in (so it's crawlable
and works with JS off). The splash footer reads the same JSON at runtime and cycles
only entries **≤ 120 characters** — longer ones live on `/musings` and are skipped
on the splash so they don't swamp it. `\n` in a musing renders as a real line break
in both places.

---

## 5. Private tools → subdomain (later)

`penny-5e8b2d/` and `tracker-bbd24e/` currently live under `tgwatson.com`, your public
résumé domain. They'd sit better on `tools.ptolichus.com` — the persona domain is
already semi-anonymous, so it's a cleaner home for the fleet (penny-tracker,
macro-tracker, swing-scanner, reverse-split-arb, strategy-search, niche-ideas)
behind one index.

Not started — the apex splash and email come first.
