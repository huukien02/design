/* Định nghĩa 10 loại đối tượng (widget) mà học sinh được dùng. */
window.DN = window.DN || {};

DN.SPEC = {
  QLabel: {
    vi: 'Chữ', icon: 'bi-fonts', prefix: 'lbl', w: 100, h: 24,
    defaults: { text: 'Chữ', align: 'left' },
    props: ['text', 'align'],
    textLabel: 'Chữ hiển thị',
    tip: 'Hiện một dòng chữ, ví dụ: "Nhập họ tên:"',
    usage: ['.setText("...")', '.text()']
  },
  QPushButton: {
    vi: 'Nút bấm', icon: 'bi-hand-index-thumb', prefix: 'btn', w: 100, h: 32,
    defaults: { text: 'Nút' },
    props: ['text'],
    textLabel: 'Chữ trên nút',
    tip: 'Nút để bấm. Trong Python: win.btn1.clicked.connect(ten_ham)',
    usage: ['.clicked.connect(ten_ham)', '.setText("...")']
  },
  QLineEdit: {
    vi: 'Ô nhập 1 dòng', icon: 'bi-input-cursor-text', prefix: 'txt', w: 160, h: 26,
    defaults: { text: '', placeholder: '', readOnly: false },
    props: ['text', 'placeholder', 'readOnly'],
    textLabel: 'Chữ có sẵn',
    tip: 'Ô để gõ một dòng chữ hoặc số',
    usage: ['.text()', '.setText("...")', 'int(win.{n}.text())']
  },
  QTextEdit: {
    vi: 'Ô nhập nhiều dòng', icon: 'bi-textarea-t', prefix: 'txt', w: 200, h: 100,
    defaults: { text: '', placeholder: '', readOnly: false },
    props: ['textMulti', 'placeholder', 'readOnly'],
    textLabel: 'Chữ có sẵn',
    tip: 'Ô để gõ nhiều dòng chữ, như một đoạn văn',
    usage: ['.toPlainText()', '.setPlainText("...")', '.append("...")']
  },
  QSpinBox: {
    vi: 'Ô nhập số', icon: 'bi-123', prefix: 'spn', w: 80, h: 26,
    defaults: { min: 0, max: 99, value: 0 },
    props: ['number'],
    tip: 'Ô chỉ cho nhập số nguyên, có mũi tên tăng/giảm',
    usage: ['.value()', '.setValue(5)']
  },
  QCheckBox: {
    vi: 'Ô đánh dấu', icon: 'bi-check2-square', prefix: 'chk', w: 120, h: 24,
    defaults: { text: 'Đánh dấu', checked: false },
    props: ['text', 'checked'],
    textLabel: 'Chữ bên cạnh',
    tip: 'Ô vuông để đánh dấu ✔ có / không',
    usage: ['.isChecked()', '.setChecked(True)']
  },
  QRadioButton: {
    vi: 'Nút chọn một', icon: 'bi-record-circle', prefix: 'rad', w: 120, h: 24,
    defaults: { text: 'Lựa chọn', checked: false },
    props: ['text', 'checked'],
    textLabel: 'Chữ bên cạnh',
    tip: 'Chỉ chọn được 1 trong nhóm. Đặt chung trong 1 Khung nhóm để tạo nhóm riêng',
    usage: ['.isChecked()', '.setChecked(True)']
  },
  QComboBox: {
    vi: 'Danh sách thả xuống', icon: 'bi-menu-button-wide', prefix: 'cbo', w: 140, h: 26,
    defaults: { items: ['Mục 1', 'Mục 2', 'Mục 3'] },
    props: ['items'],
    tip: 'Bấm vào sẽ thả xuống danh sách để chọn 1 mục',
    usage: ['.currentText()', '.currentIndex()', '.addItem("...")']
  },
  QListWidget: {
    vi: 'Danh sách', icon: 'bi-list-ul', prefix: 'lst', w: 160, h: 120,
    defaults: { items: ['Mục 1', 'Mục 2', 'Mục 3'] },
    props: ['items'],
    tip: 'Hiện nhiều mục cùng lúc, chọn bằng cách bấm vào',
    usage: ['.addItem("...")', '.currentItem().text()', '.clear()']
  },
  QGroupBox: {
    vi: 'Khung nhóm', icon: 'bi-bounding-box', prefix: 'grp', w: 220, h: 150,
    defaults: { text: 'Khung nhóm' },
    props: ['text'],
    textLabel: 'Tiêu đề khung',
    container: true,
    tip: 'Khung chứa các đối tượng khác. Kéo đối tượng vào trong khung để gom nhóm',
    usage: ['.setTitle("...")']
  }
};

