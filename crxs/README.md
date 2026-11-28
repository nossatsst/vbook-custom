# CRXS — blocked discovery

Not an installable extension. The full canonical novel template was copied first, then removed because no real detail/TOC/chapter chain could be discovered.

On 2026-11-28, one ordinary request to `https://crxs.me/` returned **HTTP 403**, `Server: cloudflare`, and a Cloudflare challenge/CAPTCHA page (5,657 bytes). Discovery stopped: no bypass, alternate host guessing, site-JavaScript execution, or invented selectors/routes.

Local evidence was retained as temporary `headers.txt` and `body.html` files. Downloaded payloads and local machine paths are not included in this repository or package.

There is deliberately no `plugin.json`, icon, cover, or runnable source. Author/status/catalog data remain unknown. This site is **not device-tested**; no build/install was attempted. Resume only with an accessible official public response and a verified reading chain.

Offline guard test: `node --test tests/crxs.test.js` from the repository root. It checks that no fabricated package is exposed; it does not test website functionality.
