# KẾ HOẠCH: "Designer Nhí" – Qt Designer rút gọn cho học sinh dưới lớp 8

> Tên tạm thời, có thể đổi. Các chỗ đánh dấu **[CẦN CHỐT]** là quyết định thầy/cô cần chọn.

---

## 1. Mục tiêu

- Ứng dụng **chỉ làm một việc: vẽ giao diện và lưu ra file `.ui`**.
- File `.ui` phải **mở được bằng Qt Designer thật** và **nạp được trong Python** (`uic.loadUi(...)` / `QUiLoader`).
- Phần lập trình (xử lý khi bấm nút…) học sinh **tự viết bằng Python**, không làm trong ứng dụng này.
- Dễ dùng hơn Qt Designer: ít nút, tiếng Việt, kéo thả là xong.

## 2. Nguyên tắc thiết kế

| Nguyên tắc | Áp dụng cụ thể |
|---|---|
| Toàn bộ tiếng Việt | Menu, nhãn, thông báo, tên thuộc tính |
| Ít chữ, nhiều hình | Icon to, tooltip giải thích bằng câu đơn giản |
| Không thể "làm hỏng" | Hoàn tác (Ctrl+Z) không giới hạn, tự lưu định kỳ |
| Không có khái niệm khó | Bỏ Layout, Signal/Slot, Stylesheet thô, cây đối tượng |
| **Tên đối tượng là quan trọng nhất** | Vì học sinh sẽ gọi tên đó trong code Python (`self.btnTinh`) → luôn hiển thị rõ, kiểm tra hợp lệ |

## 3. Công nghệ

**Ứng dụng web: HTML + JavaScript + Bootstrap 5** – ✅ đã chốt.
**Học sinh lập trình bằng: PyQt6** – ✅ đã chốt.

- **Bootstrap 5 + Bootstrap Icons** cho khung giao diện (thanh công cụ, 3 cột, bảng thuộc tính, hộp thoại).
- **JavaScript thuần** (không React/Vue, không cần build) cho bàn vẽ, kéo thả, ghi/đọc `.ui`.
- **Chạy không cần mạng:** Bootstrap và Icons để sẵn trong thư mục `vendor/`, không dùng CDN.
  Mở bằng cách bấm đúp `index.html`; có thể chép vào USB/ổ mạng phòng máy, hoặc đưa lên web.
- **Bàn vẽ mô phỏng giao diện Qt** (kiểu Fusion trên Windows) bằng CSS riêng; vị trí & kích thước khớp chính xác, phông/viền có thể lệch nhẹ so với khi chạy thật.
- **Ghi/đọc `.ui`:** tự sinh XML chuẩn Qt 6 (`XMLSerializer` / `DOMParser`).
- **Lưu/Mở file:** Chrome/Edge/Cốc Cốc dùng File System Access API (mở file → lưu đè như phần mềm thường); trình duyệt khác tự động tải về thư mục Downloads.
- **Tự lưu** vào `localStorage` của trình duyệt (mở lại trang không mất bài).
- **Kiểm thử:** mọi file `.ui` mẫu được nạp thử bằng `PyQt6.uic.loadUi` (script Python riêng, chỉ dành cho người phát triển).
- Máy học sinh cần: trình duyệt + Python 3.9+ và `pip install PyQt6` để chạy code của các em.

## 4. Chức năng

### 4.1. GIỮ LẠI (phiên bản 1.0)

**a) Loại cửa sổ:** chỉ 1 loại – `QWidget` (hoặc `QMainWindow`) **[CẦN CHỐT]**. Đặt được tiêu đề và kích thước.

**b) Hộp đồ chơi – 10 widget hay dùng nhất khi học lập trình:**

| Tên tiếng Việt | Lớp Qt | Tiền tố tên gợi ý |
|---|---|---|
| Chữ | QLabel | `lbl` |
| Nút bấm | QPushButton | `btn` |
| Ô nhập 1 dòng | QLineEdit | `txt` |
| Ô nhập nhiều dòng | QTextEdit | `txt` |
| Ô nhập số | QSpinBox | `spn` |
| Ô đánh dấu | QCheckBox | `chk` |
| Nút chọn một | QRadioButton | `rad` |
| Danh sách thả xuống | QComboBox | `cbo` |
| Danh sách | QListWidget | `lst` |
| Khung nhóm | QGroupBox | `grp` |

