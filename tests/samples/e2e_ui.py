# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'e2e.ui'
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
from PySide6.QtWidgets import (QApplication, QComboBox, QGroupBox, QLabel,
    QLineEdit, QPushButton, QSizePolicy, QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(480, 360)
        self.grp1 = QGroupBox(Form)
        self.grp1.setObjectName(u"grp1")
        self.grp1.setGeometry(QRect(240, 40, 220, 150))
        self.btnChao = QPushButton(self.grp1)
        self.btnChao.setObjectName(u"btnChao")
        self.btnChao.setGeometry(QRect(20, 80, 140, 40))
        font = QFont()
        font.setBold(True)
        self.btnChao.setFont(font)
        self.lbl1 = QLabel(self.grp1)
        self.lbl1.setObjectName(u"lbl1")
        self.lbl1.setGeometry(QRect(10, 30, 100, 24))
        self.txtTen = QLineEdit(Form)
        self.txtTen.setObjectName(u"txtTen")
        self.txtTen.setGeometry(QRect(20, 30, 160, 26))
        self.cbo1 = QComboBox(Form)
        self.cbo1.addItem("")
        self.cbo1.addItem("")
        self.cbo1.addItem("")
        self.cbo1.setObjectName(u"cbo1")
        self.cbo1.setGeometry(QRect(20, 80, 140, 26))
        self.cbo2 = QComboBox(Form)
        self.cbo2.addItem("")
        self.cbo2.addItem("")
        self.cbo2.addItem("")
        self.cbo2.setObjectName(u"cbo2")
        self.cbo2.setGeometry(QRect(20, 110, 140, 26))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"C\u1eeda s\u1ed5", None))
        self.grp1.setTitle(QCoreApplication.translate("Form", u"Khung nh\u00f3m", None))
        self.btnChao.setStyleSheet(QCoreApplication.translate("Form", u"#btnChao { color: #ffffff; background-color: #1e88e5; }", None))
        self.btnChao.setText(QCoreApplication.translate("Form", u"Ch\u00e0o", None))
        self.lbl1.setText(QCoreApplication.translate("Form", u"Ch\u1eef", None))
        self.txtTen.setPlaceholderText(QCoreApplication.translate("Form", u"Nh\u1eadp t\u00ean\u2026", None))
        self.cbo1.setItemText(0, QCoreApplication.translate("Form", u"6A", None))
        self.cbo1.setItemText(1, QCoreApplication.translate("Form", u"7B", None))
        self.cbo1.setItemText(2, QCoreApplication.translate("Form", u"8C", None))

        self.cbo2.setItemText(0, QCoreApplication.translate("Form", u"6A", None))
        self.cbo2.setItemText(1, QCoreApplication.translate("Form", u"7B", None))
        self.cbo2.setItemText(2, QCoreApplication.translate("Form", u"8C", None))

    # retranslateUi

