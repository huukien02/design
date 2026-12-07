// So vị trí do ứng dụng tính (khi mở file có layout) với vị trí Qt thật.
// Chạy: python tests/qt_geometry.py tests/layout_samples/*.ui > qtgeo.json && node tests/compare_layout.js qtgeo.json
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'layout_samples');
const qt = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, 'qtgeo.json'), 'utf8'));
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file:///' + path.join(__dirname, '..', 'index.html').split(path.sep).join('/'));
  await p.waitForTimeout(300);
  let worst = 0;
  for (const f of Object.keys(qt)) {
    const xml = fs.readFileSync(path.join(DIR, f), 'utf8');
    const r = await p.evaluate(x => {
      const form = DN.fromUiXml(x); DN.state.form = form;
      const o = { __form__: [form.w, form.h], __warn__: DN.lastImport.warnings };
      form.widgets.forEach(w => { const a = DN.absPos(w); o[w.name] = [a.x, a.y, w.w, w.h]; });
      o.__xml__ = DN.toUiXml(form);
      return o;
    }, xml);
    console.log('\n==', f, ' form js', r.__form__, 'qt', qt[f].__form__);
    fs.writeFileSync(path.join(DIR, '..', 'samples', 'converted_' + f), r.__xml__);
    r.__warn__.forEach(w => console.log('   cảnh báo:', w));
    for (const n of Object.keys(r)) {
      if (n.startsWith('__')) continue;
      const q = qt[f][n];
      if (!q) { console.log('   ', n, 'không có trong Qt'); continue; }
      const d = Math.max(...r[n].map((v, i) => Math.abs(v - q[i])));
      worst = Math.max(worst, d);
      console.log((d <= 2 ? '   ok ' : '   XX ') + n.padEnd(10), 'js', JSON.stringify(r[n]).padEnd(20), 'qt', JSON.stringify(q), d ? 'lệch ' + d : '');
    }
  }
  console.log('\nLệch lớn nhất:', worst, 'px');
  await b.close();
})();
