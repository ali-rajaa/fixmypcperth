#!/usr/bin/env node
// Renders a Tech Tips guide's images from its photo.
//
//   node _tools/tips/render.js <slug> [<slug> ...]
//   node _tools/tips/render.js --all
//   node _tools/tips/render.js --hub      (the hub's own photo, from the _hub entry)
//   node _tools/tips/render.js --pages [slug ...]   (service page photos, from _pages)
//   node _tools/tips/render.js --suburbs [slug ...]   (suburb page photos, from _suburbs)
//   node _tools/tips/render.js --business [slug ...]  (industry page photos, from _business)
//
// Reads  _tools/tips/photos.json   the guide's Pexels photo id, what it shows,
//                                  and the crop focus (see PLAYBOOK.md)
//        tech-tips/<slug>.html     heading and category, for the share card
// Writes assets/img/tech-tips/<slug>.webp       1600x900  guide hero, schema 16:9
//        assets/img/tech-tips/<slug>-800.webp   800x450   hub card, small screens
//        assets/img/tech-tips/<slug>-4x3.webp   1200x900  schema 4:3
//        assets/img/tech-tips/<slug>-1x1.webp   1200x1200 schema 1:1
//        assets/img/tech-tips/<slug>-og.jpg     1200x630  share card (og:image)
//
// Photos come from Pexels (free for commercial use, no credit required, may
// be cropped). They are downloaded from images.pexels.com with curl, which
// goes through the session's proxy. Needs Playwright (pre-installed in
// Claude Code cloud sessions; NODE_PATH=/opt/node22/lib/node_modules if
// require fails). Chromium's canvas does the cropping and WebP encoding.

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets', 'img', 'tech-tips');
const REG = path.join(__dirname, 'photos.json');
const CACHE = path.join(os.tmpdir(), 'tips-photos');