/* ---- Các loại thêm (bản 1.1) ----
   cls: lớp Qt ghi ra file .ui (mặc định = tên loại). Ví dụ "Hình ảnh" thực chất là QLabel có ảnh. */
Object.assign(DN.SPEC, {
  Image: {
    vi: 'Hình ảnh', icon: 'bi-image', prefix: 'img', w: 120, h: 90, cls: 'QLabel',
    defaults: { image: '', scaled: true },
    props: ['image'],
    tip: 'Hiện một bức ảnh (.png, .jpg). Chép file ảnh vào cùng thư mục với file .ui',
    usage: ['.setPixmap(QPixmap("anh.png"))']
  },
  Line: {
    vi: 'Đường kẻ', icon: 'bi-hr', prefix: 'line', w: 200, h: 16, cls: 'Line',
    defaults: { orient: 'h' },
    props: ['orient'], noText: true,
    tip: 'Đường kẻ ngang hoặc dọc để chia các phần',
    usage: ['.setVisible(False)']
  },
  QProgressBar: {
    vi: 'Thanh tiến trình', icon: 'bi-reception-3', prefix: 'prg', w: 160, h: 24,
    defaults: { min: 0, max: 100, value: 24 },
    props: ['number'],
    tip: 'Thanh hiện phần trăm hoàn thành, ví dụ đang tải 50%',
    usage: ['.setValue(50)', '.value()']
  },
  QLCDNumber: {
    vi: 'Đồng hồ số', icon: 'bi-7-square', prefix: 'lcd', w: 100, h: 40,
    defaults: { digits: 5, value: 0 },
    props: ['lcd'],
    tip: 'Hiện số kiểu đồng hồ điện tử – hợp để làm bộ đếm, đồng hồ',
    usage: ['.display(123)', '.intValue()']
  },
  QDoubleSpinBox: {
    vi: 'Ô số thập phân', icon: 'bi-plus-slash-minus', prefix: 'dbl', w: 90, h: 26,
    defaults: { min: 0, max: 99.99, value: 0, decimals: 2 },
    props: ['double'],
    tip: 'Ô nhập số có phần thập phân, ví dụ 3.14',
    usage: ['.value()', '.setValue(1.5)']
  },
  QSlider: {
    vi: 'Thanh trượt', icon: 'bi-sliders2', prefix: 'sld', w: 160, h: 22,
    defaults: { min: 0, max: 99, value: 0, orient: 'h' },
    props: ['orient', 'number'],
    tip: 'Kéo nút trượt để chọn một số, ví dụ âm lượng',
    usage: ['.value()', '.valueChanged.connect(ten_ham)']
  },
  QDial: {
    vi: 'Núm xoay', icon: 'bi-speedometer2', prefix: 'dial', w: 80, h: 80,
    defaults: { min: 0, max: 99, value: 0 },
    props: ['number'],
    tip: 'Núm tròn xoay để chọn số, như núm vặn âm lượng',
    usage: ['.value()', '.valueChanged.connect(ten_ham)']
  },
  QDateEdit: {
    vi: 'Ô ngày tháng', icon: 'bi-calendar-date', prefix: 'date', w: 120, h: 26,
    defaults: { date: '', calendar: true },
    props: ['date'],
    tip: 'Ô chọn ngày / tháng / năm',
    usage: ['.date().toString("dd/MM/yyyy")', '.date().year()']
  },
  QTableWidget: {
    vi: 'Bảng', icon: 'bi-table', prefix: 'tbl', w: 260, h: 150,
    defaults: { rows: 3, columns: ['Cột 1', 'Cột 2'] },
    props: ['table'],
    tip: 'Bảng có hàng và cột, như bảng điểm',
    usage: ['.setItem(0, 0, QTableWidgetItem("..."))', '.item(0, 0).text()', '.setRowCount(5)']
  },
  QFrame: {
    vi: 'Khung trơn', icon: 'bi-square', prefix: 'frm', w: 200, h: 120,
    defaults: { shape: 'StyledPanel' },
    props: ['frame'], container: true,
    tip: 'Khung chứa không có tiêu đề – tô màu nền để làm mảng màu',
    usage: ['.setStyleSheet("background: yellow")']
  },
  QTabWidget: {
    vi: 'Thẻ (tab)', icon: 'bi-segmented-nav', prefix: 'tabw', w: 300, h: 200,
    defaults: { tabs: null, currentTab: 0 },
    props: ['tabs'], container: true,
    tip: 'Nhiều trang xếp chồng, bấm tên thẻ ở trên để chuyển trang',
    usage: ['.setCurrentIndex(1)', '.currentIndex()']
  }
});