**c) Bàn vẽ:**
- Kéo thả từ hộp đồ chơi vào cửa sổ; widget đặt vào Khung nhóm thì thuộc về khung đó.
- Di chuyển, kéo góc đổi kích thước, lưới hút 10px (bật/tắt).
- Chọn 1 hoặc nhiều đối tượng; Xóa (Delete), Nhân bản (Ctrl+D), Sao chép/Dán.
- Căn thẳng hàng: trái / phải / trên / dưới, cùng cỡ (cho nhiều đối tượng đang chọn).
- Phím mũi tên dịch chuyển từng bước.

**d) Bảng thuộc tính – ít, dễ hiểu:**

| Thuộc tính | Cách nhập | Ghi ra `.ui` |
|---|---|---|
| **Tên đối tượng** | Ô nhập, luôn ở đầu, chữ to | `objectName` |
| Chữ hiển thị | Ô nhập | `text` / `title` / `placeholderText` |
| Vị trí & cỡ | 4 ô số X, Y, Rộng, Cao | `geometry` |
| Cỡ chữ, Đậm, Nghiêng | Nút chọn | `font` |
| Màu chữ, Màu nền | Bảng 12 ô màu | `styleSheet` (sinh tự động) |
| Các mục (Danh sách, Danh sách thả xuống) | Ô nhiều dòng, mỗi dòng 1 mục | `<item>` |
| Giá trị nhỏ nhất / lớn nhất (Ô số) | Ô số | `minimum` / `maximum` |
| Đã chọn sẵn (Ô đánh dấu, Nút chọn một) | Bật/tắt | `checked` |
| Chỉ đọc (Ô nhập) | Bật/tắt | `readOnly` |

**Kiểm tra tên đối tượng tự động:**
- Tự đặt tên khi thả vào: `btn1`, `lbl1`, `txt1`…
- Cảnh báo ngay nếu: trùng tên, có dấu tiếng Việt, có khoảng trắng, bắt đầu bằng số, trùng từ khóa Python.

**e) Tệp:**
- Mới / Mở `.ui` / Lưu `.ui` / Lưu thành…
- Mở được file `.ui` do chính ứng dụng tạo ra; file từ Qt Designer thật chỉ mở nếu dùng các widget trong danh sách trên (báo lỗi thân thiện nếu không).
- Tự lưu vào trình duyệt sau mỗi thay đổi; mở lại trang hỏi "Tiếp tục bài đang làm?".

**f) Xem trước & trợ giúp lập trình:**
- **👁 Xem trước**: ẩn khung chọn/lưới, cho gõ chữ, bấm nút, đánh dấu thử ngay trên trang (mô phỏng, chưa có xử lý).
- **📋 Danh sách tên**: bảng liệt kê tất cả tên đối tượng + loại, có nút sao chép – để học sinh tra khi viết code.
- **🐍 Mã mẫu** **[CẦN CHỐT có làm không]**: hiện đoạn Python ngắn để nạp file `.ui`, ví dụ:

```python
from PyQt6 import uic
from PyQt6.QtWidgets import QApplication

app = QApplication([])
win = uic.loadUi("bai1.ui")

def bam_nut():
    win.lblKetQua.setText("Xin chào " + win.txtTen.text())

win.btnChao.clicked.connect(bam_nut)
win.show()
app.exec()
```

### 4.2. BỎ ĐI (so với Qt Designer)
- Layout (HBox, VBox, Grid, Form), Spacer, Size Policy
- Signal/Slot editor, Buddy editor, Tab order editor
- Object Inspector, Property Editor đầy đủ, ô Style Sheet gõ tay
- Resource Browser (.qrc), Action Editor, Menu bar / Toolbar / Status bar
- Dock widget, Tab widget, Stacked widget, MDI, Promoted widgets, Plugin, i18n
- Nhiều loại form (Dialog/Widget/MainWindow) → chỉ 1 loại

