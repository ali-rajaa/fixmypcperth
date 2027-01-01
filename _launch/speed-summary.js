// Prints the key numbers from Lighthouse JSON reports (Actions > Mobile
// speed). Usage: node _launch/speed-summary.js report1.json report2.json ...
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  const a = r.audits, ms = k => a[k] && a[k].numericValue != null ? Math.round(a[k].numericValue) : '-';
  console.log(`\n== ${r.finalDisplayedUrl || r.finalUrl}`);
  console.log(`score ${Math.round(r.categories.performance.score * 100)} | FCP ${ms('first-contentful-paint')}ms | LCP ${ms('largest-contentful-paint')}ms | TBT ${ms('total-blocking-time')}ms | CLS ${a['cumulative-layout-shift'].numericValue.toFixed(3)} | SI ${ms('speed-index')}ms | weight ${Math.round(a['total-byte-weight'].numericValue / 1024)}KB`);
  const lcp = a['largest-contentful-paint-element'];
  const item = lcp && lcp.details && lcp.details.items && lcp.details.items[0];
  const node = item && (item.node || (item.items && item.items[0] && item.items[0].node));
  if (node) console.log(`LCP element: ${node.nodeLabel} <${(node.snippet || '').slice(0, 120)}>`);
  const phases = item && item.items && item.items[1];
  if (phases && phases.items) console.log('LCP phases: ' + phases.items.map(p => `${p.phase} ${Math.round(p.timing)}ms`).join(', '));
  for (const [k, v] of Object.entries(a)) {
    const d = v.details;
    if (v.score !== null && v.score < 0.9 && d && (d.type === 'opportunity' || (d.overallSavingsMs > 0))) {
      console.log(`  - ${v.title}: save ~${Math.round(d.overallSavingsMs || 0)}ms` + (d.items ? ' | ' + d.items.slice(0, 3).map(i => (i.url || (i.node && i.node.nodeLabel) || '').replace('https://www.fixmypcperth.com', '') + (i.wastedBytes ? ` (${Math.round(i.wastedBytes / 1024)}KB)` : '')).join(', ') : ''));
    }
  }
  const rb = a['render-blocking-resources'] || a['render-blocking-insight'];
  if (rb && rb.details && rb.details.items && rb.details.items.length) console.log('  render-blocking: ' + rb.details.items.map(i => (i.url || '').replace('https://www.fixmypcperth.com', '')).join(', '));
  const fd = a['font-display'] || a['font-display-insight'];
  if (fd && fd.score !== null && fd.score < 1) console.log('  font-display: ' + fd.title);
}
