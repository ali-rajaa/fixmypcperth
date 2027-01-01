# Tech Tips daily guide: the playbook

One new guide goes up every day (owner, December 2026), straight to the
live site. Each one targets a real search people make when something is
wrong with their computer, so it can rank and bring in bookings, and each
one has its own photo that shows exactly what the guide is about. This
file is the whole procedure. Follow it top to bottom; do not skip the
checks.

**The owner's rule, above every other: never tell the reader how to do it
themselves.** A guide explains what is wrong, how urgent it is, what it
costs, and why to bring it to us. Not one step, tool, setting or tip that
would let someone attempt it at home. Talking about why a home attempt
goes wrong (what it puts at risk) is good; explaining how it is done is
never allowed.

Files (all under `_tools/`, which Jekyll never publishes):

- `_tools/tips/topics.yml` the queue of topics with their keywords
- `_tools/tips/photos.json` each guide's Pexels photo and crop
- `_tools/tips/render.js` makes the five image files from the photo
- `_tools/tips/check.py` checks a guide before it goes live

## 0. Set up

    cd /home/user/fixmypcperth          # clone it if missing:
                                        # git clone https://github.com/ali-rajaa/fixmypcperth
    git checkout main && git pull --ff-only
    export S=<your scratchpad directory>
    export NODE_PATH=/opt/node22/lib/node_modules
    BUNDLE_PATH=$S/gems bundle install --quiet    # first run of a container only

The repo is CRLF in most files (`_data/*.yml`, `tech-tips/*.html`). New
guide files are written CRLF too. Assert every find-and-replace matched
exactly once.

## 1. Pick the topic

Take the first `status: todo` entry in `topics.yml` (the list is the next
100 days in order; `planned` is its due date). Skip it (and note why in
its `why:`) if a guide with that slug already exists, or if its primary
keyword is already the target of a guide or a service page.

If fewer than 14 `todo` topics remain, add new ones at the end of the todo
list today, following the rules at the top of `topics.yml`: a question
people ask when something is already wrong, not a service page's term, not
already covered, every price key real. Keep the groups balanced across
everything we sell (screens, cleans and heat, SSD and storage, RAM,
Windows and resets, battery and power, virus and security, data and
backup, home network and setup, gaming, business IT, other repairs), with
no group two days running.

## 2. Research before writing

- WebSearch the primary keyword (standard mode) and one or two secondary
  ones. Note what the top results cover and the questions people ask. The
  aim is to answer the question better and more plainly than they do, for
  someone in Perth. Never copy wording from anything you read.
- Read `_data/services.yml` for the price keys you will use, and the
  existing guides in `tech-tips/` so the new one does not repeat them.
- Any fact you state (how a part works, a standard, a date) must be one you
  are sure of or have checked. If you are not sure, leave it out.

## 3. Write the guide

Copy the structure of `tech-tips/why-is-my-laptop-overheating.html` (the
model guide). New file: `tech-tips/<slug>.html`.

Front matter:

- `title`: starts with the primary keyword or a close question form, ends
  with ` | FixMyPC Perth`, about 60 characters.
- `description`: 110 to 160 characters, contains the primary keyword,
  says what the reader gets (causes, urgency, cost).
- `heading`: the H1, 65 characters or less, primary keyword in it.
- `category`: one of the existing categories (see `CATEGORIES` in
  `check.py`).
- `date` and `updated`: today's date in Perth, `"YYYY-MM-DD"`.
- `read_min`: words divided by 200, rounded.
- `image_alt`: what the photo shows, plainly, 15 to 125 characters.
- `diy_risk`: one paragraph, 35 to 90 words, on why a home attempt at this
  fault goes wrong: fragile parts, the wrong part, files at risk, safety.
  It shows under "Why bring it to us". It says what is at risk, never how
  the job is done. See the model guide.
- `quote_service`: one of the `quote_options` values in `services.yml`.
- `service_page`: the service page the topic hands off to.
- The keyword comment block, as in the model guide.

Body:

- `short_answer`: 60 to 140 words. The primary keyword in the first
  sentence. Lists every cause in one line, says why it matters, ends on the
  usual fix being a fixed price.
