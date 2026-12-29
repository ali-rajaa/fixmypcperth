#!/usr/bin/env python3
"""Checks a Tech Tips guide before it is published.

    python3 -I _tools/tips/check.py <slug> [<slug> ...]
    python3 -I _tools/tips/check.py --all

Every FAIL must be fixed before pushing. WARN lines need a look and a
reason to leave them. Exit code 1 if anything failed.

Covers: front matter, keyword placement, length, house wording rules
(no em dashes, banned words, no typed prices, no DIY steps), internal
links, prices, the photo and its rendered files, the hub entry, related
links and the topic list.
"""
import json, os, re, sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("PyYAML is needed: pip install pyyaml")

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TIPS = os.path.join(ROOT, 'tech-tips')
IMG = os.path.join(ROOT, 'assets', 'img', 'tech-tips')

BANNED_WORDS = ['delve', 'tapestry', 'beacon', 'revolutionize', 'revolutionise', 'transform', 'elevate',
                'foster', 'testament', 'synergy', 'paradigm shift', 'game-changer', 'game changer',
                'cutting-edge', 'state-of-the-art', 'leverage', 'streamline', 'holistic', 'dynamic',
                'robust', 'empower', 'furthermore', 'moreover', 'notably', 'crucial', 'vital', 'paramount',
                'workshop', 'seamless', 'unparalleled']
BANNED_PHRASES = ['no obligation', 'no charge', 'free diagnostic', 'our tech team']
# Owner rule: a guide NEVER tells the reader how to do it themselves. It
# says why to bring it to us. These phrases are instructions or invitations
# to DIY and FAIL outright.
DIY_FAIL = ['do it yourself', 'yourself at home', 'step-by-step', 'step by step', 'follow these steps',
            'how to fix', 'how to replace', 'how to clean', 'how to install', 'how to check', 'how to repair',
            'how to remove', 'how to upgrade', 'you can try', 'try this', "here's how", 'heres how',
            'you will need', "you'll need", 'what you need:', 'tools you need', 'first, open', 'next, remove',
            'carefully remove', 'gently pry', 'unplug the battery', 'remove the screws', 'buy a replacement',
            'order a replacement', 'save money by', 'diy guide', 'diy fix', 'diy repair']
# Words that can drift towards a how-to. A hit is a WARN to read in context
# (talking about why a home attempt goes wrong is fine; explaining it is not).
DIY = ['step 1', 'step one', 'click ', 'download', 'settings app', 'control panel', 'task manager',
       'device manager', 'command prompt', 'unscrew', 'press and hold', 'go to settings', 'run a scan',
       'open the case', 'try restarting', 'you can fix', 'fix it yourself', 'how to fix', 'regedit',
       'safe mode', 'bios setting', 'yourself', 'myself', 'that can work', 'sometimes it works']
CATEGORIES = ['Speed & Performance', 'Virus & Security', 'Data Recovery', 'Pricing & Advice', 'Upgrades',
              'Repairs', 'Home Network', 'Gaming', 'Business IT']
URGENCY = {'can-wait', 'book-this-week', 'stop-now'}
# The daily programme started on this date. Guides from before it were
# written to an earlier brief, so the length and service-page rules only
# warn for them.
NEW_FROM = '2026-12-29'


def load_yaml(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return yaml.safe_load(f)


def front_matter(path):
    """(parsed front matter, raw front matter text). Split on the --- lines
    only, since comments inside front matter can contain dashes too."""
    txt = open(path, encoding='utf-8').read()
    parts = re.split(r'^---\s*$', txt, maxsplit=2, flags=re.M)
    if len(parts) < 3:
        return None, txt
    return yaml.safe_load(parts[1]), parts[1]


def price_keys():
    svc = load_yaml('_data/services.yml')
    keys = set()

    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get('key'), str):
                keys.add(o['key'])
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(svc)
    quote_values = {q['value'] for q in svc.get('quote_options', [])}
    return keys, quote_values


def page_exists(href):
    href = href.split('#')[0].split('?')[0].rstrip('/')
    if href in ('', '/'):
        return True
    rel = href.lstrip('/')
    if rel.startswith('assets/') or rel.endswith(('.png', '.jpg', '.webp', '.pdf', '.xml', '.txt')):
        return os.path.exists(os.path.join(ROOT, rel))
    return any(os.path.exists(os.path.join(ROOT, rel + ext)) for ext in ('.html', '.md', '/index.html'))


