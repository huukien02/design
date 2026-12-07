// Thử nhanh các loại đối tượng mới trên Chrome thật (chạy: node tests/smoke_new.js)
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const APP = path.join(__dirname, '..').split(path.sep).join('/');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('dialog', d => d.accept());
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const expect = (c, m) => { if (!c) { errors.push('EXPECT: ' + m); console.log('  FAIL', m); } else console.log('  ok  ', m); };

  await page.goto('file:///' + APP + '/index.html');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('designer-nhi-mode', 'adv'); });
  await page.reload();
  await page.waitForTimeout(300);

  // 1. Bảng chọn có đủ các loại, chia nhóm
  const kinds = await page.evaluate(() => DN.ORDER.slice());
  const items = await page.locator('#paletteList .palette-item').count();
  expect(kinds.length === 21 && items === 21, 'bảng chọn có 21 loại (' + items + ')');
  await page.locator('#paletteList').screenshot({ path: path.join(SHOTS, 'palette_groups.png') });

  // 2. Tìm kiếm không dấu
  await page.fill('#paletteSearch', 'bang');
  const vis = await page.locator('#paletteList .palette-item:visible').count();
  expect(vis >= 1 && vis < 21, 'tìm "bang" lọc còn ' + vis + ' mục');
  await page.fill('#paletteSearch', '');

  // 3. Thêm mỗi loại một cái bằng cách bấm vào bảng chọn
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.evaluate(() => { DN.state.form.w = 900; DN.state.form.h = 640; DN.renderAll(); });
  for (let i = 0; i < kinds.length; i++) {
    await page.evaluate(() => { DN.state.selection = []; DN.renderAll(); });
    await page.click('#paletteList .palette-item[data-type="' + kinds[i] + '"]');
  }
  let f = await page.evaluate(() => JSON.parse(JSON.stringify(DN.state.form)));
  expect(f.widgets.length === 21, 'đã thêm 21 đối tượng');
  // Sắp lại cho dễ nhìn
  await page.evaluate(() => {
    var x = 10, y = 10, rowH = 0;
    DN.state.form.widgets.forEach(function (w) {
      if (x + w.w > 880) { x = 10; y += rowH + 10; rowH = 0; }
      w.x = x; w.y = y; x += w.w + 10; rowH = Math.max(rowH, w.h);
    });
    DN.history.commit(); DN.renderAll();
  });
  await page.locator('#formWindow').screenshot({ path: path.join(SHOTS, 'all_kinds.png') });

  // 4. Chọn từng loại: bảng thuộc tính hiện không lỗi
  for (const w of f.widgets) {
    await page.evaluate(id => { DN.state.selection = [id]; DN.renderAll(); }, w.id);
  }
  expect(true, 'mở bảng thuộc tính của từng loại');

  // 5. Ô thẻ: đặt đồ vào thẻ 2, đổi thẻ
  const tw = f.widgets.find(w => w.type === 'QTabWidget');
  await page.evaluate(id => { DN.state.selection = [id]; DN.renderAll(); }, tw.id);
  await page.click('[data-curtab="1"]');
  await page.evaluate(() => { DN.state.selection = [DN.state.selection[0]]; });
  await page.click('#paletteList .palette-item[data-type="QPushButton"]');
  f = await page.evaluate(() => JSON.parse(JSON.stringify(DN.state.form)));
  const inTab = f.widgets.filter(w => w.parent === tw.id);
  expect(inTab.length === 1 && inTab[0].tab === 1, 'nút mới nằm ở thẻ 2');
  await page.locator('.qt-tab[data-tab="0"]').first().click();
  const shown = await page.evaluate(id => document.querySelectorAll('[data-id="' + id + '"]').length, inTab[0].id);
  expect(shown === 0, 'sang thẻ 1 thì nút ở thẻ 2 bị ẩn');

  // 6. Nhân bản ô thẻ: tên trang không trùng
  await page.evaluate(id => { DN.state.selection = [id]; DN.renderAll(); }, tw.id);
  await page.evaluate(() => DN.doAction('duplicate'));
  f = await page.evaluate(() => JSON.parse(JSON.stringify(DN.state.form)));
  const names = [];
  f.widgets.forEach(w => { names.push(w.name); (w.tabs || []).forEach(t => names.push(t.name)); });
  expect(new Set(names).size === names.length, 'không có tên trùng sau khi nhân bản ô thẻ');
  expect(f.widgets.filter(w => w.type === 'QTabWidget').length === 2, 'có 2 ô thẻ');

  // 7. Đổi hướng thanh trượt
  const sl = f.widgets.find(w => w.type === 'QSlider');
  await page.evaluate(id => { DN.state.selection = [id]; DN.renderAll(); }, sl.id);
  await page.click('[data-orient="v"]');
  const sl2 = await page.evaluate(id => JSON.parse(JSON.stringify(DN.find(id))), sl.id);
  expect(sl2.orient === 'v' && sl2.h > sl2.w, 'thanh trượt thành dọc');

  // 8. Lưu ra XML rồi mở lại: giữ nguyên số đối tượng và loại
  const back = await page.evaluate(() => {
    var xml = DN.toUiXml();
    var form = DN.fromUiXml(xml);
    return { n: form.widgets.length, types: form.widgets.map(w => w.type).sort().join(','), orig: DN.state.form.widgets.map(w => w.type).sort().join(',') };
  });
  expect(back.types === back.orig, 'lưu rồi mở lại giữ nguyên ' + back.n + ' đối tượng\n' + back.types + '\n' + back.orig);

  // 8b. Kéo được đối tượng nằm TRONG khung (lỗi cũ: bấm trúng khung chứ không trúng nút)
  const inner = await page.evaluate(() => {
    const fr = DN.createWidget('QFrame', 600, 400); fr.w = 200; fr.h = 120;
    const b = DN.createWidget('QPushButton', 10, 10, fr.id);
    DN.state.selection = []; DN.history.commit(); DN.renderAll();
    return b.id;
  });
  await page.locator('[data-id="' + inner + '"]').scrollIntoViewIfNeeded();
  const ib = await page.locator('[data-id="' + inner + '"]').boundingBox();
  await page.mouse.move(ib.x + 15, ib.y + 8); await page.mouse.down();
  await page.mouse.move(ib.x + 45, ib.y + 38, { steps: 6 }); await page.mouse.up();
  const moved = await page.evaluate(id => { const w = DN.find(id); return { x: w.x, y: w.y, sel: DN.state.selection[0] === id, inFrame: DN.find(w.parent).type === 'QFrame', p: DN.find(w.parent).name + ' ' + DN.find(w.parent).x + ',' + DN.find(w.parent).y }; }, inner);
  expect(moved.sel && moved.x === 40 && moved.y === 40 && moved.inFrame, 'kéo nút bên trong khung trơn (' + moved.x + ',' + moved.y + ' trong ' + moved.p + ')');

  // 9. Xem trước
  await page.evaluate(() => DN.setPreview(true));
  await page.waitForTimeout(200);
  await page.locator('#formWindow').screenshot({ path: path.join(SHOTS, 'all_kinds_preview.png') });
  await page.evaluate(() => DN.setPreview(false));

  console.log(errors.length ? '\nLỖI:\n' + errors.join('\n') : '\nKHÔNG CÓ LỖI');
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
