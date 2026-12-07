// Sinh các file .ui mẫu bằng chính mã nguồn của ứng dụng (chạy: node tests/gen_samples.js)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['widgets-spec.js', 'model.js', 'history.js', 'ui-writer.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
}
const DN = ctx.DN;
const out = path.join(__dirname, 'samples');
fs.mkdirSync(out, { recursive: true });

function reset() { DN.state.form = DN.newForm(); DN.state.selection = []; }

// 1. Tất cả 10 loại, mặc định
reset();
DN.state.form.title = 'Tất cả đối tượng';
DN.ORDER.forEach((t, i) => DN.createWidget(t, 10 + (i % 2) * 230, 10 + Math.floor(i / 2) * 60));
fs.writeFileSync(path.join(out, 'all_widgets.ui'), DN.toUiXml());

// 2. Bài "Chào bạn": có tên, màu, phông, căn giữa, ký tự đặc biệt
reset();
DN.state.form.title = 'Chào bạn <&> "Việt Nam"';
let l = DN.createWidget('QLabel', 20, 20); l.name = 'lblHoi'; l.text = 'Nhập họ tên:';
let t = DN.createWidget('QLineEdit', 20, 50); t.name = 'txtTen'; t.placeholder = 'Ví dụ: An';
let b = DN.createWidget('QPushButton', 200, 50); b.name = 'btnChao'; b.text = 'Chào'; b.bold = true; b.fontSize = 12; b.color = '#ffffff'; b.bg = '#1e88e5';
let k = DN.createWidget('QLabel', 20, 100); k.name = 'lblKetQua'; k.text = '...'; k.align = 'center'; k.w = 300; k.fontSize = 16; k.italic = true; k.color = '#e53935';
let te = DN.createWidget('QTextEdit', 20, 140); te.name = 'txtGhiChu'; te.text = 'Dòng 1\nDòng 2'; te.readOnly = true;
let sp = DN.createWidget('QSpinBox', 240, 140); sp.name = 'spnTuoi'; sp.min = 5; sp.max = 15; sp.value = 12;
fs.writeFileSync(path.join(out, 'chao_ban.ui'), DN.toUiXml());

// 3. Khung nhóm lồng nhau + nút chọn một
reset();
let g = DN.createWidget('QGroupBox', 10, 10); g.name = 'grpGioiTinh'; g.text = 'Giới tính'; g.w = 300; g.h = 200;
let r1 = DN.createWidget('QRadioButton', 10, 30, g.id); r1.name = 'radNam'; r1.text = 'Nam'; r1.checked = true;
let r2 = DN.createWidget('QRadioButton', 10, 60, g.id); r2.name = 'radNu'; r2.text = 'Nữ';
let g2 = DN.createWidget('QGroupBox', 120, 30, g.id); g2.name = 'grpTrong'; g2.text = 'Bên trong'; g2.w = 160; g2.h = 120; g2.bg = '#fdd835';
let c = DN.createWidget('QCheckBox', 10, 30, g2.id); c.name = 'chkDongY'; c.text = 'Đồng ý'; c.checked = true;
let cb = DN.createWidget('QComboBox', 10, 60, g2.id); cb.name = 'cboLop'; cb.items = ['6A', '7B', '8C'];
let ls = DN.createWidget('QListWidget', 320, 10); ls.name = 'lstMon'; ls.items = ['Toán', 'Văn', 'Tin học'];
fs.writeFileSync(path.join(out, 'nhom_long_nhau.ui'), DN.toUiXml());

// 4. Các loại thêm ở bản 1.1
reset();
DN.state.form.title = 'Nhiều loại'; DN.state.form.w = 640; DN.state.form.h = 480;
let tw = DN.createWidget('QTabWidget', 10, 10); tw.name = 'tabwChinh'; tw.w = 300; tw.h = 200;
let b1 = DN.createWidget('QPushButton', 10, 10, tw.id); b1.name = 'btnTrang1';
tw.currentTab = 1;
let s1 = DN.createWidget('QSlider', 10, 10, tw.id); s1.name = 'sldDoc'; s1.orient = 'v'; s1.w = 22; s1.h = 120; s1.max = 50; s1.value = 20;
tw.currentTab = 0;
let fr = DN.createWidget('QFrame', 320, 10); fr.name = 'frmMau'; fr.shape = 'Box'; fr.bg = '#fdd835';
let l1 = DN.createWidget('QLabel', 10, 10, fr.id); l1.name = 'lblTrongKhung'; l1.text = 'Trong khung';
let im = DN.createWidget('Image', 320, 140); im.name = 'imgLogo'; im.image = 'anh.png';
let ln = DN.createWidget('Line', 10, 220); ln.name = 'lineNgang';
let lv = DN.createWidget('Line', 300, 220); lv.name = 'lineDoc'; lv.orient = 'v'; lv.w = 16; lv.h = 100;
let pg = DN.createWidget('QProgressBar', 10, 250); pg.name = 'prgTai'; pg.value = 60;
let lc = DN.createWidget('QLCDNumber', 10, 280); lc.name = 'lcdDem'; lc.value = 123; lc.digits = 4;
let db = DN.createWidget('QDoubleSpinBox', 120, 280); db.name = 'dblGia'; db.min = 0; db.max = 1000; db.value = 3.5; db.decimals = 1;
let dl = DN.createWidget('QDial', 220, 280); dl.name = 'dialAmLuong'; dl.value = 30;
let de = DN.createWidget('QDateEdit', 10, 330); de.name = 'dateSinh'; de.date = '2013-09-05';
let tb = DN.createWidget('QTableWidget', 320, 250); tb.name = 'tblDiem'; tb.rows = 4; tb.columns = ['Họ tên', 'Điểm'];
fs.writeFileSync(path.join(out, 'nhieu_loai.ui'), DN.toUiXml());
// ảnh mẫu 1x1 cho imgLogo
fs.writeFileSync(path.join(out, 'anh.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64'));

console.log('Đã sinh file mẫu vào', out);
