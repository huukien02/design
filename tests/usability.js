// Thử các tính năng giúp đỡ thao tác: xếp cột, tự giãn chữ, gợi ý tên, sửa tại chỗ, chuột phải (chạy: node tests/usability.js)
const { chromium } = require('playwright-core');
(async () => {
  const S = require('path').join(__dirname, 'shots'); require('fs').mkdirSync(S, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('dialog', d => d.accept());
  await p.goto('file:///C:/Users/Admin/Desktop/Designer/index.html');
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const get = (n) => p.evaluate(n => { const w = DN.state.form.widgets.find(w => w.name === n); return w && JSON.parse(JSON.stringify(w)); }, n);
  console.log('1. rộng: khung Đối tượng', await p.evaluate(() => document.getElementById('palette').offsetWidth), 'vùng vẽ', await p.evaluate(() => document.getElementById('canvasArea').clientWidth));

  for (const t of ['QLabel', 'QLineEdit', 'QPushButton']) {
    await p.click('#paletteList .palette-item[data-type="' + t + '"]');
  }
  console.log('2. xếp cột:', (await p.evaluate(() => DN.state.form.widgets.map(w => w.name + '@' + w.x + ',' + w.y))).join(' '));

  // 3. Gõ chữ dài cho lbl1 -> tự giãn, gợi ý tên
  const lbl = await get('lbl1');
  await p.evaluate(id => { DN.state.selection = [id]; DN.renderAll(); }, lbl.id);
  await p.fill('#propsBody [data-f="text"]', 'Nhập số thứ nhất:');
  let l2 = await p.evaluate(id => JSON.parse(JSON.stringify(DN.find(id))), lbl.id);
  console.log('3. chữ dài -> rộng', lbl.w, '->', l2.w, '| gợi ý tên:', await p.textContent('#pNameFromText'));
  await p.click('#pNameFromTextBtn');
  l2 = await p.evaluate(id => DN.find(id).name, lbl.id);
  console.log('   bấm gợi ý -> tên', l2, '| ô tên:', await p.inputValue('#pName'));

  // 4. Bấm đúp vào nút để sửa chữ
  const btn = await get('btn1');
  const bb = await p.locator('[data-id="' + btn.id + '"]').boundingBox();
  await p.mouse.dblclick(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await p.waitForTimeout(150);
  console.log('4. ô sửa tại chỗ hiện:', await p.isVisible('.inline-editor'));
  await p.keyboard.type('Tính tổng hai số');
  await p.keyboard.press('Enter');
  let b2 = await p.evaluate(id => JSON.parse(JSON.stringify(DN.find(id))), btn.id);
  console.log('   chữ nút:', b2.text, '| rộng', btn.w, '->', b2.w, '| ô sửa còn:', await p.isVisible('.inline-editor'));
  await p.screenshot({ path: S + '/ux_after.png' });
  await p.keyboard.press('Control+z'); await p.waitForTimeout(100);
  console.log('   hoàn tác -> chữ:', await p.evaluate(id => DN.find(id).text, btn.id));
  await p.keyboard.press('Control+y'); await p.waitForTimeout(100);

  // 4b. F2 + Esc huỷ
  await p.evaluate(id => { DN.state.selection = [id]; DN.renderAll(); }, btn.id);
  await p.keyboard.press('F2'); await p.keyboard.type('XYZ'); await p.keyboard.press('Escape');
  console.log('4b. F2 rồi Esc -> chữ giữ nguyên:', await p.evaluate(id => DN.find(id).text, btn.id));

  // 5. Chuột phải
  const b3 = await p.locator('[data-id="' + btn.id + '"]').boundingBox();
  await p.mouse.click(b3.x + 10, b3.y + 10, { button: 'right' });
  await p.waitForTimeout(150);
  console.log('5. menu:', (await p.locator('.ctx-menu .dropdown-item').allTextContents()).join(' | '));
  await p.screenshot({ path: S + '/ux_ctx.png' });
  await p.click('.ctx-menu .dropdown-item:has-text("Đưa xuống dưới cùng")');
  console.log('   thứ tự sau "xuống dưới":', (await p.evaluate(() => DN.state.form.widgets.map(w => w.name))).join(','));
  await p.mouse.click(b3.x + 10, b3.y + 10, { button: 'right' });
  await p.click('.ctx-menu .dropdown-item:has-text("Xóa")');
  console.log('   sau Xóa còn:', (await p.evaluate(() => DN.state.form.widgets.map(w => w.name))).join(','));
  // chuột phải chỗ trống
  const fb = await p.locator('#formBody').boundingBox();
  await p.mouse.click(fb.x + fb.width - 30, fb.y + fb.height - 30, { button: 'right' });
  console.log('   menu chỗ trống:', (await p.locator('.ctx-menu .dropdown-item').allTextContents()).join(' | '));
  await p.keyboard.press('Escape');
  console.log('   Esc đóng menu:', !(await p.isVisible('.ctx-menu')));

  // 6. Bấm đúp đối tượng không có chữ (danh sách) -> nhảy tới ô sửa
  await p.click('#paletteList .palette-item[data-type="QListWidget"]');
  const lst = await get('lst1');
  const lb = await p.locator('[data-id="' + lst.id + '"]').boundingBox();
  await p.mouse.dblclick(lb.x + 20, lb.y + 20);
  console.log('6. bấm đúp Danh sách -> ô đang gõ:', await p.evaluate(() => document.activeElement.dataset.f));

  // 7. Bảng thuộc tính: thứ tự mục
  console.log('7. mục:', (await p.locator('#propsBody .prop-title').allTextContents()).map(s => s.trim().slice(0, 22)).join(' / '));
  await p.screenshot({ path: S + '/ux_props.png' });

  // 8. Màn hình rộng
  await p.setViewportSize({ width: 1700, height: 900 }); await p.waitForTimeout(200);
  console.log('8. màn 1700: khung Đối tượng', await p.evaluate(() => document.getElementById('palette').offsetWidth));
  console.log(errs);
  await b.close();
})();
