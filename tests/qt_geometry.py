"""In ra vị trí thật (do Qt tính) của mọi đối tượng trong các file .ui -> JSON.
Chạy: python tests/qt_geometry.py tests/layout_samples/*.ui"""
import json
import sys

from PyQt6 import uic
from PyQt6.QtCore import QPoint
from PyQt6.QtWidgets import QApplication, QMainWindow, QWidget

app = QApplication(sys.argv[:1])
out = {}
for path in sys.argv[1:]:
    win = uic.loadUi(path)
    win.show()
    app.processEvents()
    ref = win.centralWidget() if isinstance(win, QMainWindow) else win
    res = {"__form__": [ref.width(), ref.height()]}
    for w in win.findChildren(QWidget):
        n = w.objectName()
        if not n or n.startswith("qt_") or w.window() is not win:
            continue
        p = w.mapTo(ref, QPoint(0, 0)) if ref.isAncestorOf(w) else None
        if p is None:
            continue
        res[n] = [p.x(), p.y(), w.width(), w.height()]
    out[path.replace("\\", "/").split("/")[-1]] = res
    win.close()
print(json.dumps(out, ensure_ascii=False))
