"""Nạp từng file .ui trong tests/samples bằng PyQt6.uic.loadUi để chắc chắn học sinh dùng được.

Chạy:  python tests/check_ui.py
"""
import os
import sys
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

from PyQt6 import uic  # noqa: E402
from PyQt6.QtCore import Qt  # noqa: E402
from PyQt6.QtWidgets import QApplication  # noqa: E402

HERE = Path(__file__).parent
SAMPLES = HERE / "samples"

failures = []


def check(cond, msg):
    if not cond:
        failures.append(msg)
        print("   FAIL:", msg)


def geo(w):
    g = w.geometry()
    return (g.x(), g.y(), g.width(), g.height())


def main():
    app = QApplication(sys.argv)
    from PyQt6.QtWidgets import QStyleFactory
    if "windows11" in QStyleFactory.keys():
        app.setStyle("windows11")   # giống máy học sinh dùng Windows 11
    files = sorted(SAMPLES.glob("*.ui"))
    if not files:
        print("Không có file mẫu. Chạy trước: node tests/gen_samples.js")
        return 1

    for f in files:
        print("Nạp", f.name)
        try:
            win = uic.loadUi(str(f))
        except Exception as e:  # noqa: BLE001
            check(False, f"{f.name}: loadUi lỗi: {e!r}")
            continue
        print("   OK –", type(win).__name__, repr(win.windowTitle()))

        if f.name == "all_widgets.ui":
            for name in ["lbl1", "btn1", "txt1", "txt2", "spn1", "chk1", "rad1", "cbo1", "lst1", "grp1",
                         "img1", "line1", "prg1", "lcd1", "dbl1", "sld1", "dial1", "date1", "tbl1", "frm1", "tabw1"]:
                check(hasattr(win, name), f"thiếu win.{name}")
            check(win.cbo1.count() == 3, "cbo1 phải có 3 mục")
            check(win.lst1.count() == 3, "lst1 phải có 3 mục")
            check(win.tabw1.count() == 2, "tabw1 phải có 2 thẻ")

        if f.name == "nhieu_loai.ui":
            from PyQt6.QtWidgets import QFrame, QLabel
            check(win.tabwChinh.count() == 2 and win.tabwChinh.tabText(0) == "Thẻ 1", "2 thẻ, tên thẻ")
            check(win.btnTrang1.parent() is win.tabwChinh.widget(0), "btnTrang1 nằm ở thẻ 1")
            check(win.sldDoc.parent() is win.tabwChinh.widget(1), "sldDoc nằm ở thẻ 2")
            check(win.sldDoc.orientation() == Qt.Orientation.Vertical and win.sldDoc.value() == 20, "thanh trượt dọc, giá trị 20")
            check(win.lblTrongKhung.parent() is win.frmMau, "chữ nằm trong khung trơn")
            check(win.frmMau.frameShape() == QFrame.Shape.Box, "khung viền hộp")
            check(not win.imgLogo.pixmap().isNull(), "ảnh nạp được (anh.png cùng thư mục)")
            check(win.imgLogo.hasScaledContents(), "ảnh co giãn")
            check(isinstance(win.lineNgang, QFrame) and win.lineNgang.frameShape() == QFrame.Shape.HLine, "đường kẻ ngang")
            check(win.lineDoc.frameShape() == QFrame.Shape.VLine, "đường kẻ dọc")
            check(win.prgTai.value() == 60, "thanh tiến trình 60")
            check(win.lcdDem.intValue() == 123 and win.lcdDem.digitCount() == 4, "đồng hồ số 123")
            check(abs(win.dblGia.value() - 3.5) < 1e-9 and win.dblGia.decimals() == 1, "ô số thập phân 3.5")
            check(win.dialAmLuong.value() == 30, "núm xoay 30")
            d = win.dateSinh.date()
            check((d.year(), d.month(), d.day()) == (2013, 9, 5), f"ngày sinh {d.toString()}")
            check(win.tblDiem.rowCount() == 4 and win.tblDiem.columnCount() == 2, "bảng 4x2")
            check(win.tblDiem.horizontalHeaderItem(0).text() == "Họ tên", "tên cột bảng")
            win.show(); app.processEvents()
            geo_tab = win.btnTrang1.mapTo(win, win.btnTrang1.rect().topLeft())
            check((geo_tab.x(), geo_tab.y()) == (10 + 2 + 10, 10 + 22 + 10), f"vị trí trong thẻ {geo_tab.x()},{geo_tab.y()}")

        if f.name == "chao_ban.ui":
            check(win.windowTitle() == 'Chào bạn <&> "Việt Nam"', "tiêu đề có ký tự đặc biệt")
            check(win.lblHoi.text() == "Nhập họ tên:", "chữ lblHoi")
            check(win.txtTen.placeholderText() == "Ví dụ: An", "placeholder txtTen")
            check(win.btnChao.text() == "Chào", "chữ btnChao")
            check(win.btnChao.font().bold() and win.btnChao.font().pointSize() == 12, "phông btnChao")
            check("#1e88e5" in win.btnChao.styleSheet(), "màu nền btnChao")
            check(bool(win.lblKetQua.alignment() & Qt.AlignmentFlag.AlignHCenter), "căn giữa lblKetQua")
            check(win.lblKetQua.font().italic(), "nghiêng lblKetQua")
            check(win.txtGhiChu.toPlainText() == "Dòng 1\nDòng 2", "nhiều dòng txtGhiChu")
            check(win.txtGhiChu.isReadOnly(), "chỉ đọc txtGhiChu")
            check((win.spnTuoi.minimum(), win.spnTuoi.maximum(), win.spnTuoi.value()) == (5, 15, 12), "spnTuoi")
            check(geo(win.btnChao) == (200, 50, 100, 32), f"vị trí btnChao {geo(win.btnChao)}")
            # Thử viết code như học sinh
            win.txtTen.setText("An")
            win.btnChao.clicked.connect(lambda: win.lblKetQua.setText("Xin chào " + win.txtTen.text()))
            win.btnChao.click()
            check(win.lblKetQua.text() == "Xin chào An", "bấm nút đổi chữ")

        if f.name == "nhom_long_nhau.ui":
            check(win.radNam.parent() is win.grpGioiTinh, "radNam nằm trong grpGioiTinh")
            check(win.chkDongY.parent() is win.grpTrong, "chkDongY nằm trong grpTrong")
            check(win.grpTrong.parent() is win.grpGioiTinh, "grpTrong lồng trong grpGioiTinh")
            check(win.radNam.isChecked() and not win.radNu.isChecked(), "radNam chọn sẵn")
            check(win.chkDongY.isChecked(), "chkDongY chọn sẵn")
            check([win.cboLop.itemText(i) for i in range(win.cboLop.count())] == ["6A", "7B", "8C"], "mục cboLop")
            check(win.lstMon.item(2).text() == "Tin học", "mục lstMon")
            check(geo(win.chkDongY) == (10, 30, 120, 24), f"vị trí tương đối chkDongY {geo(win.chkDongY)}")
            win.radNu.click()
            check(not win.radNam.isChecked(), "nút chọn một loại trừ nhau")

    print()
    if failures:
        print(f"CÓ {len(failures)} LỖI")
        return 1
    print(f"TẤT CẢ {len(files)} FILE ĐỀU NẠP ĐƯỢC BẰNG PyQt6 – OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
