# Cloudflare changes for old URLs (owner brief Task 5)

Written 1 January 2027 from a live test of every old address. Nothing here
changes the website files. These are settings in the Cloudflare dashboard.

## Why

Every old address already ends on the right page. The problem is the number
of steps. Cloudflare always runs its one-off **Redirect Rules** before the
**Bulk Redirects** list. So the rule that adds "www" and the rule that removes
".html" step in first, and the list only gets the second step:

- `fixmypcperth.com/computer-repair-armadale` goes to
  `www.fixmypcperth.com/computer-repair-armadale` first, then to
  `/suburbs/armadale`. That is 2 redirects, where there should be 1.
- `www.fixmypcperth.com/ssd-upgrade-perth.html` has ".html" removed first,
  then goes to `/computer-upgrades-perth`. Without www it takes 3.
- `/blog/signs-hard-drive-failing.html` goes to
  `/tech-tips/signs-hard-drive-failing.html` first (an older /blog rule keeps
  the .html), and only then has the .html removed.
- Live pages with a slash on the end (`/laptop-repair-perth/`) show the
  404 page.

The fix: three new Redirect Rules that do the www, ".html" and end-slash
clean-up in one step, and that step aside for every old address so the bulk
list can send it straight to its page. Plus one extra row in the bulk list.

## Before you start

Take a screenshot of Rules > Redirect Rules (the list of rules) so the
current setup can be put back if needed.

## Step 1. Add one row to the bulk list

Rules > Redirect Rules > **Bulk Redirects** > Edit lists >
`fixmypcperth_launch` > **Add URL redirect**.

- Source URL: `fixmypcperth.com/blog/`
- Target URL: `https://www.fixmypcperth.com/tech-tips`
- Status: 301
- Edit parameters: Preserve query string **on**, Include subdomains **on**,
  Subpath matching **off**, Preserve path suffix **off**

Save. (This keeps `/blog/` working once the old /blog rule is switched off in
Step 3.)

## Step 2. Create three Redirect Rules

Rules > **Redirect Rules** > Create rule. For each rule below:

1. Type the rule name.
2. Under "If incoming requests match", pick **Custom filter expression**,
   click **Edit expression** and paste the expression.
3. Under "Then", URL redirect, Type **Dynamic**, paste the target expression.
4. Status code **301**. Tick **Preserve query string**.
5. Place at: **First**. Deploy.

The three rules never overlap, so their order among themselves does not
matter.

### Rule A: Remove .html

Expression:

```
ends_with(http.request.uri.path, ".html") and not (http.request.uri.path in {"/blog.html" "/blog/data-recovery-perth-guide.html" "/blog/how-much-does-pc-repair-cost-perth.html" "/blog/how-to-fix-a-slow-computer.html" "/blog/how-to-tell-if-pc-has-virus.html" "/blog/laptop-screen-replacement-physical-repairs.html" "/blog/signs-hard-drive-failing.html" "/blog/ssd-upgrade-perth-guide.html" "/blog/why-is-my-pc-so-slow.html" "/computer-backup-setup-perth.html" "/index.html" "/laptop-battery-replacement-perth.html" "/quiz.html" "/ssd-upgrade-perth.html" "/windows-11-upgrade-perth.html"})
```

Target (Dynamic):

```
wildcard_replace(http.request.uri.path, "/*.html", "https://www.fixmypcperth.com/${1}")
```

### Rule B: Remove the slash at the end

Expression:

```
ends_with(http.request.uri.path, "/") and http.request.uri.path ne "/" and not (http.request.uri.path in {"/blog/" "/suburbs/"}) and not starts_with(http.request.uri.path, "/assets/")
```

Target (Dynamic):

```
wildcard_replace(http.request.uri.path, "/*/", "https://www.fixmypcperth.com/${1}")
```

`/suburbs/` and `/assets/` are left alone on purpose: those folders have no
page of their own, and GitHub would send them straight back with a slash,
causing a loop.

### Rule C: Add www

Expression:

```
http.host eq "fixmypcperth.com" and not ends_with(http.request.uri.path, ".html") and not (ends_with(http.request.uri.path, "/") and http.request.uri.path ne "/") and not (http.request.uri.path in {"/blog" "/blog/data-recovery-perth-guide" "/blog/how-much-does-pc-repair-cost-perth" "/blog/how-to-fix-a-slow-computer" "/blog/how-to-tell-if-pc-has-virus" "/blog/laptop-screen-replacement-physical-repairs" "/blog/signs-hard-drive-failing" "/blog/ssd-upgrade-perth-guide" "/blog/why-is-my-pc-so-slow" "/computer-backup-setup-perth" "/computer-repair-armadale" "/computer-repair-atwell" "/computer-repair-canning-vale" "/computer-repair-cockburn" "/computer-repair-gosnells" "/computer-repair-harrisdale" "/computer-repair-jandakot" "/computer-repair-thornlie" "/computer-repair-willetton" "/index" "/industries/it-support-accountants-perth" "/industries/it-support-allied-health-perth" "/industries/it-support-childcare-perth" "/industries/it-support-legal-perth" "/industries/it-support-retail-perth" "/industries/it-support-trades-perth" "/laptop-battery-replacement-perth" "/quiz" "/ssd-upgrade-perth" "/windows-11-upgrade-perth"})
```

Target (Dynamic):

```
concat("https://www.fixmypcperth.com", http.request.uri.path)
```

## Step 3. Switch off the old Redirect Rules

Still in Rules > Redirect Rules, switch **off** (do not delete yet) the
older rules that:

- send `fixmypcperth.com` to `www`
- remove `.html`
- send `/blog`, `/quiz` or `/index.html` anywhere

Every address they handle is now covered by the bulk list or by Rules A to C.
Leave the Bulk Redirect rule on. Leave SSL/TLS > Edge Certificates >
**Always Use HTTPS** on. If you see a rule about anything else, leave it and
send a screenshot.

## Step 4. Check

Tell Claude the rules are in. Claude runs GitHub > Actions > **Old URL audit**
(it follows every redirect step by step for all 73 old addresses on all four
forms, plus every live page's http, non-www, .html and end-slash forms) and
the usual **Verify live site** check. Once both are clean, the old rules can
be deleted.

If anything looks wrong before then, switch Rules A to C off and the old rules
back on. That returns to today's setup.

## What this was checked against

A model of Cloudflare (Redirect Rules first, then the bulk list, then Always
Use HTTPS) and GitHub Pages, run over the same 584 addresses the live audit
tested. Result: 583 reach the right page in one redirect. The one left is
`/quiz/` with a slash, which was never a real address (it shows the 404 page
today and would take 2 steps to the PC Health Check afterwards).
