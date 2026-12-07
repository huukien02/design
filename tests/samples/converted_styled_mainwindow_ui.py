# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'converted_styled_mainwindow.ui'
##
## Created by: Qt User Interface Compiler version 6.12.0
##
## WARNING! All changes made in this file will be lost when recompiling UI file!
################################################################################

from PySide6.QtCore import (QCoreApplication, QDate, QDateTime, QLocale,
    QMetaObject, QObject, QPoint, QRect,
    QSize, QTime, QUrl, Qt)
from PySide6.QtGui import (QBrush, QColor, QConicalGradient, QCursor,
    QFont, QFontDatabase, QGradient, QIcon,
    QImage, QKeySequence, QLinearGradient, QPainter,
    QPalette, QPixmap, QRadialGradient, QTransform)
from PySide6.QtWidgets import (QApplication, QCheckBox, QFrame, QGroupBox,
    QLabel, QLineEdit, QPushButton, QSizePolicy,
    QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(420, 339)
        self.grpTaiKhoan = QGroupBox(Form)
        self.grpTaiKhoan.setObjectName(u"grpTaiKhoan")
        self.grpTaiKhoan.setGeometry(QRect(9, 51, 402, 96))
        self.lblTen = QLabel(self.grpTaiKhoan)
        self.lblTen.setObjectName(u"lblTen")
        self.lblTen.setGeometry(QRect(11, 27, 24, 26))
        self.txtTen = QLineEdit(self.grpTaiKhoan)
        self.txtTen.setObjectName(u"txtTen")
        self.txtTen.setGeometry(QRect(75, 27, 316, 26))
        self.lblMatKhau = QLabel(self.grpTaiKhoan)
        self.lblMatKhau.setObjectName(u"lblMatKhau")
        self.lblMatKhau.setGeometry(QRect(11, 59, 58, 26))
        self.txtMatKhau = QLineEdit(self.grpTaiKhoan)
        self.txtMatKhau.setObjectName(u"txtMatKhau")
        self.txtMatKhau.setGeometry(QRect(75, 59, 316, 26))
        self.frameNut = QFrame(Form)
        self.frameNut.setObjectName(u"frameNut")
        self.frameNut.setGeometry(QRect(9, 153, 402, 48))
        self.frameNut.setFrameShape(QFrame.Shape.NoFrame)
        self.frameNut.setFrameShadow(QFrame.Shadow.Raised)
        self.btnDangNhap = QPushButton(self.frameNut)
        self.btnDangNhap.setObjectName(u"btnDangNhap")
        self.btnDangNhap.setGeometry(QRect(9, 9, 189, 30))
        self.btnThoat = QPushButton(self.frameNut)
        self.btnThoat.setObjectName(u"btnThoat")
        self.btnThoat.setGeometry(QRect(204, 9, 189, 30))
        self.lblTieuDe = QLabel(Form)
        self.lblTieuDe.setObjectName(u"lblTieuDe")
        self.lblTieuDe.setGeometry(QRect(9, 9, 402, 36))
        self.lblTieuDe.setAlignment(Qt.AlignCenter)
        self.chkNho = QCheckBox(Form)
        self.chkNho.setObjectName(u"chkNho")
        self.chkNho.setGeometry(QRect(9, 207, 402, 24))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"\u0110\u0103ng nh\u1eadp", None))
        Form.setStyleSheet(QCoreApplication.translate("Form", u"QWidget#Form { background-color: qlineargradient(spread:pad, x1:0, y1:0, x2:0, y2:1, stop:0 #e0f2ff, stop:1 #b3d9ff); }\n"
"QLabel { color: rgb(20, 40, 120); font-weight: bold; }\n"
"QLineEdit { border: 2px solid #5b9bd5; border-radius: 10px; padding: 2px 8px; background: white; }\n"
"QPushButton {\n"
"  background-color: rgba(46, 125, 50, 255);\n"
"  color: white;\n"
"  border-radius: 12px;\n"
"  font: bold 11pt \"Segoe UI\";\n"
"}\n"
"QPushButton:hover { background-color: #43a047; }\n"
"QPushButton#btnThoat { background-color: rgb(198, 40, 40); }", None))
        self.grpTaiKhoan.setStyleSheet(QCoreApplication.translate("Form", u"QGroupBox { border: 2px dashed #8e24aa; border-radius: 6px; margin-top: 8px; background: rgba(255,255,255,120); }", None))
        self.grpTaiKhoan.setTitle(QCoreApplication.translate("Form", u"T\u00e0i kho\u1ea3n", None))
        self.lblTen.setText(QCoreApplication.translate("Form", u"T\u00ean:", None))
        self.lblMatKhau.setText(QCoreApplication.translate("Form", u"M\u1eadt kh\u1ea9u:", None))
        self.frameNut.setStyleSheet(QCoreApplication.translate("Form", u"QPushButton { min-height: 30px; }", None))
        self.btnDangNhap.setText(QCoreApplication.translate("Form", u"\u0110\u0103ng nh\u1eadp", None))
        self.btnThoat.setText(QCoreApplication.translate("Form", u"Tho\u00e1t", None))
        self.lblTieuDe.setStyleSheet(QCoreApplication.translate("Form", u"font-size: 20pt; color: #e65100;", None))
        self.lblTieuDe.setText(QCoreApplication.translate("Form", u"\u0110\u0102NG NH\u1eacP", None))
        self.chkNho.setStyleSheet(QCoreApplication.translate("Form", u"color: #2e7d32; font-style: italic;", None))
        self.chkNho.setText(QCoreApplication.translate("Form", u"Nh\u1edb m\u1eadt kh\u1ea9u", None))
    # retranslateUi