### 4.3. CÓ THỂ THÊM SAU **[CẦN CHỐT có làm không]**
- Widget thêm: Hình ảnh (QLabel + ảnh), Thanh trượt, Thanh tiến trình, Bảng (QTableWidget), Lịch
- Layout đơn giản: 1 nút "Tự sắp xếp" để cửa sổ co giãn đẹp
- Mẫu có sẵn: Máy tính bỏ túi, Form đăng ký, Đổi nhiệt độ, Đoán số
- Chế độ giáo viên: khóa bớt widget theo bài học

## 5. Giao diện chính (phác thảo)

```
┌─────────────────────────────────────────────────────────────────────┐
│ [📄 Mới] [📂 Mở] [💾 Lưu] [↶] [↷]  [⬅ ⬆ ➡ ⬇ căn hàng]  [👁 Xem trước] [📋 Tên] │
├─────────────┬──────────────────────────────────┬────────────────────┤
│ HỘP ĐỒ CHƠI │                                  │ THUỘC TÍNH         │
│ 🔤 Chữ      │  ┌──────────────────────────┐    │ Tên: [btnChao   ]✔ │
│ 🔘 Nút bấm  │  │ Bài 1               ─□x  │    │ Loại: Nút bấm      │
│ ✏️ Ô nhập   │  │                          │    │ Chữ: [Chào    ]    │
│ 📝 Nhiều dòng│ │  Tên em: [__________]    │    │ X[40] Y[80]        │
│ 🔢 Ô số     │  │                          │    │ Rộng[100] Cao[32]  │
│ ☑️ Đánh dấu │  │       [ Chào ]           │    │ Cỡ chữ: S M L XL   │
│ 🔵 Chọn một │  │                          │    │ [B] [I]            │
│ 📋 Thả xuống│  │  (kết quả)               │    │ Màu chữ: ■■■■■■    │
│ 📃 Danh sách│  └──────────────────────────┘    │ Màu nền: ■■■■■■    │
│ ⬜ Khung    │                                  │                    │
└─────────────┴──────────────────────────────────┴────────────────────┘
```

## 6. Cấu trúc mã nguồn

```
Designer/
├── index.html            # Trang chính: thanh công cụ + 3 cột (Bootstrap grid)
├── css/
│   ├── app.css           # Giao diện ứng dụng (màu, cỡ chữ to cho học sinh)
│   └── qt-look.css       # Mô phỏng hình dạng widget Qt trên bàn vẽ
├── js/
│   ├── main.js           # Khởi động, phím tắt
│   ├── model.js          # Dữ liệu: Form, WidgetItem (thuần, không DOM)
│   ├── widgets-spec.js   # Định nghĩa 10 widget: lớp Qt, thuộc tính, tiền tố tên
│   ├── canvas.js         # Bàn vẽ: kéo thả, chọn, đổi cỡ, lưới, căn hàng
│   ├── palette.js        # Hộp đồ chơi
│   ├── properties.js     # Bảng thuộc tính + kiểm tra tên
│   ├── history.js        # Hoàn tác / Làm lại
│   ├── ui-writer.js      # Model -> XML .ui
│   ├── ui-reader.js      # XML .ui -> Model
│   ├── file-io.js        # Mở/Lưu file, tự lưu localStorage
│   └── helpers.js        # Xem trước, Danh sách tên, Mã mẫu
├── vendor/
│   ├── bootstrap/        # Bootstrap 5 (css + js bundle), để offline
│   └── bootstrap-icons/
└── tests/
    ├── samples/          # Các file .ui mẫu sinh từ ứng dụng
    └── check_ui.py       # Nạp từng file bằng PyQt6.uic.loadUi để kiểm tra
```

Dùng `<script>` thường (không dùng ES module) để bấm đúp `index.html` mở từ ổ đĩa vẫn chạy.

## 7. Các giai đoạn thực hiện

| # | Giai đoạn | Kết quả bàn giao |
|---|---|---|
| 1 | Khung trang Bootstrap + mô hình dữ liệu + ghi/đọc `.ui` | File `.ui` nạp được bằng `PyQt6.uic.loadUi` |
| 2 | Hộp đồ chơi + Bàn vẽ (mô phỏng Qt) | Kéo thả 10 widget, di chuyển, đổi cỡ, lưới, xóa |
| 3 | Bảng thuộc tính + kiểm tra tên | Sửa thuộc tính thấy ngay; cảnh báo tên sai |
| 4 | Hoàn tác/Làm lại, chọn nhiều, căn hàng, sao chép/dán | Thao tác mượt |
| 5 | Xem trước, Danh sách tên, Mã mẫu | Học sinh vẽ xong → viết code được ngay |
| 6 | Hoàn thiện | Tooltip, tự lưu, Lưu/Mở trên Chrome/Edge/Cốc Cốc, hướng dẫn 1 trang |

