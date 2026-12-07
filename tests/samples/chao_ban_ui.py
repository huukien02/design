# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'chao_ban.ui'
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
from PySide6.QtWidgets import (QApplication, QLabel, QLineEdit, QPushButton,
    QSizePolicy, QSpinBox, QTextEdit, QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(480, 360)
        self.lblHoi = QLabel(Form)
        self.lblHoi.setObjectName(u"lblHoi")
        self.lblHoi.setGeometry(QRect(20, 20, 100, 24))
        self.txtTen = QLineEdit(Form)
        self.txtTen.setObjectName(u"txtTen")
        self.txtTen.setGeometry(QRect(20, 50, 160, 26))
        self.btnChao = QPushButton(Form)
        self.btnChao.setObjectName(u"btnChao")
        self.btnChao.setGeometry(QRect(200, 50, 100, 32))
        font = QFont()
        font.setPointSize(12)
        font.setBold(True)
        self.btnChao.setFont(font)
        self.lblKetQua = QLabel(Form)
        self.lblKetQua.setObjectName(u"lblKetQua")
        self.lblKetQua.setGeometry(QRect(20, 100, 300, 24))
        font1 = QFont()
        font1.setPointSize(16)
        font1.setItalic(True)
        self.lblKetQua.setFont(font1)
        self.lblKetQua.setAlignment(Qt.AlignCenter)
        self.txtGhiChu = QTextEdit(Form)
        self.txtGhiChu.setObjectName(u"txtGhiChu")
        self.txtGhiChu.setGeometry(QRect(20, 140, 200, 100))
        self.txtGhiChu.setReadOnly(True)
        self.spnTuoi = QSpinBox(Form)
        self.spnTuoi.setObjectName(u"spnTuoi")
        self.spnTuoi.setGeometry(QRect(240, 140, 80, 26))
        self.spnTuoi.setMinimum(5)
        self.spnTuoi.setMaximum(15)
        self.spnTuoi.setValue(12)

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"Ch\u00e0o b\u1ea1n <&> \"Vi\u1ec7t Nam\"", None))
        self.lblHoi.setText(QCoreApplication.translate("Form", u"Nh\u1eadp h\u1ecd t\u00ean:", None))
        self.txtTen.setPlaceholderText(QCoreApplication.translate("Form", u"V\u00ed d\u1ee5: An", None))
        self.btnChao.setStyleSheet(QCoreApplication.translate("Form", u"#btnChao { color: #ffffff; background-color: #1e88e5; }", None))
        self.btnChao.setText(QCoreApplication.translate("Form", u"Ch\u00e0o", None))
        self.lblKetQua.setStyleSheet(QCoreApplication.translate("Form", u"#lblKetQua { color: #e53935; }", None))
        self.lblKetQua.setText(QCoreApplication.translate("Form", u"...", None))
        self.txtGhiChu.setPlainText(QCoreApplication.translate("Form", u"D\u00f2ng 1\n"
"D\u00f2ng 2", None))
    # retranslateUi

