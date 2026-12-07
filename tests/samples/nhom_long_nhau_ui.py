# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'nhom_long_nhau.ui'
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
    QListWidget, QListWidgetItem, QRadioButton, QSizePolicy,
    QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(480, 360)
        self.grpGioiTinh = QGroupBox(Form)
        self.grpGioiTinh.setObjectName(u"grpGioiTinh")
        self.grpGioiTinh.setGeometry(QRect(10, 10, 300, 200))
        self.grpTrong = QGroupBox(self.grpGioiTinh)
        self.grpTrong.setObjectName(u"grpTrong")
        self.grpTrong.setGeometry(QRect(120, 30, 160, 120))
        self.chkDongY = QCheckBox(self.grpTrong)
        self.chkDongY.setObjectName(u"chkDongY")
        self.chkDongY.setGeometry(QRect(10, 30, 120, 24))
        self.chkDongY.setChecked(True)
        self.cboLop = QComboBox(self.grpTrong)
        self.cboLop.addItem("")
        self.cboLop.addItem("")
        self.cboLop.addItem("")
        self.cboLop.setObjectName(u"cboLop")
        self.cboLop.setGeometry(QRect(10, 60, 140, 26))
        self.radNam = QRadioButton(self.grpGioiTinh)
        self.radNam.setObjectName(u"radNam")
        self.radNam.setGeometry(QRect(10, 30, 120, 24))
        self.radNam.setChecked(True)
        self.radNu = QRadioButton(self.grpGioiTinh)
        self.radNu.setObjectName(u"radNu")
        self.radNu.setGeometry(QRect(10, 60, 120, 24))
        self.lstMon = QListWidget(Form)
        QListWidgetItem(self.lstMon)
        QListWidgetItem(self.lstMon)
        QListWidgetItem(self.lstMon)
        self.lstMon.setObjectName(u"lstMon")
        self.lstMon.setGeometry(QRect(320, 10, 160, 120))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"C\u1eeda s\u1ed5", None))
        self.grpGioiTinh.setTitle(QCoreApplication.translate("Form", u"Gi\u1edbi t\u00ednh", None))
        self.grpTrong.setStyleSheet(QCoreApplication.translate("Form", u"#grpTrong { background-color: #fdd835; }", None))
        self.grpTrong.setTitle(QCoreApplication.translate("Form", u"B\u00ean trong", None))
        self.chkDongY.setText(QCoreApplication.translate("Form", u"\u0110\u1ed3ng \u00fd", None))
        self.cboLop.setItemText(0, QCoreApplication.translate("Form", u"6A", None))
        self.cboLop.setItemText(1, QCoreApplication.translate("Form", u"7B", None))
        self.cboLop.setItemText(2, QCoreApplication.translate("Form", u"8C", None))

        self.radNam.setText(QCoreApplication.translate("Form", u"Nam", None))
        self.radNu.setText(QCoreApplication.translate("Form", u"N\u1eef", None))

        __sortingEnabled = self.lstMon.isSortingEnabled()
        self.lstMon.setSortingEnabled(False)
        ___qlistwidgetitem = self.lstMon.item(0)
        ___qlistwidgetitem.setText(QCoreApplication.translate("Form", u"To\u00e1n", None))
        ___qlistwidgetitem1 = self.lstMon.item(1)
        ___qlistwidgetitem1.setText(QCoreApplication.translate("Form", u"V\u0103n", None))
        ___qlistwidgetitem2 = self.lstMon.item(2)
        ___qlistwidgetitem2.setText(QCoreApplication.translate("Form", u"Tin h\u1ecdc", None))
        self.lstMon.setSortingEnabled(__sortingEnabled)

    # retranslateUi