## 7b. Tiến độ (cập nhật 07/12/2026)

**Bản 1.0 đã chạy được** – mở `index.html` bằng Chrome/Edge/Cốc Cốc.

| Giai đoạn | Trạng thái |
|---|---|
| 1. Khung trang + mô hình + ghi/đọc `.ui` | ✅ Xong |
| 2. Hộp đồ chơi + bàn vẽ (kéo thả, di chuyển, đổi cỡ, lưới, kéo vào/ra khung nhóm) | ✅ Xong |
| 3. Bảng thuộc tính + kiểm tra tên (gợi ý tên đúng) | ✅ Xong |
| 4. Hoàn tác/Làm lại, chọn nhiều (Shift / kéo khung), căn hàng, sao chép/dán, nhân bản | ✅ Xong |
| 5. Xem trước, Danh sách tên, Mã mẫu PyQt6 | ✅ Xong |
| 6. Tự lưu, Lưu/Mở, hướng dẫn | ✅ Xong (chưa có tài liệu in 1 trang) |

**Kiểm thử:**
- `node tests/gen_samples.js` rồi `python tests/check_ui.py`: nạp file `.ui` bằng `PyQt6.uic.loadUi`, kiểm tra tên, chữ, vị trí, màu, khung lồng nhau, bấm nút → OK.
- `node tests/e2e.js` (cần `npm i playwright-core`): 21 bước thao tác chuột/bàn phím trên Chrome thật → OK.

**Mở file `.ui` từ Qt Designer thật** (thêm sau phản hồi của thầy/cô):
- File dùng layout (VBox/HBox/Grid/Form, spacer, stretch, layoutWidget) → tự tính vị trí như Qt 6 (`js/layout-engine.js`) rồi đổi thành vị trí cố định. So với Qt thật trên 5 file mẫu: lệch tối đa 2px (`tests/compare_layout.js`).
- QMainWindow → đổi thành QWidget (bỏ menu, thanh trạng thái). Đối tượng chưa hỗ trợ (QCalendarWidget, QTreeWidget…) → bỏ qua, có cảnh báo.
- Mở file nào thì giữ đúng tên file đó. Lần bấm Lưu đầu tiên lên file đã mở: hiện bảng cảnh báo "Ghi đè file?" (Ghi đè / Lưu thành file khác / Hủy); file có layout thì nói thêm layout gốc sẽ mất. Đã ghi đè rồi thì các lần sau lưu luôn.
- **Giữ style (QSS):** stylesheet gốc của cửa sổ và từng đối tượng được giữ nguyên khi lưu; phông chữ (cả phông của cửa sổ lan xuống con) được giữ. Bàn vẽ mô phỏng QSS (`js/qss.js`): bộ chọn Kiểu/#tên/con cháu, :hover/:pressed (khi Xem trước), gradient, rgba, bo góc, viền… Có ô "Style nâng cao (QSS)" trong bảng thuộc tính. Đổi tên đối tượng thì `#tên` trong style đổi theo.

**Bản 1.1 – thêm đối tượng (21 loại, chia 5 nhóm, có ô tìm kiếm không dấu):**
- Hiển thị: Chữ, **Hình ảnh** (QLabel + pixmap, chép ảnh cùng thư mục .ui), **Đường kẻ** ngang/dọc, **Thanh tiến trình**, **Đồng hồ số** (QLCDNumber).
- Nút bấm & lựa chọn: Nút bấm, Ô đánh dấu, Nút chọn một.
- Nhập liệu: Ô nhập 1 dòng / nhiều dòng, Ô nhập số, **Ô số thập phân**, **Thanh trượt** (ngang/dọc), **Núm xoay**, **Ô ngày tháng** (có lịch bật ra), Danh sách thả xuống.
- Danh sách & bảng: Danh sách, **Bảng** (số hàng + tên cột).
- Khung chứa: Khung nhóm, **Khung trơn** (QFrame), **Thẻ** (QTabWidget – mỗi thẻ chứa đồ riêng, bấm thẻ để chuyển).
- Kiểm thử: `tests/check_ui.py` nạp `nhieu_loai.ui` bằng PyQt6 (vị trí đồ trong thẻ khớp Qt windows11); `node tests/smoke_new.js` thử cả 21 loại trên Chrome.

