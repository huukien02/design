/* Hướng dẫn chi tiết từng loại đối tượng (mở bằng nút ? trong khung Đối tượng).
   Trong code mẫu, {n} được thay bằng tên đối tượng (vd: btn1). */
window.DN = window.DN || {};

DN.GUIDE = {
  QLabel: {
    what: 'Hiện một dòng chữ trên cửa sổ. Người dùng chỉ đọc, không gõ vào được.',
    uses: ['Lời nhắc: "Nhập họ tên:"', 'Hiện kết quả: "Tổng là 15"', 'Tiêu đề to ở đầu cửa sổ'],
    steps: ['Kéo "Chữ" vào cửa sổ.', 'Gõ chữ vào ô "Chữ hiển thị" trong bảng Thuộc tính.', 'Chọn cỡ chữ, màu chữ, căn trái / giữa / phải nếu cần.', 'Đặt tên, ví dụ lblKetQua, nếu sẽ đổi chữ bằng code.'],
    methods: [['.setText("Xin chào")', 'Đổi chữ đang hiện'], ['.text()', 'Lấy chữ đang hiện'], ['.clear()', 'Xóa hết chữ']],
    code: 'tong = 5 + 10\nwin.{n}.setText("Tổng là " + str(tong))',
    tips: ['setText() chỉ nhận chữ (str). Muốn hiện số phải đổi sang chữ: str(so).', 'Chữ không nhập được → muốn cho gõ thì dùng "Ô nhập 1 dòng".', 'Chữ dài bị cắt mất → kéo rộng đối tượng ra.']
  },
  QPushButton: {
    what: 'Nút để bấm. Khi bấm, chương trình chạy một hàm đã viết sẵn.',
    uses: ['Nút "Tính", "Xóa", "Thoát"', 'Nút "Kiểm tra đáp án" trong trò chơi đố vui'],
    steps: ['Kéo "Nút bấm" vào cửa sổ.', 'Sửa "Chữ trên nút".', 'Đặt tên rõ nghĩa, ví dụ btnTinh.', 'Trong Python, nối nút với hàm bằng .clicked.connect(...).'],
    methods: [['.clicked.connect(ten_ham)', 'Bấm nút thì chạy ten_ham'], ['.setText("...")', 'Đổi chữ trên nút'], ['.setEnabled(False)', 'Làm mờ nút, không bấm được']],
    events: [['clicked', 'Khi nút được bấm']],
    code: 'def khi_bam():\n    print("Đã bấm nút!")\n\nwin.{n}.clicked.connect(khi_bam)',
    tips: ['Viết connect(khi_bam) – KHÔNG có dấu () sau tên hàm.', 'Hàm phải được viết (def) TRƯỚC dòng connect.']
  },
  QLineEdit: {
    what: 'Ô để người dùng gõ một dòng chữ hoặc số.',
    uses: ['Nhập tên, tuổi, điểm', 'Ô đáp án trong trò chơi'],
    steps: ['Kéo "Ô nhập 1 dòng" vào cửa sổ.', 'Có thể ghi "Chữ mờ gợi ý", ví dụ "Ví dụ: An".', 'Đặt tên, ví dụ txtTen.'],
    methods: [['.text()', 'Lấy chữ người dùng đã gõ'], ['.setText("...")', 'Ghi chữ vào ô'], ['.clear()', 'Xóa trắng ô'], ['int(win.{n}.text())', 'Đổi chữ gõ vào thành số nguyên']],
    events: [['returnPressed', 'Khi bấm phím Enter trong ô'], ['textChanged', 'Mỗi lần chữ trong ô thay đổi']],
    code: 'ten = win.{n}.text()\nprint("Xin chào", ten)\n\n# Đổi sang số (nếu gõ chữ thì báo lỗi)\ntry:\n    so = int(win.{n}.text())\nexcept ValueError:\n    print("Hãy nhập một số!")',
    tips: ['.text() luôn trả về CHỮ. "5" + "3" = "53". Muốn cộng số phải dùng int() hoặc float().', 'Ô để trống mà dùng int() sẽ báo lỗi → dùng try / except.']
  },
  QTextEdit: {
    what: 'Ô gõ được nhiều dòng, như một đoạn văn.',
    uses: ['Ghi chú, bài văn ngắn', 'Nơi in nhiều dòng kết quả (bật "Chỉ đọc")'],
    steps: ['Kéo "Ô nhập nhiều dòng" vào cửa sổ, kéo cho đủ to.', 'Bật "Chỉ đọc" nếu chỉ dùng để hiện kết quả.'],
    methods: [['.toPlainText()', 'Lấy toàn bộ chữ'], ['.setPlainText("...")', 'Ghi đè toàn bộ chữ'], ['.append("...")', 'Thêm 1 dòng xuống cuối'], ['.clear()', 'Xóa hết']],
    events: [['textChanged', 'Khi chữ thay đổi']],
    code: 'for i in range(1, 11):\n    win.{n}.append("5 x " + str(i) + " = " + str(5 * i))',
    tips: ['Ô này dùng toPlainText(), KHÔNG phải text().']
  },
  QSpinBox: {
    what: 'Ô chỉ cho nhập số nguyên, có mũi tên để tăng / giảm.',
    uses: ['Chọn tuổi, số lượng, số câu hỏi'],
    steps: ['Kéo "Ô nhập số" vào cửa sổ.', 'Đặt "Nhỏ nhất", "Lớn nhất" và "Giá trị" có sẵn.'],
    methods: [['.value()', 'Lấy số (đã là số, không cần int())'], ['.setValue(5)', 'Đặt số'], ['.setRange(0, 100)', 'Đổi khoảng cho phép']],
    events: [['valueChanged', 'Khi số thay đổi (hàm nhận số mới)']],
    code: 'tuoi = win.{n}.value()\nprint("Năm sau:", tuoi + 1, "tuổi")',
    tips: ['Không gõ được số ngoài khoảng Nhỏ nhất – Lớn nhất. Cần số to hơn thì tăng "Lớn nhất".', 'Cần số thập phân → dùng "Ô số thập phân".']
  },
  QCheckBox: {
    what: 'Ô vuông để đánh dấu ✔ có hoặc không. Có thể đánh dấu nhiều ô cùng lúc.',
    uses: ['"Đồng ý với điều khoản"', 'Chọn nhiều sở thích: Đá bóng, Vẽ, Hát…'],
    steps: ['Kéo "Ô đánh dấu" vào cửa sổ.', 'Sửa "Chữ bên cạnh".', 'Bật "Đánh dấu sẵn" nếu muốn ô được tích từ đầu.'],
    methods: [['.isChecked()', 'True nếu đang được đánh dấu'], ['.setChecked(True)', 'Đánh dấu bằng code']],
    events: [['toggled', 'Khi đổi trạng thái (hàm nhận True/False)']],
    code: 'if win.{n}.isChecked():\n    print("Đã đánh dấu")\nelse:\n    print("Chưa đánh dấu")',
    tips: ['Chỉ được chọn 1 trong nhiều cái → dùng "Nút chọn một".']
  },
  QRadioButton: {
    what: 'Nút tròn. Trong một nhóm chỉ chọn được 1 nút – chọn nút này thì nút kia tự bỏ.',
    uses: ['Giới tính: Nam / Nữ', 'Câu trắc nghiệm A / B / C / D'],
    steps: ['Kéo một "Khung nhóm" vào trước.', 'Kéo các "Nút chọn một" VÀO TRONG khung đó.', 'Mỗi câu hỏi dùng một khung riêng, để các câu không ảnh hưởng nhau.', 'Bật "Đánh dấu sẵn" cho 1 nút nếu muốn chọn sẵn.'],
    methods: [['.isChecked()', 'True nếu nút này đang được chọn'], ['.setChecked(True)', 'Chọn nút này']],
    events: [['toggled', 'Khi được chọn / bỏ chọn']],
    code: 'if win.{n}.isChecked():\n    print("Đã chọn:", win.{n}.text())',
    tips: ['Các nút nằm chung một chỗ (cùng khung, hoặc cùng ngoài cửa sổ) là một nhóm.', 'Hai câu hỏi để chung một chỗ thì chỉ chọn được 1 đáp án cho cả hai → tách ra hai Khung nhóm.']
  },
  QComboBox: {
    what: 'Bấm vào thì thả xuống một danh sách để chọn 1 mục. Gọn, ít tốn chỗ.',
    uses: ['Chọn lớp: 6A, 6B, 7A…', 'Chọn phép tính: +, −, ×, ÷'],
    steps: ['Kéo "Danh sách thả xuống" vào cửa sổ.', 'Gõ các mục vào ô "Các mục", mỗi dòng 1 mục.'],
    methods: [['.currentText()', 'Chữ của mục đang chọn'], ['.currentIndex()', 'Số thứ tự mục đang chọn (bắt đầu từ 0)'], ['.addItem("...")', 'Thêm mục'], ['.clear()', 'Xóa hết mục']],
    events: [['currentIndexChanged', 'Khi chọn mục khác']],
    code: 'phep = win.{n}.currentText()\nif phep == "+":\n    print("Phép cộng")',
    tips: ['Mục đầu tiên có số thứ tự là 0, không phải 1.']
  },
  QListWidget: {
    what: 'Khung hiện nhiều mục cùng lúc, bấm vào để chọn. Có thể thêm / xóa mục khi chạy.',
    uses: ['Danh sách việc cần làm', 'Danh sách học sinh, danh sách bài hát'],
    steps: ['Kéo "Danh sách" vào cửa sổ, kéo cho đủ cao.', 'Gõ các mục có sẵn (có thể để trống, thêm bằng code sau).'],
    methods: [['.addItem("...")', 'Thêm 1 mục xuống cuối'], ['.currentItem().text()', 'Chữ của mục đang chọn'], ['.currentRow()', 'Số thứ tự mục đang chọn (-1 nếu chưa chọn)'], ['.takeItem(i)', 'Xóa mục thứ i'], ['.count()', 'Đếm số mục'], ['.clear()', 'Xóa hết']],
    events: [['itemClicked', 'Khi bấm vào một mục'], ['currentRowChanged', 'Khi đổi mục đang chọn']],
    code: 'win.{n}.addItem("Làm bài tập Toán")\n\ni = win.{n}.currentRow()\nif i >= 0:\n    win.{n}.takeItem(i)   # xóa mục đang chọn',
    tips: ['Chưa chọn mục nào mà gọi currentItem().text() sẽ lỗi → kiểm tra currentRow() >= 0 trước.']
  },
  QGroupBox: {
    what: 'Khung có tiêu đề, dùng để gom các đối tượng liên quan vào một chỗ.',
    uses: ['Gom các nút chọn một của một câu hỏi', 'Chia cửa sổ thành phần "Thông tin", "Kết quả"'],
    steps: ['Kéo "Khung nhóm" vào cửa sổ, kéo cho đủ to.', 'Sửa "Tiêu đề khung".', 'Kéo các đối tượng khác thả VÀO TRONG khung. Di chuyển khung thì đồ bên trong đi theo.', 'Đang chọn khung mà bấm một đối tượng bên trái thì đối tượng đó vào thẳng trong khung.'],
    methods: [['.setTitle("...")', 'Đổi tiêu đề'], ['.setEnabled(False)', 'Làm mờ cả khung và mọi thứ bên trong'], ['.setVisible(False)', 'Ẩn cả khung']],
    code: '# Ẩn cả phần kết quả cho đến khi bấm "Tính"\nwin.{n}.setVisible(False)',
    tips: ['Đối tượng trong khung vẫn gọi trực tiếp bằng tên: win.radNam, không cần qua tên khung.']
  },
  Image: {
    what: 'Hiện một bức ảnh (.png, .jpg). Thực chất là một QLabel có gắn ảnh.',
    uses: ['Logo, hình minh họa', 'Ảnh con vật trong trò chơi đoán tên'],
    steps: ['Kéo "Hình ảnh" vào cửa sổ.', 'Bấm "Chọn ảnh…" và chọn file ảnh trong máy.', 'QUAN TRỌNG: chép file ảnh vào CÙNG THƯ MỤC với file .ui.', 'Bật "Co giãn ảnh" để ảnh vừa khung.'],
    methods: [['.setPixmap(QPixmap("meo.png"))', 'Đổi sang ảnh khác'], ['.clear()', 'Bỏ ảnh']],
    code: 'from PyQt6.QtGui import QPixmap\n\nwin.{n}.setPixmap(QPixmap("meo.png"))',
    tips: ['Ảnh không hiện khi chạy → kiểm tra ảnh đã nằm cùng thư mục với file .ui và .py chưa, tên file có đúng (kể cả hoa / thường) không.', 'Khi đổi ảnh bằng code, hãy chạy file .py từ đúng thư mục đó.', 'Dùng ảnh nhỏ (dưới 1 MB) cho nhẹ.']
  },
  Line: {
    what: 'Đường kẻ ngang hoặc dọc để chia các phần trên cửa sổ cho dễ nhìn.',
    uses: ['Ngăn giữa phần nhập và phần kết quả'],
    steps: ['Kéo "Đường kẻ" vào cửa sổ.', 'Chọn hướng Ngang hoặc Dọc.', 'Kéo dài cho vừa.'],
    methods: [['.setVisible(False)', 'Ẩn đường kẻ']],
    code: 'win.{n}.setVisible(False)',
    tips: ['Thường không cần viết code cho đường kẻ.']
  },
  QProgressBar: {
    what: 'Thanh dài hiện phần trăm hoàn thành.',
    uses: ['Thanh máu, thanh năng lượng trong trò chơi', 'Tiến độ làm bài: đã xong 3/10 câu'],
    steps: ['Kéo "Thanh tiến trình" vào cửa sổ.', 'Đặt "Nhỏ nhất" (thường 0), "Lớn nhất" (thường 100) và "Giá trị".'],
    methods: [['.setValue(50)', 'Đặt mức (50 = một nửa nếu Lớn nhất là 100)'], ['.value()', 'Lấy mức hiện tại'], ['.setMaximum(10)', 'Đổi mức đầy']],
    events: [['valueChanged', 'Khi mức thay đổi']],
    code: 'def tang():\n    win.{n}.setValue(win.{n}.value() + 10)\n\nwin.btn1.clicked.connect(tang)',
    tips: ['Muốn hiện "3/10 câu" thì đặt Lớn nhất = 10, rồi setValue(3).']
  },
  QLCDNumber: {
    what: 'Hiện số kiểu đồng hồ điện tử, chữ số to và rõ.',
    uses: ['Bộ đếm điểm', 'Đồng hồ đếm giờ, đếm ngược'],
    steps: ['Kéo "Đồng hồ số" vào cửa sổ.', 'Đặt "Số chữ số" đủ dài cho số lớn nhất sẽ hiện.'],
    methods: [['.display(123)', 'Hiện một số'], ['.intValue()', 'Lấy số đang hiện']],
    code: '# Đếm giây: mỗi 1 giây tăng 1\nfrom PyQt6.QtCore import QTimer\n\ngiay = 0\ndef dem():\n    global giay\n    giay = giay + 1\n    win.{n}.display(giay)\n\ntimer = QTimer()\ntimer.timeout.connect(dem)\ntimer.start(1000)   # 1000 ms = 1 giây',
    tips: ['Số dài hơn "Số chữ số" sẽ không hiện đúng → tăng "Số chữ số".']
  },
  QDoubleSpinBox: {
    what: 'Ô nhập số có phần thập phân, ví dụ 3.14 hoặc 7.5.',
    uses: ['Nhập điểm (8.5)', 'Nhập chiều cao (1.45 m), cân nặng'],
    steps: ['Kéo "Ô số thập phân" vào cửa sổ.', 'Đặt khoảng, giá trị và "Số chữ số sau dấu phẩy".'],
    methods: [['.value()', 'Lấy số (kiểu float)'], ['.setValue(1.5)', 'Đặt số'], ['.setSingleStep(0.5)', 'Mỗi lần bấm mũi tên tăng 0.5']],
    events: [['valueChanged', 'Khi số thay đổi']],
    code: 'diem = win.{n}.value()\nif diem >= 8.0:\n    print("Giỏi")',
    tips: ['Trong Python số thập phân viết bằng dấu chấm: 3.5, không phải 3,5.', 'Kết quả tính có thể lẻ nhiều số → dùng round(x, 2).']
  },
  QSlider: {
    what: 'Thanh có nút trượt, kéo để chọn một số trong khoảng.',
    uses: ['Âm lượng, độ sáng', 'Chọn cỡ chữ, chọn tốc độ'],
    steps: ['Kéo "Thanh trượt" vào cửa sổ.', 'Chọn hướng Ngang / Dọc.', 'Đặt Nhỏ nhất, Lớn nhất, Giá trị.'],
    methods: [['.value()', 'Lấy số đang chọn'], ['.setValue(50)', 'Di nút trượt tới số 50']],
    events: [['valueChanged', 'Mỗi khi kéo (hàm nhận số mới)']],
    code: 'def khi_keo(so):\n    win.lbl1.setText("Âm lượng: " + str(so))\n\nwin.{n}.valueChanged.connect(khi_keo)',
    tips: ['Hàm nối với valueChanged phải có 1 tham số để nhận số mới.']
  },
  QDial: {
    what: 'Núm tròn, xoay để chọn số – giống núm vặn âm lượng.',
    uses: ['Núm vặn âm lượng, nhiệt độ', 'Chọn góc quay'],
    steps: ['Kéo "Núm xoay" vào cửa sổ.', 'Đặt Nhỏ nhất, Lớn nhất, Giá trị.'],
    methods: [['.value()', 'Lấy số đang chọn'], ['.setValue(30)', 'Xoay tới số 30'], ['.setNotchesVisible(True)', 'Hiện vạch chia quanh núm']],
    events: [['valueChanged', 'Mỗi khi xoay (hàm nhận số mới)']],
    code: 'def khi_xoay(so):\n    win.lcd1.display(so)\n\nwin.{n}.valueChanged.connect(khi_xoay)',
    tips: ['Kết hợp với Đồng hồ số hoặc Thanh tiến trình để thấy kết quả ngay.']
  },
  QDateEdit: {
    what: 'Ô để chọn ngày / tháng / năm. Có thể bật lịch nhỏ để bấm chọn.',
    uses: ['Ngày sinh → tính tuổi', 'Ngày hẹn, ngày nộp bài'],
    steps: ['Kéo "Ô ngày tháng" vào cửa sổ.', 'Chọn "Ngày có sẵn".', 'Bật "Bấm vào thì hiện lịch" cho dễ chọn.'],
    methods: [['.date()', 'Lấy ngày (kiểu QDate)'], ['.date().year()', 'Lấy năm (.month() tháng, .day() ngày)'], ['.date().toString("dd/MM/yyyy")', 'Đổi ngày thành chữ'], ['.setDate(QDate(2013, 9, 5))', 'Đặt ngày']],
    events: [['dateChanged', 'Khi chọn ngày khác']],
    code: 'from PyQt6.QtCore import QDate\n\nnam_sinh = win.{n}.date().year()\ntuoi = QDate.currentDate().year() - nam_sinh\nprint("Tuổi:", tuoi)',
    tips: ['Muốn hiện ngày lên Chữ thì đổi sang chữ: .toString("dd/MM/yyyy").']
  },
  QTableWidget: {
    what: 'Bảng có hàng và cột, mỗi ô ghi được chữ – giống bảng tính nhỏ.',
    uses: ['Bảng điểm', 'Thời khóa biểu, bảng cửu chương'],
    steps: ['Kéo "Bảng" vào cửa sổ, kéo cho đủ to.', 'Đặt "Số hàng" và gõ "Tên các cột" (mỗi dòng 1 cột).'],
    methods: [['.setItem(h, c, QTableWidgetItem("..."))', 'Ghi chữ vào ô hàng h, cột c (đếm từ 0)'], ['.item(h, c).text()', 'Đọc chữ trong ô'], ['.setRowCount(5)', 'Đổi số hàng'], ['.rowCount()', 'Đếm số hàng'], ['.insertRow(i)', 'Chèn hàng mới ở vị trí i']],
    events: [['cellClicked', 'Khi bấm vào một ô (hàm nhận hàng, cột)']],
    code: 'from PyQt6.QtWidgets import QTableWidgetItem\n\nwin.{n}.setItem(0, 0, QTableWidgetItem("An"))\nwin.{n}.setItem(0, 1, QTableWidgetItem(str(9.5)))\n\no = win.{n}.item(0, 0)\nif o is not None:\n    print(o.text())',
    tips: ['Hàng và cột đều đếm từ 0.', 'Ô chưa ghi gì thì item() trả về None → kiểm tra trước khi .text().', 'Ghi số phải đổi sang chữ: QTableWidgetItem(str(so)).']
  },
  QFrame: {
    what: 'Khung chứa không có tiêu đề. Hay dùng để làm mảng màu nền, gom các đối tượng lại.',
    uses: ['Thanh màu ở đầu cửa sổ', 'Ô thẻ bài, ô thông tin có nền màu'],
    steps: ['Kéo "Khung trơn" vào cửa sổ.', 'Chọn "Kiểu viền" và "Màu nền".', 'Kéo các đối tượng khác thả VÀO TRONG khung.'],
    methods: [['.setStyleSheet("background: yellow")', 'Đổi màu nền'], ['.setVisible(False)', 'Ẩn cả khung và các đối tượng bên trong']],
    code: 'win.{n}.setStyleSheet("background: #c8e6c9")',
    tips: ['Cần tiêu đề cho khung → dùng "Khung nhóm".']
  },
  QTabWidget: {
    what: 'Nhiều trang xếp chồng lên nhau, bấm tên thẻ ở trên để chuyển trang. Giúp cửa sổ chứa được nhiều thứ mà vẫn gọn.',
    uses: ['Trang "Bài học" / "Bài tập" / "Kết quả"', 'Mỗi thẻ là một trò chơi nhỏ'],
    steps: ['Kéo "Thẻ (tab)" vào cửa sổ, kéo cho đủ to.', 'Sửa "Tên các thẻ" (mỗi dòng 1 thẻ) để thêm / bớt / đổi tên thẻ.', 'Bấm vào tên thẻ trên bàn vẽ để mở thẻ đó.', 'Kéo đối tượng thả vào → đối tượng nằm ở thẻ đang mở.'],
    methods: [['.setCurrentIndex(1)', 'Mở thẻ thứ 2 (đếm từ 0)'], ['.currentIndex()', 'Số thứ tự thẻ đang mở'], ['.setTabText(0, "...")', 'Đổi tên thẻ']],
    events: [['currentChanged', 'Khi chuyển sang thẻ khác (hàm nhận số thứ tự)']],
    code: '# Làm xong bài thì tự chuyển sang thẻ "Kết quả" (thẻ thứ 2)\nwin.{n}.setCurrentIndex(1)',
    tips: ['Đối tượng trong thẻ vẫn gọi trực tiếp bằng tên: win.btnTrang1.', 'Bớt thẻ sẽ xóa cả các đối tượng nằm trong thẻ đó (ứng dụng sẽ hỏi trước).']
  }
};

