# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'converted_widget_vbox_form.ui'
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
from PySide6.QtWidgets import (QApplication, QCheckBox, QComboBox, QGroupBox,
    QLabel, QLineEdit, QListWidget, QListWidgetItem,
    QPushButton, QSizePolicy, QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(360, 340)
        self.groupBox = QGroupBox(Form)
        self.groupBox.setObjectName(u"groupBox")
        self.groupBox.setGeometry(QRect(11, 11, 338, 126))
        self.lblTen = QLabel(self.groupBox)
        self.lblTen.setObjectName(u"lblTen")
        self.lblTen.setGeometry(QRect(11, 27, 22, 26))
        self.txtTen = QLineEdit(self.groupBox)
        self.txtTen.setObjectName(u"txtTen")
        self.txtTen.setGeometry(QRect(40, 27, 287, 26))
        self.lblLop = QLabel(self.groupBox)
        self.lblLop.setObjectName(u"lblLop")
        self.lblLop.setGeometry(QRect(11, 59, 23, 26))
        self.cboLop = QComboBox(self.groupBox)
        self.cboLop.addItem("")
        self.cboLop.addItem("")
        self.cboLop.setObjectName(u"cboLop")
        self.cboLop.setGeometry(QRect(40, 59, 287, 26))
        self.chkDongY = QCheckBox(self.groupBox)
        self.chkDongY.setObjectName(u"chkDongY")
        self.chkDongY.setGeometry(QRect(11, 91, 316, 24))
        self.lstMon = QListWidget(Form)
        self.lstMon.setObjectName(u"lstMon")
        self.lstMon.setGeometry(QRect(11, 143, 338, 154))
        self.btnOK = QPushButton(Form)
        self.btnOK.setObjectName(u"btnOK")
        self.btnOK.setGeometry(QRect(181, 303, 81, 26))
        self.btnHuy = QPushButton(Form)
        self.btnHuy.setObjectName(u"btnHuy")
        self.btnHuy.setGeometry(QRect(268, 303, 81, 26))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"\u0110\u0103ng k\u00fd", None))
        self.groupBox.setTitle(QCoreApplication.translate("Form", u"Th\u00f4ng tin", None))
        self.lblTen.setText(QCoreApplication.translate("Form", u"T\u00ean:", None))
        self.lblLop.setText(QCoreApplication.translate("Form", u"L\u1edbp:", None))
        self.cboLop.setItemText(0, QCoreApplication.translate("Form", u"6A", None))
        self.cboLop.setItemText(1, QCoreApplication.translate("Form", u"7B", None))

        self.chkDongY.setText(QCoreApplication.translate("Form", u"Em \u0111\u1ed3ng \u00fd n\u1ed9i quy", None))
        self.btnOK.setText(QCoreApplication.translate("Form", u"\u0110\u0103ng k\u00fd", None))
        self.btnHuy.setText(QCoreApplication.translate("Form", u"H\u1ee7y", None))
    # retranslateUi

