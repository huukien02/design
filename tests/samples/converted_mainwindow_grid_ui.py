# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'converted_mainwindow_grid.ui'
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
        Form.resize(400, 279)
        self.label = QLabel(Form)
        self.label.setObjectName(u"label")
        self.label.setGeometry(QRect(9, 9, 54, 26))
        self.txtTen = QLineEdit(Form)
        self.txtTen.setObjectName(u"txtTen")
        self.txtTen.setGeometry(QRect(69, 9, 322, 26))
        self.label_2 = QLabel(Form)
        self.label_2.setObjectName(u"label_2")
        self.label_2.setGeometry(QRect(9, 41, 54, 26))
        self.spnNam = QSpinBox(Form)
        self.spnNam.setObjectName(u"spnNam")
        self.spnNam.setGeometry(QRect(69, 41, 322, 26))
        self.spnNam.setMinimum(0)
        self.spnNam.setMaximum(3000)
        self.btnTinh = QPushButton(Form)
        self.btnTinh.setObjectName(u"btnTinh")
        self.btnTinh.setGeometry(QRect(9, 73, 382, 26))
        self.txtKetQua = QTextEdit(Form)
        self.txtKetQua.setObjectName(u"txtKetQua")
        self.txtKetQua.setGeometry(QRect(9, 105, 382, 165))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"M\u00e1y t\u00ednh tu\u1ed5i", None))
        self.label.setText(QCoreApplication.translate("Form", u"H\u1ecd t\u00ean:", None))
        self.label_2.setText(QCoreApplication.translate("Form", u"N\u0103m sinh:", None))
        self.btnTinh.setText(QCoreApplication.translate("Form", u"T\u00ednh tu\u1ed5i", None))
    # retranslateUi