function frontMatter(slug) {
  const f = path.join(ROOT, 'tech-tips', slug + '.html');
  if (!fs.existsSync(f)) return {};
  const fm = fs.readFileSync(f, 'utf8').split(/^---\s*$/m)[1] || '';
  const get = k => { const m = fm.match(new RegExp('^' + k + ':\\s*"?(.*?)"?\\s*$', 'm')); return m ? m[1].replace(/\\"/g, '"') : ''; };
  return { heading: get('heading'), category: get('category') };
}

function photoFile(id) {
  fs.mkdirSync(CACHE, { recursive: true });
  const f = path.join(CACHE, `${id}.jpg`);
  if (!fs.existsSync(f) || fs.statSync(f).size < 20000) {
    const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`;
    execFileSync('curl', ['-sSfL', '--max-time', '90', '-o', f, url]);
  }
  if (fs.statSync(f).size < 20000) throw new Error(`Pexels photo ${id} did not download (newer Pexels uploads use another file name; pick another photo)`);
  return f;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function ogHtml(photoUrl, fm, focus) {
  const font = f => 'file://' + path.join(ROOT, 'assets', 'fonts', f);
  const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'logo-sm.png')).toString('base64');
  const len = fm.heading.length;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face { font-family: Sora; src: url(${font('sora-latin.woff2')}) format('woff2'); font-weight: 100 900; }
    @font-face { font-family: 'DM Sans'; src: url(${font('dm-sans-latin.woff2')}) format('woff2'); font-weight: 100 1000; }
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #FFFFFF; font-family: 'DM Sans', sans-serif; }
    .card { display: grid; grid-template-columns: 580px 620px; height: 630px; }
    .txt { display: flex; flex-direction: column; padding: 54px 44px 50px 60px; background: linear-gradient(160deg, #FFFFFF 40%, #EEF3FF); }
    .brand { display: flex; align-items: center; gap: 14px; font-family: Sora; font-weight: 700; font-size: 26px; color: #0F172A; letter-spacing: -0.02em; }
    .brand img { width: 52px; height: 52px; border-radius: 12px; }
    .brand em { font-style: normal; color: #1560FF; }
    .eyebrow { margin-top: auto; font-size: 17px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #0A3ACC; }
    h1 { margin-top: 14px; font-family: Sora; font-weight: 800; font-size: ${len > 70 ? 38 : len > 50 ? 44 : 50}px; line-height: 1.12; letter-spacing: -0.03em; color: #0F172A; text-wrap: balance; }
    .foot { margin-top: auto; padding-top: 26px; font-size: 19px; font-weight: 600; color: #475569; }
    .art { background: url(${photoUrl}) ${focus[0] * 100}% ${focus[1] * 100}% / cover no-repeat; }
  </style></head><body><div class="card">
    <div class="txt">
      <div class="brand"><img src="${logo}" alt="">FixMyPC <em>Perth</em></div>
      <div class="eyebrow">${fm.eyebrow ? esc(fm.eyebrow) : 'Tech Tips' + (fm.category ? ' &middot; ' + esc(fm.category) : '')}</div>
      <h1>${esc(fm.heading)}</h1>
      <div class="foot">fixmypcperth.com &middot; Canning Vale, Perth</div>
    </div>
    <div class="art"></div>
  </div></body></html>`;
}

async function renderOne(browser, slug, reg) {
  const rec = reg[slug];
  if (!rec) throw new Error(`No entry for "${slug}" in _tools/tips/photos.json`);
  if (!rec.pexels || !rec.shows) throw new Error(`photos.json "${slug}" needs pexels (the photo id) and shows (what the photo shows)`);
  const fm = frontMatter(slug);
  if (!fm.heading) throw new Error(`tech-tips/${slug}.html has no heading: in its front matter (the share card needs it)`);
  const focus = rec.focus || [0.5, 0.5];
  const src = photoFile(rec.pexels);
  const dataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(src).toString('base64');
  fs.mkdirSync(OUT, { recursive: true });

  const jobs = [
    { file: `${slug}.webp`, w: 1600, h: 900, q: 0.8 },
    { file: `${slug}-800.webp`, w: 800, h: 450, q: 0.78 },
    { file: `${slug}-4x3.webp`, w: 1200, h: 900, q: 0.8 },
    { file: `${slug}-1x1.webp`, w: 1200, h: 1200, q: 0.8 },
  ];
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  const res = await page.evaluate(async ({ dataUrl, jobs, focus }) => {
    const img = new Image(); img.src = dataUrl; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    const files = jobs.map(j => {
      const a = j.w / j.h; let cw = W, ch = H;
      if (W / H > a) cw = H * a; else ch = W / a;
      const cx = Math.min(Math.max(focus[0] * W - cw / 2, 0), W - cw);
      const cy = Math.min(Math.max(focus[1] * H - ch / 2, 0), H - ch);
      const c = document.createElement('canvas'); c.width = j.w; c.height = j.h;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      x.drawImage(img, cx, cy, cw, ch, 0, 0, j.w, j.h);
      return c.toDataURL('image/webp', j.q).split(',')[1];
    });
    return { W, H, files };
  }, { dataUrl, jobs, focus });
  if (res.W < 1600) throw new Error(`photo ${rec.pexels} is only ${res.W}px wide; the hero needs 1600`);
  jobs.forEach((j, i) => fs.writeFileSync(path.join(OUT, j.file), Buffer.from(res.files[i], 'base64')));
  await page.close();

  const tmp = path.join(os.tmpdir(), `og-${slug}-${process.pid}.html`);
  fs.writeFileSync(tmp, ogHtml(dataUrl, fm, focus));
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.goto('file://' + tmp);
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: path.join(OUT, `${slug}-og.jpg`), type: 'jpeg', quality: 84 });
  await og.close();
  fs.unlinkSync(tmp);

  const sizes = [...jobs.map(j => j.file), `${slug}-og.jpg`].map(f => `${f.replace(slug, '')} ${(fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0)}KB`);
  console.log(`${slug}: ${sizes.join(', ')}`);
}

// The Tech Tips hub's own photo (the _hub entry): a 4:3 image beside the
// hub headline, no share card. node _tools/tips/render.js --hub
async function renderHub(browser, rec) {
  const dataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(photoFile(rec.pexels)).toString('base64');
  const jobs = [{ file: 'hub.webp', w: 1200, h: 900, q: 0.8 }, { file: 'hub-800.webp', w: 800, h: 600, q: 0.78 }];
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  const files = await page.evaluate(async ({ dataUrl, jobs, focus }) => {
    const img = new Image(); img.src = dataUrl; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    return jobs.map(j => {
      const a = j.w / j.h; let cw = W, ch = H;
      if (W / H > a) cw = H * a; else ch = W / a;
      const cx = Math.min(Math.max(focus[0] * W - cw / 2, 0), W - cw), cy = Math.min(Math.max(focus[1] * H - ch / 2, 0), H - ch);
      const c = document.createElement('canvas'); c.width = j.w; c.height = j.h;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, cx, cy, cw, ch, 0, 0, j.w, j.h);
      return c.toDataURL('image/webp', j.q).split(',')[1];
    });
  }, { dataUrl, jobs, focus: rec.focus || [0.5, 0.5] });
  fs.mkdirSync(OUT, { recursive: true });
  jobs.forEach((j, i) => fs.writeFileSync(path.join(OUT, j.file), Buffer.from(files[i], 'base64')));
  await page.close();
  console.log('hub: ' + jobs.map(j => `${j.file} ${(fs.statSync(path.join(OUT, j.file)).size / 1024).toFixed(0)}KB`).join(', '));
}