- `causes`: 4 to 9. Each has `id`, `title`, `urgency` (`can-wait`,
  `book-this-week`, `stop-now`), `urgency_label` ("Can wait", "Book this
  week", "Stop using it now"), a `price_key` that is a real key in
  `services.yml` (an options key such as `overheating-honeywell` is fine),
  and two paragraphs of `text`, at least 90 words. Use `stop-now` only
  where files or safety are at risk.
- `faqs`: 4 to 8 real questions people ask about the topic. Include one
  with a Perth angle where it is true (summer heat, NBN, distance).
- At least 1,100 words in all.
- Link from the text to at least one other guide and to the service page,
  where the link helps the reader. Every link must go to a page that
  exists.
- Laptop faults with their own section on /laptop-repair-perth (battery,
  hinge, keyboard, trackpad, charging port, spills) link there from the
  cause that mentions them, e.g. `/laptop-repair-perth#battery`, with
  wording that fits the sentence. The Canning Vale link comes from the
  layout ("Why bring it to us"); do not add another in the text.

Page order (the layout does this; do not fight it): the causes, More
Tech Tips, "Why bring it to us", the cost table, the quote request, and
the FAQ last.

House rules (the checker enforces most of them, all of them still apply):

- **Never how to do it yourself, always why to bring it to us** (owner).
  A guide explains what a cause is, why it happens, how urgent it is and
  what it costs. No steps, no settings, no downloads, no tools, no parts
  to buy, no "if it does X, it is Y". Every cause should leave the reader
  thinking "I need this looked at", and the text should point them to the
  quote request.
- **No typed prices.** Prices come only from `price_key` (the cost table).
  Never write a dollar figure in the text, FAQs, title or description.
- No em dashes or en dashes. No banned words (list in `check.py`). Never
  "workshop", "no obligation", "no charge", "free diagnostic".
- The free tool is the "Free PC Health Check". The paid service is the
  diagnostic.
- The business is "FixMyPC Perth" or "we". Never the owner's name. Where a
  person is promised, say "a member of our team".
- Do not invent anything: no statistics, no review counts, no customer
  stories, no turnaround times, no warranties beyond what the site already
  states, no services that are not in `services.yml`.
- Plain, short sentences. An expert neighbour, not a corporation.

## 4. The photo

The owner's rule: **the photo must show the guide's own subject.** A guide
about a swollen battery shows a swollen battery; a guide about printers
shows a printer. Never a generic laptop, office or stock shot that only
loosely fits. The topic's `photo:` line says what is needed.

1. Search Pexels for it: WebSearch with `allowed_domains: ["pexels.com"]`,
   for example "swollen laptop battery photo".
2. Each result's address ends in the photo id:
   `pexels.com/photo/<name>-<id>/`. Download candidates at preview size:

        curl -sSL -o $S/<id>.jpg "https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=800"

3. **Look at every candidate** with the Read tool. Choose one that clearly
   shows the subject, is landscape, sharp, and not dominated by a brand
   logo. Reject anything that looks AI-generated, any watermark, anything
   that shows a person in a bad light, and any photo already used by
   another guide (`photos.json`). If nothing fits, search again with other
   words. Do not settle for a loosely related photo.
4. Add the guide to `photos.json`: `pexels` (the id), `page` (the photo's
   pexels.com address), `shows` (what it actually shows), `focus` (the
   point to keep in every crop, `[x, y]` from 0 to 1).
5. Render: `node _tools/tips/render.js <slug>`. It needs the photo to be at
   least 1600 pixels wide. Some newer Pexels uploads use another file name
   and will not download; pick another photo.
6. Look at `assets/img/tech-tips/<slug>-800.webp`, `-1x1.webp` and
   `-og.jpg`. The subject must be in every crop and the share card title
   must read well. Adjust `focus` and render again if not.

Pexels photos are free for commercial use, may be cropped, and need no
credit. Keep the `page` address in `photos.json` as the record of where
each photo came from.

## 5. Register the guide

- `_data/techtips.yml`: a new entry at the **top** of `posts:` with `slug`,
  `title` (the heading), `excerpt` (100 to 220 characters), `category`,
  `date`, `read_min`, `built: true` and `related:` (three existing guides
  closest in topic). The newest entry leads the hub as "Latest guide".
- Link the new guide from at least two older guides: add it to their
  `related:` lists where it is a closer match than what is there, or add a
  sentence with a link where an older guide already touches the topic.
  Keep every older guide linked from at least two others.
- `topics.yml`: set the topic's `status: done YYYY-MM-DD`.

## 6. Check

    python3 -I _tools/tips/check.py <slug>            # every FAIL fixed
    BUNDLE_PATH=$S/gems bundle exec jekyll build -q -d $S/site
    python3 -I _tools/tips/serve.py 8899 $S/site &        (clean URLs, like GitHub Pages)
    SITE=http://127.0.0.1:8899 node _launch/mobile-check.js

Then open `/tech-tips/<slug>` and `/tech-tips` at 390 and 1280 pixels wide
with Playwright, take screenshots and look at them: the photo, the cost
table (every row has a name and a price), the FAQ and the hub card. Read
the WARN lines from `check.py` and fix the ones that are real.

## 7. Publish

Only when every check passes:

    git add tech-tips/<slug>.html _data/techtips.yml _tools/tips/ assets/img/tech-tips/<slug>* <any older guide you linked from>
    git commit -m "Tech Tips: <heading>"      (with the session's commit trailers)
    git push origin main

Then wait for the Pages deploy for that commit to finish and run the
"Verify live site" workflow (`verify-live.yml`), as for every other push.
If `gh` is not available, say so instead of skipping silently.

Never push a guide that fails `check.py`, a guide on a topic already
covered, or changes to anything outside the files above. If something is
broken that is not part of the guide, report it and leave it.

## 8. Report to the owner

A short message: the guide's title and address, the search term it
targets, what the photo shows, and one thing worth checking on the live
page. If the run could not publish, say exactly why.