def img_size(path):
    try:
        from PIL import Image
        with Image.open(path) as im:
            return im.size
    except Exception:
        return None


def words(s):
    return len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'%-]*", re.sub(r'<[^>]+>', ' ', s or '')))


def check(slug, ctx):
    fails, warns, oks = [], [], []
    F, W, O = fails.append, warns.append, oks.append
    path = os.path.join(TIPS, slug + '.html')
    if not os.path.exists(path):
        return [f'tech-tips/{slug}.html does not exist'], [], []
    fm, raw = front_matter(path)
    if not fm:
        return ['no front matter'], [], []
    is_new = str(fm.get('date', '')) >= NEW_FROM
    STRICT = F if is_new else W

    # ---- front matter ------------------------------------------------------
    need = ['layout', 'css', 'title', 'description', 'slug', 'heading', 'category', 'date', 'updated',
            'read_min', 'image_alt', 'short_answer', 'causes', 'faqs', 'quote_service', 'service_page']
    missing = [k for k in need if not fm.get(k)]
    STRICT(f'missing front matter: {missing}') if missing else O('front matter complete')
    if fm.get('layout') != 'tech-tip' or fm.get('css') != 'tech-tip':
        F('layout and css must both be tech-tip')
    if fm.get('slug') != slug:
        F(f'slug: is {fm.get("slug")!r}, file is {slug}')
    title, desc, heading = str(fm.get('title', '')), str(fm.get('description', '')), str(fm.get('heading', ''))
    if not title.endswith(' | FixMyPC Perth'):
        F('title must end with " | FixMyPC Perth"')
    if len(title) > 68:
        W(f'title is {len(title)} characters; Google shows about 60')
    if not (110 <= len(desc) <= 160):
        F(f'description is {len(desc)} characters; keep it 110 to 160')
    if len(heading) > 70:
        W(f'heading is {len(heading)} characters; aim for 65 or less')
    if fm.get('category') not in CATEGORIES:
        W(f'category {fm.get("category")!r} is new; existing: {CATEGORIES}')
    for k in ('date', 'updated'):
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(fm.get(k, ''))):
            F(f'{k}: must be YYYY-MM-DD in quotes')
    alt = str(fm.get('image_alt', ''))
    if not (15 <= len(alt) <= 125):
        F(f'image_alt is {len(alt)} characters; describe the photo in 15 to 125')
    if alt.lower().startswith(('image of', 'photo of', 'picture of')):
        W('image_alt should describe the photo, not start with "image of"')
    if '|' in heading or '{' in raw:
        W('front matter cannot run Liquid; check for { or | in it')

    # ---- prices, quote option, service page --------------------------------
    keys, quote_values = ctx['keys'], ctx['quote_values']
    if fm.get('quote_service') not in quote_values:
        F(f'quote_service must be one of {sorted(quote_values)}')
    built_svc = {s['slug'] for s in ctx['service_links'] if s.get('built')}
    if fm.get('service_page') not in built_svc:
        STRICT(f'service_page {fm.get("service_page")!r} is not a built service_links entry in _data/suburbs.yml')

    causes = fm.get('causes') or []
    if not (4 <= len(causes) <= 9):
        F(f'{len(causes)} causes; a guide lists 4 to 9')
    ids = set()
    for c in causes:
        cid = c.get('id', '?')
        for k in ('id', 'title', 'urgency', 'urgency_label', 'price_key', 'text'):
            if not c.get(k):
                F(f'cause {cid}: missing {k}')
        if c.get('urgency') not in URGENCY:
            F(f'cause {cid}: urgency must be one of {sorted(URGENCY)}')
        if c.get('price_key') and c['price_key'] not in keys:
            F(f'cause {cid}: price_key {c["price_key"]!r} is not in _data/services.yml')
        if c.get('price_key') == 'diagnostic-repair-all-in':
            W(f'cause {cid}: the diagnostic is already the first row of the cost table')
        if words(c.get('text')) < 90:
            STRICT(f'cause {cid}: {words(c.get("text"))} words; each cause needs at least 90')
        if cid in ids:
            F(f'cause id {cid} is used twice')
        ids.add(cid)
    faqs = fm.get('faqs') or []
    if not (4 <= len(faqs) <= 8):
        F(f'{len(faqs)} FAQs; use 4 to 8')
    sa = words(fm.get('short_answer'))
    if not (60 <= sa <= 140):
        F(f'short_answer is {sa} words; keep it 60 to 140')
    total = sa + sum(words(c.get('text')) for c in causes) + sum(words(f.get('q')) + words(f.get('a')) for f in faqs)
    STRICT(f'{total} words; a guide needs at least 1100') if total < 1100 else O(f'{total} words')
    rm = round(total / 200)
    if abs(int(fm.get('read_min') or 0) - rm) > 1:
        W(f'read_min is {fm.get("read_min")}, the text reads in about {rm}')

    # ---- keyword placement --------------------------------------------------
    # Where the primary keyword must appear, the way Google reads a page:
    # the title tag, the H1, the meta description and the first sentence
    # (the short answer opens the page). Close variants (secondary) should
    # run through the causes and FAQs, an FAQ should ask a question people
    # really search, and the exact phrase must not be stuffed in.
    topic = next((t for t in ctx['topics'] if t['slug'] == slug), None)
    if topic:
        STOP = ('a', 'an', 'the', 'my', 'is', 'to', 'of', 'on', 'i', 'do', 'in', 'your', 'it', 'and', 'for', 'but')
        def stems(phrase):
            return [w[:max(4, len(w) - 3)] for w in re.findall(r"[a-z0-9']+", phrase.lower()) if w not in STOP]
        def has(text, phrase):
            t = str(text).lower()
            return all(re.search(r'\b' + re.escape(st), t) for st in stems(phrase))
        prim = topic['primary'].lower()
        sa = str(fm.get('short_answer', ''))
        first = re.split(r'(?<=[.?!])\s', sa, maxsplit=1)[0]
        for name, val in (('title', title), ('heading', heading), ('description', desc), ('first sentence', first)):
            (O if has(val, prim) else STRICT)(f'primary keyword "{prim}" {"in" if has(val, prim) else "NOT in"} the {name}')
        alltext = ' '.join([str(c.get('title', '')) + ' ' + str(c.get('text', '')) for c in causes] +
                           [str(f.get('q', '')) + ' ' + str(f.get('a', '')) for f in faqs])
        sec = topic.get('secondary') or []
        used = [x for x in sec if has(alltext, x)]
        need = min(2, len(sec))
        (O if len(used) >= need else STRICT)(f'{len(used)} of {len(sec)} secondary keywords used in the causes and FAQs {used}; use at least {need}')
        if not any(has(f.get('q', ''), k) for f in faqs for k in [prim] + sec):
            W('no FAQ question uses the primary or a secondary keyword; ask at least one the way people search it')
        n_exact = (title + heading + desc + sa + alltext).lower().count(prim)
        if n_exact > 10:
            W(f'the exact phrase "{prim}" appears {n_exact} times; that reads as stuffing, vary the wording')
        if not str(topic.get('status', '')).startswith('done'):
            W('topics.yml still says todo for this guide; set status: done YYYY-MM-DD')
        others = [t for t in ctx['topics'] if t['slug'] != slug and t['primary'].lower() == prim]
        if others:
            F(f'primary keyword also used by {[t["slug"] for t in others]}')
    else:
        STRICT('no entry in _tools/tips/topics.yml; every guide needs its keywords recorded there')

    # ---- wording rules ------------------------------------------------------
    body = raw
    low = body.lower()
    if '\u2014' in body or '\u2013' in body:
        F('em or en dash found; use a hyphen or rewrite')
    hits = [w for w in BANNED_WORDS if re.search(r'\b' + re.escape(w) + r'\b', low)]
    hits += [p for p in BANNED_PHRASES if p in low]
    F(f'banned wording: {hits}') if hits else O('no banned words')
    if re.search(r'\$\s?\d', body):
        F('a price is typed into the guide; prices come from price_key only')
    if re.search(r'\bAli\b', body):
        F("the owner's name is in the copy")
    diy_bad = [d for d in DIY_FAIL if d in low]
    if diy_bad:
        F(f'how-to wording (owner rule: never how to do it yourself, always why bring it to us): {diy_bad}')
    if not fm.get('diy_risk'):
        STRICT('diy_risk is missing: one paragraph on why a home attempt at this goes wrong (never how it is done)')
    elif words(fm.get('diy_risk')) < 35:
        W('diy_risk is short; say what is at risk for this fault in 35 words or more')
    diy = [d.strip() for d in DIY if d in low]
    if diy:
        W(f'possible how-to wording, read in context (guides never say how to fix or check): {diy}')
    if 'free pc health check' not in low and 'health check' in low:
        W('call the free tool the Free PC Health Check')

    # ---- links --------------------------------------------------------------
    hrefs = re.findall(r'href="([^"]+)"', body)
    bad = [h for h in hrefs if h.startswith('/') and not page_exists(h)]
    F(f'links to pages that do not exist: {bad}') if bad else O(f'{len(hrefs)} links, all live')
    if any(h.startswith('http') and 'fixmypcperth' not in h for h in hrefs):
        W('external links: only link out to official sources (manufacturer, government)')
    tip_links = {h.split('/tech-tips/')[1].split('#')[0] for h in hrefs if h.startswith('/tech-tips/')}
    if len(tip_links) < 1:
        W('link to at least one other guide from the text where it fits')
    if not any(h.lstrip('/').split('#')[0] == fm.get('service_page') for h in hrefs):
        W('link to the service page from the text where it fits (the cost section links it too)')

    # ---- hub entry and related ---------------------------------------------
    post = next((p for p in ctx['posts'] if p['slug'] == slug), None)
    if not post:
        F('no entry in _data/techtips.yml')
    else:
        if not post.get('built'):
            F('techtips.yml: built is not true')
        if str(post.get('date')) != str(fm.get('date')):
            F(f'techtips.yml date {post.get("date")} differs from the guide {fm.get("date")}')
        if post.get('title') != heading:
            W('techtips.yml title differs from the guide heading')
        if not (100 <= len(str(post.get('excerpt', ''))) <= 220):
            W('techtips.yml excerpt should be 100 to 220 characters')
        rel = post.get('related') or []
        slugs = {p['slug'] for p in ctx['posts']}
        if len(rel) != 3 or any(r not in slugs or r == slug for r in rel):
            F('techtips.yml related: needs three other existing guides')
        inbound = [p['slug'] for p in ctx['posts'] if slug in (p.get('related') or [])]
        for f in os.listdir(TIPS):
            if f.endswith('.html') and f != slug + '.html' and f'/tech-tips/{slug}"' in open(os.path.join(TIPS, f), encoding='utf-8').read():
                inbound.append(f[:-5])
        inbound = sorted(set(inbound))
        (O if len(inbound) >= 2 else W)(f'linked from {len(inbound)} other guides {inbound}; aim for 2 or more')

    # ---- photo --------------------------------------------------------------
    ph = ctx['photos'].get(slug)
    if not ph or not ph.get('pexels') or not ph.get('shows') or not ph.get('page'):
        F('no complete entry in _tools/tips/photos.json (pexels, page, shows, focus)')
    else:
        if str(ph['pexels']) not in ph['page']:
            F('photos.json page does not match the pexels id')
        used = [s for s, p in ctx['photos'].items() if not s.startswith('_') and s != slug and isinstance(p, dict) and p.get('pexels') == ph['pexels']]
        if used:
            F(f'photo {ph["pexels"]} is already used by {used}; each guide needs its own')
    for suffix, size in (('.webp', (1600, 900)), ('-800.webp', (800, 450)), ('-4x3.webp', (1200, 900)),
                         ('-1x1.webp', (1200, 1200)), ('-og.jpg', (1200, 630))):
        f = os.path.join(IMG, slug + suffix)
        if not os.path.exists(f):
            F(f'missing assets/img/tech-tips/{slug}{suffix}; run node _tools/tips/render.js {slug}')
            continue
        got = img_size(f)
        if got and got != size:
            F(f'{slug}{suffix} is {got}, should be {size}')
        if os.path.getsize(f) > 400 * 1024:
            W(f'{slug}{suffix} is over 400KB')
    return fails, warns, oks


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    keys, quote_values = price_keys()
    ctx = {
        'keys': keys, 'quote_values': quote_values,
        'service_links': load_yaml('_data/suburbs.yml').get('service_links', []),
        'posts': load_yaml('_data/techtips.yml').get('posts', []),
        'topics': load_yaml('_tools/tips/topics.yml').get('topics', []),
        'photos': json.load(open(os.path.join(ROOT, '_tools', 'tips', 'photos.json'), encoding='utf-8')),
    }
    slugs = [f[:-5] for f in sorted(os.listdir(TIPS)) if f.endswith('.html')] if args == ['--all'] else args
    bad = 0
    for slug in slugs:
        fails, warns, oks = check(slug, ctx)
        print(f'\n== {slug}')
        for m in oks:
            print('  ok   ', m)
        for m in warns:
            print('  WARN ', m)
        for m in fails:
            print('  FAIL ', m)
        bad += len(fails)
    print(f'\n{len(slugs)} guide(s), {bad} failure(s)')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