**Bản 1.2 – Tối giản cho học sinh dùng máy tính còn yếu (chế độ Cơ bản / Nâng cao):**
- Mở ứng dụng luôn ở chế độ **Nâng cao** (đầy đủ). Nút "Nâng cao" tắt đi thì về Cơ bản, chỉ trong lần dùng đó.
- Cơ bản – thanh công cụ: Mới, Mở, Lưu, Hoàn tác, Xóa | Xem trước, Mã Python, Nâng cao, Hướng dẫn.
- Cơ bản – hộp đồ chơi: 15 đồ hay dùng (3 hàng × 5), ô to, không chia nhóm; nút "Thêm đồ chơi khác" mở thêm 6 đồ (số thập phân, thanh trượt, núm xoay, ngày tháng, đường kẻ, thẻ) mà không cần bật Nâng cao.
- Cơ bản – bảng thuộc tính: Tên, Nội dung, Cỡ chữ (4 nút), Đậm/Nghiêng, Màu chữ, Màu nền. Ẩn: X/Y/Rộng/Cao, cỡ pt, QSS, Nhân bản.
- Bấm đồ chơi → tự tìm chỗ trống để đặt, không chồng lên đồ cũ.
- Bảng "Cửa sổ" hướng dẫn 3 bước: Bấm → Kéo/sửa → Lưu.
- Nâng cao: đầy đủ như bản 1.1 (21 loại, Lưu thành, Làm lại, Nhân bản, Lưới, Danh sách tên, căn hàng, QSS).

**Bản 1.3 – Dễ dùng hơn (sau khi đánh giá lại):**
- Khung Đối tượng tự điều chỉnh: màn hình < 1600px → 3 cột (300px), vùng vẽ rộng ~750px ở 1366×768; màn hình rộng → 5 cột.
- Chữ / Nút / Ô đánh dấu / Nút chọn một / Khung nhóm **tự giãn** cho vừa chữ (đã so với PyQt6 thật: 24/24 trường hợp không bị cắt).
- **Bấm đúp** (hoặc F2) để sửa chữ ngay trên cửa sổ; Enter xong, Esc huỷ. Đối tượng không có chữ → nhảy tới ô sửa trong bảng Thuộc tính.
- **Menu chuột phải**: Sửa chữ, Đổi tên, Hướng dẫn, Nhân bản, Đưa lên trên / xuống dưới cùng, Xóa; chỗ trống: Dán, Chọn tất cả, Xem trước.
- Thêm đối tượng → **xếp thành cột** dưới đối tượng thấp nhất, thẳng mép trái.
- Bảng Thuộc tính: Tên → Nội dung → Cỡ chữ → Màu chữ → Màu nền; "Vị trí & kích thước" thu gọn.
- **Gợi ý tên theo chữ**: tên còn là btn1… mà đã sửa chữ "Tính tổng" → nút một chạm "btnTinhTong".
- Kiểm thử: `node tests/usability.js`.

**Mặc định đã chọn khi triển khai** (có thể đổi): cửa sổ gốc `QWidget`, có Mã mẫu, tên tạm "Designer Nhí".

## 8. Câu hỏi để thầy/cô chốt

1. ~~Học sinh viết code bằng PyQt5, PyQt6 hay PySide6?~~ → ✅ **PyQt6**
1b. ~~Công nghệ làm ứng dụng?~~ → ✅ **Web: HTML + JS + Bootstrap 5**
2. Cửa sổ gốc là **QWidget** (đơn giản) hay **QMainWindow** (giống mặc định Qt Designer)?
3. Danh sách 10 widget ở mục 4.1-b — thêm/bớt gì?
4. Có làm nút **🐍 Mã mẫu** không?
5. Mục 4.3 muốn đưa gì vào bản đầu tiên?
6. Tên phần mềm chính thức?
