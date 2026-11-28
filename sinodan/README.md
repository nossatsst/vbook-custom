# Sinodan standalone VBook source

Public HTML adapter for **https://www.sinodan.link**. Type: `novel`; adult catalog flag: `nsfw: true`. Created from the complete canonical novel template, then reduced to observed features. No other extension is loaded.

## Chapter-list fix v2 — 2026-11-28

**Version 2 has been built and installed on Xiaomi Redmi K30**, with CLI confirmation `[install] OK code=200`. The current ZIP matches v2 source. Direct UI verification after installation has not been observed.

- [plugin.zip](plugin.zip): **6,532 bytes**, manifest v2 and 8 JavaScript files.
- ZIP CRC, exact 9-file inventory and every file's bytes match local source.
- SHA-256: `3a22b4a49ca1342ce52ed1c561e4e3556f89f76e443b8ee68f5a3948fcdd72f7`.

Cause: v1 required the one-page statistics text `共 1 页/M条记录`. Longer books instead expose a page selector with actual URLs `/list/<book>_<total-chapters>_<page>.html`. This caused an error before any chapters could be returned.

- Added `page.js` to return all actual selector URLs in order; one-page books still return their original absolute book URL.
- `toc.js` now accepts verified TOC-page routes, selects the last ordered chapter widget and checks book identity, declared total, contiguous page options, current-page marker and exact page size (30 entries, with a smaller final page).
- No guessed continuation URLs, cross-book/foreign-host paging, incomplete/duplicate chapter entries or silent truncation.
- **44 runtime checks passed on Xiaomi Redmi K30**, including 11 direct page-source comparisons: books `19936` (3 chapters, one page), `3325` (22, one page), `24318` (48, two pages: 30+18), and `25027` (190, seven pages: 30×6+10). All names/URLs/order matched their source widgets, each complete combined list had unique chapter URLs, and first/last chapters of all four books loaded.
- Home, catalog, Chinese search and invalid page/host inputs also passed. Temporary diagnostic/verification scripts were removed.
- 14 Sinodan helper groups passed, one optional saved-live-fixture group skipped. Entire local suite: 108 passed, zero failures, two optional fixture groups skipped, one TODO for blocked Cool18.
- User approved build/install; v2 installed successfully. No direct UI verification of the updated chapter list yet.

## Retained files and contracts

| File | Contract |
| --- | --- |
| `src/home.js` | `execute()` → one catalog tab, dynamically referencing `list.js` |
| `src/list.js` | `execute(input, page)` → catalog items and absolute next-URL **string** |
| `src/search.js` | `execute(query, page)` → search items and absolute next-URL **string**; `""` ends paging |
| `src/detail.js` | `execute(bookUrl)` → novel metadata, canonical URL, `nsfw: true` |
| `src/page.js` | `execute(bookUrl)` → all actual absolute TOC page URLs, or the original URL for a one-page book |
| `src/toc.js` | `execute(tocPageUrl)` → the complete ordered chapter list of that page, with expected-count validation |
| `src/chap.js` | `execute(chapterUrl)` → `#nr1` inner HTML; second return value is `h1.page-title` |
| `src/config.js` | Shared direct import; official URL validation, checked HTTP reads, list parsing and pagination helpers; not a settings script |

Manifest declarations: `home`, `search`, `detail`, `page`, `toc`, `chap`. The only dynamically referenced runnable script is `list.js`. Every import is a literal direct `load('config.js')`; no recursive imports.

## Verified endpoints and ready-to-test inputs

Discovery made 12 sequential requests, with at least 1.6 seconds after each response, on 2026-11-28. All returned HTTP 200. No page JavaScript was executed; no image, tracking script, mirror, login or paid endpoint was fetched. Only counts, IDs and structural metadata were inspected/output.

| Operation | Exact observed input | Result |
| --- | --- | --- |
| Homepage | `https://www.sinodan.link/` | Public catalog, category links and search form |
| List first page | `list.js("/book/index.html", "")` | 30 items; next `https://www.sinodan.link/book/17485_2.html` |
| List second page | `list.js("/book/index.html", "https://www.sinodan.link/book/17485_2.html")` | 30 items; next `/book/17485_3.html` on the same official host |
| Search | `search.js("三国", "")` | 11 items; terminal empty token |
| Search first page | `search.js("三", "")` | 20 items; next `https://www.sinodan.link/search_top_%C8%FD_272_2.html` |
| Search second page | `search.js("三", "https://www.sinodan.link/search_top_%C8%FD_272_2.html")` | 20 different items; next `/search_top_%C8%FD_272_3.html` on the same host |
| Empty search | `search.js("西游记", "")` | Zero items; terminal empty token |
| Detail / TOC | `https://www.sinodan.link/list/19936.html` | Metadata and 3 ordered chapters |
| Larger TOCs | `/list/3325.html`, `/list/8466.html` | 22 and 19 ordered chapters, respectively; both single-page |
| Chapter | `https://www.sinodan.link/view/767265.html` | Server-rendered `#nr1`; 6,932 text characters without whitespace in structural inspection, 186 `<br>` elements |
| General category probe | `/class/8.html` | Reachable; intentionally not exposed because category pagination was not verified |

