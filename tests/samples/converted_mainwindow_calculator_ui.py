# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'converted_mainwindow_calculator.ui'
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
from PySide6.QtWidgets import (QApplication, QCheckBox, QLabel, QLineEdit,
    QPushButton, QSizePolicy, QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(320, 366)
        self.lblTieuDe = QLabel(Form)
        self.lblTieuDe.setObjectName(u"lblTieuDe")
        self.lblTieuDe.setGeometry(QRect(9, 9, 302, 28))
        font = QFont()
        font.setPointSize(16)
        font.setBold(True)
        self.lblTieuDe.setFont(font)
        self.lblTieuDe.setAlignment(Qt.AlignCenter)
        self.txtSo = QLineEdit(Form)
        self.txtSo.setObjectName(u"txtSo")
        self.txtSo.setGeometry(QRect(9, 43, 215, 26))
        self.btnXoa = QPushButton(Form)
        self.btnXoa.setObjectName(u"btnXoa")
        self.btnXoa.setGeometry(QRect(230, 43, 81, 26))
        self.btn7 = QPushButton(Form)
        self.btn7.setObjectName(u"btn7")
        self.btn7.setGeometry(QRect(9, 85, 97, 26))
        self.btn8 = QPushButton(Form)
        self.btn8.setObjectName(u"btn8")
        self.btn8.setGeometry(QRect(112, 85, 96, 26))
        self.btn9 = QPushButton(Form)
        self.btn9.setObjectName(u"btn9")
        self.btn9.setGeometry(QRect(214, 85, 97, 26))
        self.btn4 = QPushButton(Form)
        self.btn4.setObjectName(u"btn4")
        self.btn4.setGeometry(QRect(9, 117, 97, 26))
        self.btn5 = QPushButton(Form)
        self.btn5.setObjectName(u"btn5")
        self.btn5.setGeometry(QRect(112, 117, 96, 26))
        self.btn6 = QPushButton(Form)
        self.btn6.setObjectName(u"btn6")
        self.btn6.setGeometry(QRect(214, 117, 97, 26))
        self.btnBang = QPushButton(Form)
        self.btnBang.setObjectName(u"btnBang")
        self.btnBang.setGeometry(QRect(9, 149, 302, 50))
        self.chkAm = QCheckBox(Form)
        self.chkAm.setObjectName(u"chkAm")
        self.chkAm.setGeometry(QRect(208, 333, 103, 24))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"M\u00e1y t\u00ednh", None))
        self.lblTieuDe.setText(QCoreApplication.translate("Form", u"M\u00c1Y T\u00cdNH", None))
        self.btnXoa.setText(QCoreApplication.translate("Form", u"C", None))
        self.btn7.setText(QCoreApplication.translate("Form", u"7", None))
        self.btn8.setText(QCoreApplication.translate("Form", u"8", None))
        self.btn9.setText(QCoreApplication.translate("Form", u"9", None))
        self.btn4.setText(QCoreApplication.translate("Form", u"4", None))
        self.btn5.setText(QCoreApplication.translate("Form", u"5", None))
        self.btn6.setText(QCoreApplication.translate("Form", u"6", None))
        self.btnBang.setText(QCoreApplication.translate("Form", u"=", None))
        self.chkAm.setText(QCoreApplication.translate("Form", u"B\u1eadt \u00e2m thanh", None))
    # retranslateUi

