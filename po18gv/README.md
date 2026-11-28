# PO18GV (NSFW)

Standalone VBook novel source for `https://www.po18gv.vip`. Adult catalog: manifest and detail results set `nsfw: true`. Started from the complete canonical `templates/novel` scaffold; unsupported `page`, `explore`, `similar`, and `comments` scripts were removed.

## Supported

- Detail: `/book/{id}/`; exact website `og:novel:book_name`, `og:novel:author`, and `og:novel:status` metadata. Description is `#bookIntro`; only observed metadata image URLs are returned, never guessed paths.
- TOC: last `.panel-chapterlist dd a[href]` (the first list is a reverse-ordered recent-chapter widget). No separate TOC pagination observed.
- Public chapters: `/book/{id}/{chapter}.html`, `#htmlContent`, `.readTitle`; no site-JavaScript execution, auth/CAPTCHA/paywall bypass.
- Home and genres: live `/list/` category headings, 12 entries observed; each opens `list.js`.
- Category lists: `.book-coverlist .caption h4 a`, author `.caption small`, `img[src]`; `.pagination .next` is an absolute string cursor validated to remain in the same category.
- Search: GBK-encoded POST form to `/modules/article/search.php` (`searchkey`, `page`). `gbk.js` is a local CP936/GBK table generated from Python's standard-library codec, not website code. Unrepresentable characters produce a clear error. Page tokens are strings (`"2"`, `"3"`); `""` ends paging.

All HTML is explicitly decoded as GBK. Shared config restricts requests to the exact official `www.po18gv.vip` host and observed route families; covers are accepted only from the observed `img.po18gv.vip/image/` metadata. Arbitrary DOMAIN overrides are not accepted. One fetch thread and 1,600 ms delay are configured.

## Live discovery — 2026-11-28

Only structural metadata is recorded here, not story titles/excerpts.

| Input chain | Observed result |
| --- | --- |
| `detail.js("https://www.po18gv.vip/book/125905/")` | HTTP 200; author/status metadata present; status `连载中` |
| `toc.js(detail.url)` | 17 ordered full-list chapters |
| `chap.js("https://www.po18gv.vip/book/125905/30233680.html")` | HTTP 200; `#htmlContent` has 2,251 text characters |
| `genre.js()` / `home.js()` | `/list/` has 12 categories |
| `list.js("https://www.po18gv.vip/list/1.html", "")` | 30 books; next `https://www.po18gv.vip/list/1/2.html` |
| `list.js(same input, previous next)` | 30 books; next `https://www.po18gv.vip/list/1/3.html` |
| `search.js("重生", "")` | POST `searchkey=%D6%D8%C9%FA&page=1`: 30 books; next `"2"`; first detail ID 77242 |
| `search.js("重生", "2")` | POST same endpoint, `page=2`: 30 different-page books; next `"3"`; first detail ID 124745 |
| `search.js("不存在vbook987654", "")` | POST `searchkey=%B2%BB%B4%E6%D4%DAvbook987654`: zero books, no next |

The form endpoint was read as text from the homepage-linked `/novel/js/book.js`, never executed. Its GET search produced stale unrelated empty pagination for both UTF-8 and GBK queries; UTF-8 POST also returned empty. Native GBK POST and POST-only page 2 were verified instead. Discovery used 15 PO18GV requests (including those encoding/method checks), spaced at least 1.6 seconds, each payload in a separate new empty temporary directory; no genre sweep.

Temporary evidence was retained separately for the detail, chapter, category index, category pages 1/2, Chinese search pages 1/2 and empty search. Downloaded HTML and local machine paths are not published or packaged.

## Device verification and installation — 2026-11-28

**29 runtime cases passed on Xiaomi Redmi K30** through the canonical VBook CLI: detail, 17-entry full TOC, first/last public chapters, GBK Chinese search pages 1/2, genuine empty search, 12 home categories and every category's first page, category page 2, genre routing, detail-genre navigation and invalid/foreign inputs.

Six source comparisons passed: complete TOC order/names, visible first-chapter text and all 72 line breaks, two category pages and two search pages. The first chapter retained 2,179 non-whitespace visible characters. Cover bytes were verified with the book Referer: HTTP 200, JPEG 195×275, 21,352 bytes.

- [plugin.zip](plugin.zip): **59,784 bytes**, manifest v1 plus 9 JavaScript files.
- ZIP CRC, exact 10-file inventory and every file's bytes match local source.
- SHA-256: `6f375e51becb15f57e2f6a1b285c1a0641edcba74879117d88becde0aa115900`.
- Installed to **Xiaomi Redmi K30**; CLI confirmed **`[install] OK code=200`**. Direct application UI interaction after installation has not been observed.

Run `node --test tests/po18gv.test.js` for 12 local pure/selector-mock tests; these do not replace device tests. No genuine icon was established, so none is supplied. Completed books, long TOCs and terminal search pages beyond the tested no-results case remain unverified. NSFW visibility may need enabling in VBook.
