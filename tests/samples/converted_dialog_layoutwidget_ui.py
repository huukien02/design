# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'converted_dialog_layoutwidget.ui'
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
from PySide6.QtWidgets import (QApplication, QCheckBox, QGroupBox, QLabel,
    QPushButton, QRadioButton, QSizePolicy, QSlider,
    QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(420, 300)
        self.grpThem = QGroupBox(Form)
        self.grpThem.setObjectName(u"grpThem")
        self.grpThem.setGeometry(QRect(20, 110, 380, 170))
        self.chkA = QCheckBox(self.grpThem)
        self.chkA.setObjectName(u"chkA")
        self.chkA.setGeometry(QRect(11, 27, 358, 24))
        self.sldDiem = QSlider(self.grpThem)
        self.sldDiem.setObjectName(u"sldDiem")
        self.sldDiem.setGeometry(QRect(11, 57, 358, 16))
        self.sldDiem.setMinimum(0)
        self.sldDiem.setMaximum(99)
        self.sldDiem.setOrientation(Qt.Orientation.Horizontal)
        self.btnGui = QPushButton(self.grpThem)
        self.btnGui.setObjectName(u"btnGui")
        self.btnGui.setGeometry(QRect(11, 133, 358, 26))
        self.lblHoi = QLabel(Form)
        self.lblHoi.setObjectName(u"lblHoi")
        self.lblHoi.setGeometry(QRect(20, 20, 200, 20))
        self.radToan = QRadioButton(Form)
        self.radToan.setObjectName(u"radToan")
        self.radToan.setGeometry(QRect(20, 58, 103, 24))
        self.radVan = QRadioButton(Form)
        self.radVan.setObjectName(u"radVan")
        self.radVan.setGeometry(QRect(129, 58, 102, 24))
        self.radTin = QRadioButton(Form)
        self.radTin.setObjectName(u"radTin")
        self.radTin.setGeometry(QRect(237, 58, 103, 24))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"Ch\u1ecdn", None))
        self.grpThem.setTitle(QCoreApplication.translate("Form", u"Th\u00eam", None))
        self.chkA.setText(QCoreApplication.translate("Form", u"Tham gia CLB", None))
        self.btnGui.setText(QCoreApplication.translate("Form", u"G\u1eedi", None))
        self.lblHoi.setText(QCoreApplication.translate("Form", u"Em th\u00edch m\u00f4n n\u00e0o?", None))
        self.radToan.setText(QCoreApplication.translate("Form", u"To\u00e1n", None))
        self.radVan.setText(QCoreApplication.translate("Form", u"V\u0103n", None))
        self.radTin.setText(QCoreApplication.translate("Form", u"Tin h\u1ecdc", None))
    # retranslateUi

