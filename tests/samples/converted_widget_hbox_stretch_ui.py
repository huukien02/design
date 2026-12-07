# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'converted_widget_hbox_stretch.ui'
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
from PySide6.QtWidgets import (QApplication, QLabel, QListWidget, QListWidgetItem,
    QPushButton, QSizePolicy, QTextEdit, QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(500, 260)
        self.lblTrai = QLabel(Form)
        self.lblTrai.setObjectName(u"lblTrai")
        self.lblTrai.setGeometry(QRect(11, 11, 157, 16))
        self.lstTrai = QListWidget(Form)
        self.lstTrai.setObjectName(u"lstTrai")
        self.lstTrai.setGeometry(QRect(11, 33, 157, 184))
        self.btnThem = QPushButton(Form)
        self.btnThem.setObjectName(u"btnThem")
        self.btnThem.setGeometry(QRect(11, 223, 157, 26))
        self.txtPhai = QTextEdit(Form)
        self.txtPhai.setObjectName(u"txtPhai")
        self.txtPhai.setGeometry(QRect(174, 11, 315, 238))

        self.retranslateUi(Form)

        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"Hai c\u1ed9t", None))
        self.lblTrai.setText(QCoreApplication.translate("Form", u"Danh s\u00e1ch", None))
        self.btnThem.setText(QCoreApplication.translate("Form", u"Th\u00eam", None))
    # retranslateUi