(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var currentType = null;

  /* Mở hướng dẫn. name: tên đối tượng thật (nếu mở từ bảng Thuộc tính) */
  DN.showGuide = function (type, name) {
    var s = DN.SPEC[type], g = DN.GUIDE[type];
    if (!s || !g) return;
    currentType = type;
    var n = name || s.prefix + '1';
    var sub = function (t) { return t.split('{n}').join(n); };
    var cls = s.cls === 'Line' ? 'QFrame' : (s.cls || type);

    document.getElementById('guideTitle').innerHTML = '<i class="bi ' + s.icon + ' text-primary"></i> ' + esc(s.vi) +
      ' <small class="text-muted fw-normal fs-6 font-monospace">' + esc(cls) + '</small>';

    var h = '<p class="guide-what">' + esc(g.what) + '</p>';
    if (g.uses && g.uses.length) {
      h += '<h6 class="guide-h"><i class="bi bi-lightbulb"></i> Dùng để làm gì?</h6><ul>' +
        g.uses.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>';
    }
    h += '<h6 class="guide-h"><i class="bi bi-mouse"></i> Cách làm</h6><ol>' +
      g.steps.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ol>';
    h += '<h6 class="guide-h"><i class="bi bi-code-slash"></i> Dùng trong Python</h6>' +
      '<table class="table table-sm guide-table"><tbody>' +
      g.methods.map(function (m) {
        var c = sub(m[0]); if (c.charAt(0) === '.') c = 'win.' + n + c;
        return '<tr><td><code>' + esc(c) + '</code></td><td>' + esc(m[1]) + '</td></tr>';
      }).join('') + '</tbody></table>';
    if (g.events && g.events.length) {
      h += '<h6 class="guide-h"><i class="bi bi-lightning-charge"></i> Sự kiện (nối với hàm bằng .connect)</h6>' +
        '<table class="table table-sm guide-table"><tbody>' +
        g.events.map(function (e) {
          return '<tr><td><code>win.' + esc(n) + '.' + esc(e[0]) + '.connect(ten_ham)</code></td><td>' + esc(e[1]) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    var code = sub(g.code);
    h += '<h6 class="guide-h"><i class="bi bi-filetype-py"></i> Ví dụ</h6>' +
      '<div class="guide-code"><button type="button" class="btn btn-sm btn-light guide-copy" data-copy="' + esc(code) + '"><i class="bi bi-clipboard"></i> Sao chép</button>' +
      '<pre>' + esc(code) + '</pre></div>';
    if (g.tips && g.tips.length) {
      h += '<div class="guide-tips"><b><i class="bi bi-exclamation-triangle"></i> Lưu ý / lỗi hay gặp</b><ul>' +
        g.tips.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul></div>';
    }
    if (!name) h += '<p class="small text-muted mt-2 mb-0">Trong ví dụ, tên đối tượng là <code>' + esc(n) + '</code>. Hãy thay bằng tên đã đặt.</p>';

    document.getElementById('guideBody').innerHTML = h;
    document.getElementById('guideAdd').classList.toggle('d-none', !!name);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('guideModal')).show();
  };

  DN.initGuide = function () {
    document.getElementById('guideAdd').addEventListener('click', function () {
      bootstrap.Modal.getOrCreateInstance(document.getElementById('guideModal')).hide();
      if (currentType && DN.paletteAdd) DN.paletteAdd(currentType);
    });
  };
})();
