// Kiểm thử tự động trên Chrome thật. Cần: npm i playwright-core  (dùng Chrome đã cài sẵn)
// Chạy: node tests/e2e.js
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const APP = path.join(__dirname, '..').split(path.sep).join('/');
const SHOTS = path.join(__dirname, 'shots');  // ảnh chụp màn hình
fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('dialog', d => d.accept());
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto('file:///' + APP + '/index.html');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('designer-nhi-mode', 'adv'); });
  await page.reload();
  await page.waitForTimeout(300);

  const st = () => page.evaluate(() => JSON.parse(JSON.stringify(DN.state.form)));
  const body = await page.locator('#formBody').boundingBox();
  const log = (...a) => console.log(...a);
  const expect = (c, m) => { if (!c) { errors.push('EXPECT: ' + m); log('  FAIL', m); } else log('  ok  ', m); };

  // 1. Kéo Nút bấm vào cửa sổ
  await page.dragAndDrop('#paletteList .palette-item[data-type="QPushButton"]', '#formBody', { targetPosition: { x: 103, y: 98 } });
  let f = await st();
  expect(f.widgets.length === 1 && f.widgets[0].type === 'QPushButton', 'kéo thả nút bấm vào cửa sổ');
  expect(f.widgets[0].x === 100 && f.widgets[0].y === 100, 'hút lưới 10px (' + f.widgets[0].x + ',' + f.widgets[0].y + ')');
  expect(f.widgets[0].name === 'btn1', 'tự đặt tên btn1');

  // 2. Đặt tên sai -> gợi ý
  await page.fill('#pName', 'nút chào');
  const msg = await page.textContent('#pNameMsg');
  expect(/dấu cách/.test(msg), 'báo lỗi tên có dấu cách: ' + msg.trim());
  await page.click('#pNameSuggest');
  await page.locator('#pName').blur();
  f = await st();
  expect(f.widgets[0].name === 'nutChao', 'bấm gợi ý -> tên nutChao (' + f.widgets[0].name + ')');

  // tên trùng từ khóa / lệnh Qt
  await page.fill('#pName', 'close');
  expect(/lệnh có sẵn/.test(await page.textContent('#pNameMsg')), 'cảnh báo tên trùng lệnh Qt');
  await page.locator('#pName').blur();
  f = await st();
  expect(f.widgets[0].name === 'nutChao', 'tên sai bị trả về tên cũ');
  await page.fill('#pName', 'btnChao');
  await page.locator('#pName').blur();

  // 3. Sửa chữ, màu
  await page.fill('[data-f="text"]', 'Chào');
  await page.locator('[data-f="text"]').blur();
  await page.click('.prop-section:has-text("Màu nền") [data-bg="#1e88e5"]');
  await page.click('.prop-section:has-text("Màu chữ") [data-color="#ffffff"]');
  await page.click('[data-toggle-f="bold"]');
  f = await st();
  expect(f.widgets[0].text === 'Chào' && f.widgets[0].bg === '#1e88e5' && f.widgets[0].color === '#ffffff' && f.widgets[0].bold, 'sửa chữ, màu, đậm');

  // 4. Khung nhóm + bấm để thêm vào khung đang chọn
  await page.dragAndDrop('#paletteList .palette-item[data-type="QGroupBox"]', '#formBody', { targetPosition: { x: 240, y: 40 } });
  await page.click('#paletteList .palette-item[data-type="QLabel"]'); // Chữ -> vào khung đang chọn
  f = await st();
  const grp = f.widgets.find(w => w.type === 'QGroupBox');
  const lbl = f.widgets.find(w => w.type === 'QLabel');
  expect(lbl && lbl.parent === grp.id, 'bấm thêm Chữ khi đang chọn khung -> vào trong khung');

  // 5. Kéo nút vào trong khung
  const btnEl = page.locator('.qw[data-id="' + f.widgets[0].id + '"]');
  const bb = await btnEl.boundingBox();
  await page.mouse.move(bb.x + 20, bb.y + 10);
  await page.mouse.down();
  await page.mouse.move(body.x + 280, body.y + 130, { steps: 8 });
  await page.mouse.move(body.x + 282, body.y + 132, { steps: 2 });
  await page.screenshot({ path: path.join(SHOTS, '1-dang-keo.png') });
  await page.mouse.up();
  f = await st();
  let btn = f.widgets.find(w => w.name === 'btnChao');
  expect(btn.parent === grp.id, 'kéo nút vào khung -> nút thuộc khung');
  log('    vị trí trong khung:', btn.x, btn.y);

  // 6. Đổi cỡ bằng ô vuông góc dưới phải
  const se = await page.locator('.qw.selected .rh-se').boundingBox();
  await page.mouse.move(se.x + 4, se.y + 4);
  await page.mouse.down();
  await page.mouse.move(se.x + 44, se.y + 14, { steps: 5 });
  await page.mouse.up();
  f = await st();
  btn = f.widgets.find(w => w.name === 'btnChao');
  expect(btn.w === 140 && btn.h === 40, 'đổi cỡ nút 140x40 (' + btn.w + 'x' + btn.h + ')');

  // 7. Hoàn tác / làm lại
  await page.keyboard.press('Control+z');
  f = await st();
  btn = f.widgets.find(w => w.name === 'btnChao');
  expect(btn.w === 100, 'Ctrl+Z hoàn tác đổi cỡ');
  await page.keyboard.press('Control+y');
  f = await st();
  btn = f.widgets.find(w => w.name === 'btnChao');
  expect(btn.w === 140, 'Ctrl+Y làm lại');

  // 8. Thêm ô nhập, danh sách, sửa mục; nhân bản; mũi tên
  await page.dragAndDrop('#paletteList .palette-item[data-type="QLineEdit"]', '#formBody', { targetPosition: { x: 20, y: 30 } });
  await page.fill('#pName', 'txtTen'); await page.locator('#pName').blur();
  await page.fill('[data-f="placeholder"]', 'Nhập tên…'); await page.locator('[data-f="placeholder"]').blur();
  await page.dragAndDrop('#paletteList .palette-item[data-type="QComboBox"]', '#formBody', { targetPosition: { x: 20, y: 80 } });
  await page.fill('[data-f="items"]', '6A\n7B\n\n8C'); await page.locator('[data-f="items"]').blur();
  f = await st();
  expect(JSON.stringify(f.widgets.find(w => w.type === 'QComboBox').items) === '["6A","7B","8C"]', 'sửa các mục danh sách thả xuống');
  await page.click('#formBody', { position: { x: 5, y: 340 } }); // bỏ chọn
  await page.click('.qw[data-id="' + f.widgets.find(w => w.type === 'QComboBox').id + '"]');
  await page.keyboard.press('Control+d');
  f = await st();
  expect(f.widgets.filter(w => w.type === 'QComboBox').length === 2 && f.widgets.some(w => w.name === 'cbo2'), 'Ctrl+D nhân bản -> cbo2');
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+ArrowDown');

  // 9. Chọn nhiều bằng kéo khung + căn trái
  await page.mouse.move(body.x + 2, body.y + 20);
  await page.mouse.down();
  await page.mouse.move(body.x + 200, body.y + 160, { steps: 5 });
  await page.mouse.up();
  const nsel = await page.evaluate(() => DN.state.selection.length);
  expect(nsel >= 2, 'kéo khung chọn nhiều: ' + nsel);
  await page.click('#alignGroup [data-action="alignLeft"]');

  await page.click('#formBody', { position: { x: 5, y: 340 } });
  await page.screenshot({ path: path.join(SHOTS, '2-thiet-ke.png') });

  // 10. Xem trước
  await page.click('#btnPreview');
  await page.fill('.qw-QLineEdit input', 'An');
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOTS, '3-xem-truoc.png') });
  await page.click('#btnPreview');

  // 11. Danh sách tên & mã mẫu
  await page.click('[data-action="names"]');
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOTS, '4-danh-sach-ten.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  await page.click('[data-action="code"]');
  await page.waitForTimeout(700);
  const code = await page.textContent('#codeBox');
  await page.screenshot({ path: path.join(SHOTS, '5-ma-mau.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);

  // 12. Đọc lại .ui -> ghi lại phải giống hệt
  const xml = await page.evaluate(() => DN.toUiXml());
  const xml2 = await page.evaluate(x => DN.toUiXml(DN.fromUiXml(x)), xml);
  expect(xml === xml2, 'ghi -> đọc -> ghi .ui cho kết quả giống hệt');
  fs.writeFileSync(path.join(APP, 'tests/samples/e2e.ui'), xml);
  fs.writeFileSync(path.join(APP, 'tests/samples/e2e_code.py'), code);

  // 13. Tự lưu & khôi phục
  await page.reload();
  await page.waitForTimeout(600);
  const restoreShown = await page.isVisible('#restoreModal');
  expect(restoreShown, 'mở lại trang -> hỏi tiếp tục bài');
  await page.click('#btnRestore');
  await page.waitForTimeout(700);
  const n = await page.evaluate(() => DN.state.form.widgets.length);
  expect(n === f.widgets.length, 'khôi phục đủ ' + n + ' đối tượng');

  // 14. Mở file .ui có layout -> tự đổi thành vị trí cố định, kèm cảnh báo
  const imp = await page.evaluate(() => {
    const f = DN.fromUiXml('<ui version="4.0"><widget class="QWidget" name="Form"><property name="geometry"><rect><x>0</x><y>0</y><width>300</width><height>200</height></rect></property>' +
      '<layout class="QVBoxLayout" name="v"><item><widget class="QPushButton" name="btnA"><property name="text"><string>A</string></property></widget></item>' +
      '<item><widget class="QCalendarWidget" name="cal"/></item></layout></widget></ui>');
    return { n: f.widgets.length, b: f.widgets[0], warn: DN.lastImport.warnings.join(' ') };
  });
  expect(imp.n === 1 && imp.b.name === 'btnA' && imp.b.x === 11 && imp.b.w === 278,
    'file có layout -> đổi thành vị trí cố định (btnA ' + imp.b.x + ',' + imp.b.y + ' ' + imp.b.w + 'x' + imp.b.h + ')');
  expect(/bố cục/.test(imp.warn) && /QCalendarWidget/.test(imp.warn), 'cảnh báo layout + bỏ qua QCalendarWidget');

  console.log('\nLỗi JS:', errors.length ? errors : 'không có');
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
