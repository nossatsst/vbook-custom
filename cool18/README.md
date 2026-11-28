# Cool18 — blocked before adapter creation

Requested source: **https://www.cool18.com/**.

A single unauthenticated GET on 2026-11-28 returned **HTTP 200**, `text/html; charset=UTF-8`, **1,430 bytes**. The response is an explicit adult-age confirmation page, not a catalog. Its only two anchors are:

- Entry confirmation: `index.php?isok=true`
- Exit: `https://www.vava8.com`

The confirmation was **not followed**. No cookies were manufactured, no alternate routes were probed, and no downloaded JavaScript was executed. The inspected response was retained separately as a temporary `payload.html` with `request.json` beside it; local machine paths and downloaded payloads are not published.

Consequently no list, detail, catalog, chapter, thread, Chinese-search or paging contract could be verified. The site’s suitable VBook type is **unconfirmed**. If later accessible public evidence establishes a forum model, a read-only `forum` adapter (`posts`, not novel `detail`/`toc`/`chap`) would change the user-facing scope and should be reported before implementation.

There is deliberately **no `plugin.json`, `src/`, icon or ZIP** here. This README records a concrete blocker, not a placeholder adapter. No phone/runtime/build/install check is possible for a nonexistent adapter. An eventual adult-catalog adapter must set `nsfw: true`.

`node --test tests/cool18.test.js` checks the blocker record and absence of a misleading package; its adapter acceptance case remains TODO. Optional `COOL18_GATE_FIXTURE` can point to the saved `payload.html` to verify the structural gate evidence locally, without a network request. Python with `beautifulsoup4` is required only for that optional check and is launched with `-I`.
