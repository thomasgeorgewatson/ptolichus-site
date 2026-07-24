#!/usr/bin/env node
// Generates musings/index.html from musings.json.
// Re-run after editing musings.json:  node scripts/build-musings.js

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'musings.json'), 'utf8'));

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const year = (d) => (d || '').slice(0, 4);

const entry = (m) => `      <li class="musing">
        <p>${esc(m.text)}</p>
        <span class="when">${esc(year(m.date))}</span>
      </li>`;

const borrowed = (b) => `      <li class="musing borrowed">
        <p>${esc(b.text)}</p>
        <span class="when">${esc(b.source)}</span>
      </li>`;

const musings = data.musings.map(entry).join('\n');
const others = data.borrowed.map(borrowed).join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Musings &middot; ptolichus</title>
  <meta name="description" content="Collected thoughts.">
  <meta name="theme-color" content="#08080a">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ptolichus">
  <meta property="og:title" content="Musings &middot; ptolichus">
  <meta property="og:description" content="Collected thoughts.">
  <meta property="og:url" content="https://ptolichus.com/musings/">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:site" content="@ptolichus">

  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%2308080a'/%3E%3Ctext x='16' y='24' font-family='Georgia,serif' font-size='22' fill='%23e6e4e0' text-anchor='middle'%3E%CE%94%3C/text%3E%3C/svg%3E">

  <style>
    :root {
      --bg:      #08080a;
      --ink:     #e6e4e0;
      --muted:   #6f6d69;
      --whisper: #57555e;
      --dim:     #35343a;
    }

    *, *::before, *::after { box-sizing: border-box; }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: ui-sans-serif, -apple-system, "Helvetica Neue", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      padding: 5rem 1.5rem 7rem;
      animation: rise 1.4s cubic-bezier(.2,.7,.3,1) both;
    }

    .wrap { max-width: 34rem; margin: 0 auto; }

    .home {
      display: block;
      text-align: center;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 2.25rem;
      line-height: 1;
      color: var(--ink);
      text-decoration: none;
      opacity: .85;
      transition: opacity .4s ease;
    }
    .home:hover, .home:focus-visible { opacity: 1; outline: none; }

    h1 {
      margin: 2.5rem 0 0;
      text-align: center;
      font-size: .72rem;
      font-weight: 400;
      text-transform: uppercase;
      letter-spacing: .42em;
      text-indent: .42em;
      color: var(--muted);
    }

    .rule { width: 3rem; height: 1px; background: var(--dim); margin: 3rem auto 0; }

    ul { list-style: none; margin: 0; padding: 0; }

    .musing { margin: 4rem 0; text-align: center; }

    .musing p {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: clamp(1.02rem, 2.9vw, 1.18rem);
      line-height: 1.62;
      white-space: pre-line;
      color: var(--ink);
    }

    .musing.borrowed p { font-style: italic; color: var(--muted); }

    .when {
      display: block;
      margin-top: 1.1rem;
      font-size: .62rem;
      letter-spacing: .3em;
      text-indent: .3em;
      text-transform: uppercase;
      color: var(--whisper);
    }

    .section-label {
      margin: 6rem 0 0;
      text-align: center;
      font-size: .62rem;
      letter-spacing: .38em;
      text-indent: .38em;
      text-transform: uppercase;
      color: var(--whisper);
    }

    @keyframes rise {
      from { opacity: 0; transform: translateY(.7rem); }
      to   { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) { body { animation: none; } }
  </style>
</head>
<body>
  <div class="wrap">
    <a class="home" href="/" aria-label="ptolichus — home">&#916;</a>
    <h1>Musings</h1>
    <div class="rule"></div>

    <ul>
${musings}
    </ul>

    <p class="section-label">Borrowed</p>
    <ul>
${others}
    </ul>
  </div>
</body>
</html>
`;

fs.mkdirSync(path.join(root, 'musings'), { recursive: true });
fs.writeFileSync(path.join(root, 'musings', 'index.html'), html);
console.log(`wrote musings/index.html — ${data.musings.length} musings, ${data.borrowed.length} borrowed`);