/* Khung Đối tượng chia nhóm */
DN.GROUPS = [
  { name: 'Hiển thị', icon: 'bi-eye', items: ['QLabel', 'Image', 'Line', 'QProgressBar', 'QLCDNumber'] },
  { name: 'Nút bấm & lựa chọn', icon: 'bi-hand-index', items: ['QPushButton', 'QCheckBox', 'QRadioButton'] },
  { name: 'Nhập liệu', icon: 'bi-keyboard', items: ['QLineEdit', 'QTextEdit', 'QSpinBox', 'QDoubleSpinBox', 'QComboBox', 'QSlider', 'QDial', 'QDateEdit'] },
  { name: 'Danh sách & bảng', icon: 'bi-list-ul', items: ['QListWidget', 'QTableWidget'] },
  { name: 'Khung chứa', icon: 'bi-bounding-box', items: ['QGroupBox', 'QFrame', 'QTabWidget'] }
];
/* Chế độ Cơ bản: 15 đối tượng hay dùng (3 hàng × 5), xếp theo hàng:
   hiển thị & bấm chọn / nhập liệu & danh sách / bảng, đồng hồ & khung */
DN.BASIC = [
  'QLabel', 'Image', 'QPushButton', 'QCheckBox', 'QRadioButton',
  'QLineEdit', 'QTextEdit', 'QSpinBox', 'QComboBox', 'QListWidget',
  'QTableWidget', 'QLCDNumber', 'QProgressBar', 'QGroupBox', 'QFrame'
];
/* Bấm "Thêm đối tượng khác" mới hiện */
DN.BASIC_MORE = ['QDoubleSpinBox', 'QSlider', 'QDial', 'QDateEdit', 'Line', 'QTabWidget'];
DN.ORDER = [];
DN.GROUPS.forEach(function (g) { DN.ORDER = DN.ORDER.concat(g.items); });

/* Lớp Qt ghi ra file */
DN.qtClass = function (w) { return DN.SPEC[w.type].cls || w.type; };
/* Lớp Qt lúc chạy (Line thực chất là QFrame) */
DN.runtimeClass = function (w) { var c = DN.qtClass(w); return c === 'Line' ? 'QFrame' : c; };

/* Vùng chứa con bên trong khung: thẻ (tab) chừa chỗ cho hàng tên thẻ */
DN.TAB_PAGE = { l: 2, t: 22, r: 4, b: 4 };   // đo từ PyQt6 (windows11)
DN.contentOffset = function (w) {
  return w && w.type === 'QTabWidget' ? { x: DN.TAB_PAGE.l, y: DN.TAB_PAGE.t } : { x: 0, y: 0 };
};

/* Cỡ chữ (pt) cho các nút chọn nhanh. null = mặc định của Qt (9pt) */
DN.FONT_SIZES = [
  { label: 'Mặc định', value: null },
  { label: 'Vừa', value: 12 },
  { label: 'To', value: 16 },
  { label: 'Rất to', value: 24 }
];
DN.DEFAULT_PT = 9;

DN.COLORS = ['#000000', '#ffffff', '#808080', '#e53935', '#fb8c00', '#fdd835',
  '#43a047', '#00897b', '#1e88e5', '#283593', '#8e24aa', '#d81b60'];

DN.GRID = 10;