First search request uses the actual homepage form: `POST https://www.sinodan.link/wap.php?action=search`, with explicit UTF-8 form body `objectType=2&wd=<encodeURIComponent(query)>` and form Content-Type/Referer headers. The device's object-body request returned a 12-character non-result response; the explicit form string returned the correct 11-row Chinese results, and all runtime checks passed after this fix. Subsequent requests GET the emitted link verbatim. The site emits GBK-percent-encoded search paths even though the HTML is UTF-8; decoding/re-encoding these continuation tokens would break Chinese paging.

Lists use `.book-all-list li` / `a.name[href]`; paging uses `.pagelistbox strong` and the observed next numbered anchor. The TOC uses the **last** `.chapter-list`, not the reverse-order recent-update widget. It validates each page's extracted count against one-page text statistics or the actual multipage selector's total, page number and observed 30-entry page size before returning chapters.

## Original v1 verification and old package — 2026-11-28

**18 runtime cases passed on Xiaomi Redmi K30**: metadata, 3-entry full TOC and all three public chapters, a second 22-entry TOC, terminal/paged/empty Chinese searches, catalog pages 1/2, home navigation and invalid inputs.

Seven source comparisons passed: full TOC names/order, all 94 nonempty visible lines of the first chapter (6,931 normalized characters), two catalog pages and three search pages. jsoup added formatting-only empty BRs around the site's malformed trailing CENTER node; all nonempty visible lines matched exactly, with no visible content loss.

- Historical v1 ZIP: **5,783 bytes**, manifest v1 and 7 JavaScript files; replaced by v2 at the current [plugin.zip](plugin.zip) path.
- At the original v1 build, ZIP CRC, exact 8-file inventory and each file's bytes matched v1 source.
- Historical v1 SHA-256: `513591dd550894827b71b6f2d3463c58896410642c7bf6e7c2c5b89ca8fd89e0`.
- Installed to **Xiaomi Redmi K30**, CLI confirmed **`[install] OK code=200`**. Direct UI reading after install has not been observed.

## Boundaries and limitations

- Local structural DOM-shim tests supplement, but do not replace, the actual device tests above.
- No bypass of age confirmation, CAPTCHA, login, payment or other access control. HTTP failures, redirects, absent body markers and unsupported URLs return errors.
- Only exact `www.sinodan.link` is supported; HTTP/protocol-relative incoming URLs normalize to HTTPS. Foreign hosts, credentials, ports, arbitrary queries/fragments, path traversal and unrelated routes are rejected. No mirrors are configured. `DOMAIN` cannot introduce arbitrary hosts.
- Only verified catalog paths `/book/index.html` and `/book/17485_N.html` are accepted by `list.js`. Search and catalog scripts have separate input contracts.
- v2 supports observed one-page and multipage TOCs through `page.js` → `toc.js`. Missing/inconsistent statistics, wrong page markers or unexpected per-page counts return an error rather than a silently incomplete list. The detail preview may show the first page until “view all” is selected; VBook's full chapter list uses every page.
- No genre/explore/recommendation/comment scripts or unverified APIs. No generic site-default cover is presented as a book cover; no fabricated icon/cover is included. Rechecked on 2026-11-28: detail and eight recommendations reuse `/images/jipin-default.jpg`, while all 30 catalog rows have no images. The other assets are a logo/tracking image, not book-specific covers.
- Sanitization removes scripts/styles/forms/embedded executable nodes from the selected body. The source is read-only. Runtime request settings are one download thread with a 1,600 ms minimum delay.

## Local helper tests

From the workspace, run `node --test tests/sinodan.test.js`. Requires Node.js and Python with `beautifulsoup4`; Python is launched with `-I`. The tests make **no network requests** and print no catalog titles or chapter excerpts. Set `PYTHON` if a different interpreter is required.

Fourteen synthetic helper/contract groups run by default; an additional saved-live-evidence group is skipped unless `SINODAN_FIXTURES` is a JSON object mapping these labels to download directories containing `payload.html`:

`catalog`, `catalog2`, `search`, `searchMany`, `search2`, `detail`, `chapter`, `larger`, `zero`.

The original 10 v1 groups passed against the saved responses; the v2 run passed 14 helper groups with the optional saved-evidence group skipped. Payloads remain in separate temporary directories outside this source and are not packaged. The handoff report supplies their exact paths for the parent’s comparison. The tests check complete-body equality, list/search counts and continuation tokens, TOC ordering/count integrity, HTTP-before-parse, rejected hosts/routes, direct imports and manifest consistency; synthetic samples are explicitly labeled and do not replace the saved live checks.