// Service page photos (the _pages entries): 4:3 for the At a glance card,
// plus 16:9 and 1:1 for the Service schema. node _tools/tips/render.js --pages
// The suburb and industry pages use the same four crops, written to
// assets/img/suburbs/ (--suburbs) and assets/img/business/ (--business).
async function renderPages(browser, pages, only, sub = 'services') {
  const dir = path.join(ROOT, 'assets', 'img', sub);
  fs.mkdirSync(dir, { recursive: true });
  for (const [slug, rec] of Object.entries(pages)) {
    if (slug.startsWith('_') || (only.length && !only.includes(slug))) continue;
    const dataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(photoFile(rec.pexels)).toString('base64');
    const jobs = [{ file: `${slug}.webp`, w: 1200, h: 900, q: 0.8 }, { file: `${slug}-800.webp`, w: 800, h: 600, q: 0.78 },
                  { file: `${slug}-16x9.webp`, w: 1600, h: 900, q: 0.8 }, { file: `${slug}-1x1.webp`, w: 1200, h: 1200, q: 0.8 }];
    const page = await browser.newPage();
    await page.setContent('<html><body></body></html>');
    const files = await page.evaluate(async ({ dataUrl, jobs, focus }) => {
      const img = new Image(); img.src = dataUrl; await img.decode();
      const W = img.naturalWidth, H = img.naturalHeight;
      return jobs.map(j => {
        const a = j.w / j.h; let cw = W, ch = H;
        if (W / H > a) cw = H * a; else ch = W / a;
        const cx = Math.min(Math.max(focus[0] * W - cw / 2, 0), W - cw), cy = Math.min(Math.max(focus[1] * H - ch / 2, 0), H - ch);
        const c = document.createElement('canvas'); c.width = j.w; c.height = j.h;
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, cx, cy, cw, ch, 0, 0, j.w, j.h);
        return c.toDataURL('image/webp', j.q).split(',')[1];
      });
    }, { dataUrl, jobs, focus: rec.focus || [0.5, 0.5] });
    jobs.forEach((j, i) => fs.writeFileSync(path.join(dir, j.file), Buffer.from(files[i], 'base64')));
    await page.close();
    // A share card too: for a service page whose front matter points image:
    // at it (older service pages have their own cards in assets/og/), and for
    // every suburb and business IT page (default.html picks those up itself).
    const pf = path.join(ROOT, sub === 'suburbs' ? 'suburbs' : '', slug + '.html');
    const ptxt = fs.existsSync(pf) ? fs.readFileSync(pf, 'utf8') : '';
    const pfm = ptxt.split(/^---\s*$/m)[1] || '';
    const fmGet = k => (pfm.match(new RegExp('^' + k + ':\\s*"?(.*?)"?\\s*$', 'm')) || [])[1];
    let card = null;
    if (sub === 'services' && pfm.includes(`/assets/img/services/${slug}-og.jpg`)) card = { heading: fmGet('heading') || slug, eyebrow: 'Repair services \u00b7 Canning Vale' };
    else if (sub === 'suburbs') card = { heading: 'Computer Repairs in ' + (fmGet('suburb') || slug), eyebrow: 'Suburbs we serve' };
    else if (sub === 'business') card = { heading: ((ptxt.match(/<h1[^>]*>([^<]*)<\/h1>/) || [])[1] || slug).replace(/&amp;/g, '&').trim(), eyebrow: 'Business IT support' };
    if (card) {
      const tmp = path.join(os.tmpdir(), `og-${slug}-${process.pid}.html`);
      fs.writeFileSync(tmp, ogHtml(dataUrl, card, rec.focus || [0.5, 0.5]));
      const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
      await og.goto('file://' + tmp); await og.evaluate(() => document.fonts.ready);
      await og.screenshot({ path: path.join(dir, `${slug}-og.jpg`), type: 'jpeg', quality: 84 });
      await og.close(); fs.unlinkSync(tmp);
      jobs.push({ file: `${slug}-og.jpg` });
    }
    console.log(slug + ': ' + jobs.map(j => `${j.file.replace(slug, '')} ${(fs.statSync(path.join(dir, j.file)).size / 1024).toFixed(0)}KB`).join(', '));
  }
}

(async () => {
  const reg = JSON.parse(fs.readFileSync(REG, 'utf8'));
  if (process.argv[2] === '--pages') {
    const b = await chromium.launch(); await renderPages(b, reg._pages, process.argv.slice(3)); await b.close(); return;
  }
  if (process.argv[2] === '--suburbs' || process.argv[2] === '--business') {
    const sub = process.argv[2].slice(2);
    const b = await chromium.launch(); await renderPages(b, reg['_' + sub], process.argv.slice(3), sub); await b.close(); return;
  }
  if (process.argv[2] === '--hub') {
    const b = await chromium.launch(); await renderHub(b, reg._hub); await b.close(); return;
  }
  let slugs = process.argv.slice(2);
  if (slugs[0] === '--all') slugs = Object.keys(reg).filter(k => !k.startsWith('_'));
  if (!slugs.length) { console.error('usage: node _tools/tips/render.js <slug> [...] | --all'); process.exit(2); }
  const browser = await chromium.launch();
  let bad = 0;
  for (const s of slugs) { try { await renderOne(browser, s, reg); } catch (e) { bad++; console.error(`${s}: ${e.message}`); } }
  await browser.close();
  process.exit(bad ? 1 : 0);
})();
