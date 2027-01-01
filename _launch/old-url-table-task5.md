# Old URL check (owner brief Task 5), 1 January 2027

Every old address was tested live from GitHub's servers, following each
redirect one step at a time, on all four forms: `https://www.`, `http://www.`,
`https://` without www and `http://` without www. 584 addresses in all.

**Summary**

- All 73 old addresses end on the right live page with a 301. None is
  broken, none ends on a 404.
- 16 already take a single step on every form.
- 57 take 2 or 3 steps on at least one form, mostly without www. The cause
  is in Cloudflare, not the website: see the separate Cloudflare file.
- Live pages: without www, over http and with .html, every page takes one
  step. With a slash on the end, every page shows the 404 page.
- Canonical tags: all 58 indexable pages point to themselves as
  `https://www.fixmypcperth.com/...`, no .html, no end slash. Sitemap: the
  same 58 addresses, same format. Internal links: none use .html, an end
  slash, http, non-www or an old address. Nothing to fix on the site.

"Step" means one redirect. The goal is 1.

## Old addresses

| Old URL | Current result | Correct destination | Needs fixing |
|---|---|---|---|
| `fixmypcperth.com/blog` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips | No |
| `fixmypcperth.com/blog.html` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips | No |
| `fixmypcperth.com/blog/data-recovery-perth-guide` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/data-recovery-perth | No |
| `fixmypcperth.com/blog/data-recovery-perth-guide.html` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/data-recovery-perth | No |
| `fixmypcperth.com/blog/how-much-does-pc-repair-cost-perth` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/how-much-does-pc-repair-cost-perth | No |
| `fixmypcperth.com/blog/how-much-does-pc-repair-cost-perth.html` | Right page. www: 2 steps. No www: 2 steps. | https://www.fixmypcperth.com/tech-tips/how-much-does-pc-repair-cost-perth | Yes |
| `fixmypcperth.com/blog/how-to-fix-a-slow-computer` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/why-is-my-pc-so-slow | No |
| `fixmypcperth.com/blog/how-to-fix-a-slow-computer.html` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/why-is-my-pc-so-slow | No |
| `fixmypcperth.com/blog/how-to-tell-if-pc-has-virus` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/how-to-tell-if-pc-has-virus | No |
| `fixmypcperth.com/blog/how-to-tell-if-pc-has-virus.html` | Right page. www: 2 steps. No www: 2 steps. | https://www.fixmypcperth.com/tech-tips/how-to-tell-if-pc-has-virus | Yes |
| `fixmypcperth.com/blog/laptop-screen-replacement-physical-repairs` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/laptop-screen-replacement-physical-repairs | No |
| `fixmypcperth.com/blog/laptop-screen-replacement-physical-repairs.html` | Right page. www: 2 steps. No www: 2 steps. | https://www.fixmypcperth.com/tech-tips/laptop-screen-replacement-physical-repairs | Yes |
| `fixmypcperth.com/blog/signs-hard-drive-failing` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/signs-hard-drive-failing | No |
| `fixmypcperth.com/blog/signs-hard-drive-failing.html` | Right page. www: 2 steps. No www: 2 steps. | https://www.fixmypcperth.com/tech-tips/signs-hard-drive-failing | Yes |
| `fixmypcperth.com/blog/ssd-upgrade-perth-guide` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/ssd-upgrade-perth-guide | No |
| `fixmypcperth.com/blog/ssd-upgrade-perth-guide.html` | Right page. www: 2 steps. No www: 2 steps. | https://www.fixmypcperth.com/tech-tips/ssd-upgrade-perth-guide | Yes |
| `fixmypcperth.com/blog/why-is-my-pc-so-slow` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/tech-tips/why-is-my-pc-so-slow | No |
| `fixmypcperth.com/blog/why-is-my-pc-so-slow.html` | Right page. www: 2 steps. No www: 2 steps. | https://www.fixmypcperth.com/tech-tips/why-is-my-pc-so-slow | Yes |
| `fixmypcperth.com/business-it-support.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/business-it-support | Yes |
| `fixmypcperth.com/computer-backup-setup-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/data-recovery-perth#backup | Yes |
| `fixmypcperth.com/computer-backup-setup-perth.html` | Right page. www: 2 steps (https), 1 step (http). No www: 3 steps. | https://www.fixmypcperth.com/data-recovery-perth#backup | Yes |
| `fixmypcperth.com/computer-repair-armadale` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/armadale | Yes |
| `fixmypcperth.com/computer-repair-atwell` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/cockburn | Yes |
| `fixmypcperth.com/computer-repair-canning-vale` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/suburbs/canning-vale | No |
| `fixmypcperth.com/computer-repair-cockburn` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/cockburn | Yes |
| `fixmypcperth.com/computer-repair-gosnells` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/gosnells | Yes |
| `fixmypcperth.com/computer-repair-harrisdale` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/harrisdale | Yes |
| `fixmypcperth.com/computer-repair-jandakot` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/jandakot | Yes |
| `fixmypcperth.com/computer-repair-thornlie` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/thornlie | Yes |
| `fixmypcperth.com/computer-repair-willetton` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/willetton | Yes |
| `fixmypcperth.com/computer-wont-turn-on-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/computer-wont-turn-on-perth | Yes |
| `fixmypcperth.com/data-recovery-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/data-recovery-perth | Yes |
| `fixmypcperth.com/gaming-pc-build-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/gaming-pc-build-perth | Yes |
| `fixmypcperth.com/index.html` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/ | No |
| `fixmypcperth.com/industries/it-support-accountants-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-accountants-perth | Yes |
| `fixmypcperth.com/industries/it-support-allied-health-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-allied-health-perth | Yes |
| `fixmypcperth.com/industries/it-support-childcare-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-childcare-perth | Yes |
| `fixmypcperth.com/industries/it-support-legal-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-legal-perth | Yes |
| `fixmypcperth.com/industries/it-support-retail-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-retail-perth | Yes |
| `fixmypcperth.com/industries/it-support-trades-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-trades-perth | Yes |
| `fixmypcperth.com/it-support-accountants-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-accountants-perth | Yes |
| `fixmypcperth.com/it-support-allied-health-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-allied-health-perth | Yes |
| `fixmypcperth.com/it-support-childcare-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-childcare-perth | Yes |
| `fixmypcperth.com/it-support-hospitality-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-hospitality-perth | Yes |
| `fixmypcperth.com/it-support-legal-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-legal-perth | Yes |
| `fixmypcperth.com/it-support-real-estate-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-real-estate-perth | Yes |
| `fixmypcperth.com/it-support-retail-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-retail-perth | Yes |
| `fixmypcperth.com/it-support-trades-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/it-support-trades-perth | Yes |
| `fixmypcperth.com/laptop-battery-replacement-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/laptop-repair-perth#battery | Yes |
| `fixmypcperth.com/laptop-battery-replacement-perth.html` | Right page. www: 2 steps (https), 1 step (http). No www: 3 steps. | https://www.fixmypcperth.com/laptop-repair-perth#battery | Yes |
| `fixmypcperth.com/laptop-repair-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/laptop-repair-perth | Yes |
| `fixmypcperth.com/pricing.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/pricing | Yes |
| `fixmypcperth.com/quiz` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/pc-health-check-perth | No |
| `fixmypcperth.com/quiz.html` | Right page. www: 1 step. No www: 1 step. | https://www.fixmypcperth.com/pc-health-check-perth | No |
| `fixmypcperth.com/quote-request.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/quote-request | Yes |
| `fixmypcperth.com/reviews.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/reviews | Yes |
| `fixmypcperth.com/slow-computer-repair-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/slow-computer-repair-perth | Yes |
| `fixmypcperth.com/ssd-upgrade-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/computer-upgrades-perth | Yes |
| `fixmypcperth.com/ssd-upgrade-perth.html` | Right page. www: 2 steps (https), 1 step (http). No www: 3 steps. | https://www.fixmypcperth.com/computer-upgrades-perth | Yes |
| `fixmypcperth.com/suburbs/canning-vale.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/canning-vale | Yes |
| `fixmypcperth.com/suburbs/cannington.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/cannington | Yes |
| `fixmypcperth.com/suburbs/cockburn.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/cockburn | Yes |
| `fixmypcperth.com/suburbs/harrisdale.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/harrisdale | Yes |
| `fixmypcperth.com/suburbs/huntingdale.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/huntingdale | Yes |
| `fixmypcperth.com/suburbs/jandakot.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/jandakot | Yes |
| `fixmypcperth.com/suburbs/thornlie.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/thornlie | Yes |
| `fixmypcperth.com/suburbs/willetton.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/suburbs/willetton | Yes |
| `fixmypcperth.com/terms.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/terms | Yes |
| `fixmypcperth.com/virus-removal-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/virus-removal-perth | Yes |
| `fixmypcperth.com/windows-11-upgrade-perth` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/windows-reinstall-perth | Yes |
| `fixmypcperth.com/windows-11-upgrade-perth.html` | Right page. www: 2 steps (https), 1 step (http). No www: 3 steps. | https://www.fixmypcperth.com/windows-reinstall-perth | Yes |
| `fixmypcperth.com/windows-reinstall-perth.html` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/windows-reinstall-perth | Yes |
| `fixmypcperth.com/index` | Right page. www: 1 step. No www: 2 steps. | https://www.fixmypcperth.com/ | Yes |

## Live pages in other forms

| Form | Current result | Correct destination | Needs fixing |
|---|---|---|---|
| Any page without www (http or https), e.g. `fixmypcperth.com/pricing` | 1 step | Same page on `https://www.` | No |
| Any page on `http://www.` | 1 step | Same page on `https://www.` | No |
| Any page with .html on `https://www.`, e.g. `/tech-tips/laptop-screen-flickering.html` | 1 step | Same page without .html | No |
| Any page with .html without www or on http | 2 steps (www or https first, then .html removed) | Same page on `https://www.`, no .html | Yes (Cloudflare Rule A) |
| Any page with a slash on the end, e.g. `/laptop-repair-perth/` (57 pages) | 404 page | Same page without the slash | Yes (Cloudflare Rule B) |
