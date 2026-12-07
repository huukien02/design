# Đặt file này cùng thư mục với "giao_dien.ui"
# Cài thư viện (chỉ 1 lần): pip install PyQt6
from PyQt6 import uic
from PyQt6.QtWidgets import QApplication

app = QApplication([])
win = uic.loadUi("giao_dien.ui")

# Các đối tượng trong giao diện:
#   win.grp1  -> Khung nhóm
#   win.btnChao  -> Nút bấm
#   win.lbl1  -> Chữ
#   win.txtTen  -> Ô nhập 1 dòng
#   win.cbo1  -> Danh sách thả xuống
#   win.cbo2  -> Danh sách thả xuống


def khi_bam_btnChao():
    # Viết lệnh chạy khi bấm nút "Chào" ở đây
    chu = win.txtTen.text()
    win.lbl1.setText("Vừa nhập: " + chu)

win.btnChao.clicked.connect(khi_bam_btnChao)

win.show()
app.exec()