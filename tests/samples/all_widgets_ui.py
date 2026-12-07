# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'all_widgets.ui'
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
from PySide6.QtWidgets import (QApplication, QCheckBox, QComboBox, QDateEdit,
    QDial, QDoubleSpinBox, QFrame, QGroupBox,
    QHeaderView, QLCDNumber, QLabel, QLineEdit,
    QListWidget, QListWidgetItem, QProgressBar, QPushButton,
    QRadioButton, QSizePolicy, QSlider, QSpinBox,
    QTabWidget, QTableWidget, QTableWidgetItem, QTextEdit,
    QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(480, 360)
        self.grp1 = QGroupBox(Form)
        self.grp1.setObjectName(u"grp1")
        self.grp1.setGeometry(QRect(10, 550, 220, 150))
        self.frm1 = QFrame(Form)
        self.frm1.setObjectName(u"frm1")
        self.frm1.setGeometry(QRect(240, 550, 200, 120))
        self.frm1.setFrameShape(QFrame.Shape.StyledPanel)
        self.frm1.setFrameShadow(QFrame.Shadow.Raised)
        self.tabw1 = QTabWidget(Form)
        self.tabw1.setObjectName(u"tabw1")
        self.tabw1.setGeometry(QRect(10, 610, 300, 200))
        self.tab1 = QWidget()
        self.tab1.setObjectName(u"tab1")
        self.tabw1.addTab(self.tab1, "")
        self.tab2 = QWidget()
        self.tab2.setObjectName(u"tab2")
        self.tabw1.addTab(self.tab2, "")
        self.lbl1 = QLabel(Form)
        self.lbl1.setObjectName(u"lbl1")
        self.lbl1.setGeometry(QRect(10, 10, 100, 24))
        self.img1 = QLabel(Form)
        self.img1.setObjectName(u"img1")
        self.img1.setGeometry(QRect(240, 10, 120, 90))
        self.img1.setScaledContents(True)
        self.line1 = QFrame(Form)
        self.line1.setObjectName(u"line1")
        self.line1.setGeometry(QRect(10, 70, 200, 16))
        self.line1.setFrameShape(QFrame.Shape.HLine)
        self.line1.setFrameShadow(QFrame.Shadow.Sunken)
        self.prg1 = QProgressBar(Form)
        self.prg1.setObjectName(u"prg1")
        self.prg1.setGeometry(QRect(240, 70, 160, 24))
        self.prg1.setMinimum(0)
        self.prg1.setMaximum(100)
        self.prg1.setValue(24)
        self.lcd1 = QLCDNumber(Form)
        self.lcd1.setObjectName(u"lcd1")
        self.lcd1.setGeometry(QRect(10, 130, 100, 40))
        self.lcd1.setDigitCount(5)
        self.btn1 = QPushButton(Form)
        self.btn1.setObjectName(u"btn1")
        self.btn1.setGeometry(QRect(240, 130, 100, 32))
        self.chk1 = QCheckBox(Form)
        self.chk1.setObjectName(u"chk1")
        self.chk1.setGeometry(QRect(10, 190, 120, 24))
        self.rad1 = QRadioButton(Form)
        self.rad1.setObjectName(u"rad1")
        self.rad1.setGeometry(QRect(240, 190, 120, 24))
        self.txt1 = QLineEdit(Form)
        self.txt1.setObjectName(u"txt1")
        self.txt1.setGeometry(QRect(10, 250, 160, 26))
        self.txt2 = QTextEdit(Form)
        self.txt2.setObjectName(u"txt2")
        self.txt2.setGeometry(QRect(240, 250, 200, 100))
        self.spn1 = QSpinBox(Form)
        self.spn1.setObjectName(u"spn1")
        self.spn1.setGeometry(QRect(10, 310, 80, 26))
        self.spn1.setMinimum(0)
        self.spn1.setMaximum(99)
        self.dbl1 = QDoubleSpinBox(Form)
        self.dbl1.setObjectName(u"dbl1")
        self.dbl1.setGeometry(QRect(240, 310, 90, 26))
        self.dbl1.setDecimals(2)
        self.dbl1.setMinimum(0.000000000000000)
        self.dbl1.setMaximum(99.989999999999995)
        self.cbo1 = QComboBox(Form)
        self.cbo1.addItem("")
        self.cbo1.addItem("")
        self.cbo1.addItem("")
        self.cbo1.setObjectName(u"cbo1")
        self.cbo1.setGeometry(QRect(10, 370, 140, 26))
        self.sld1 = QSlider(Form)
        self.sld1.setObjectName(u"sld1")
        self.sld1.setGeometry(QRect(240, 370, 160, 22))
        self.sld1.setMinimum(0)
        self.sld1.setMaximum(99)
        self.sld1.setOrientation(Qt.Orientation.Horizontal)
        self.dial1 = QDial(Form)
        self.dial1.setObjectName(u"dial1")
        self.dial1.setGeometry(QRect(10, 430, 80, 80))
        self.dial1.setMinimum(0)
        self.dial1.setMaximum(99)
        self.date1 = QDateEdit(Form)
        self.date1.setObjectName(u"date1")
        self.date1.setGeometry(QRect(240, 430, 120, 26))
        self.date1.setDate(QDate(2026, 12, 7))
        self.date1.setCalendarPopup(True)
        self.lst1 = QListWidget(Form)
        QListWidgetItem(self.lst1)
        QListWidgetItem(self.lst1)
        QListWidgetItem(self.lst1)
        self.lst1.setObjectName(u"lst1")
        self.lst1.setGeometry(QRect(10, 490, 160, 120))
        self.tbl1 = QTableWidget(Form)
        if (self.tbl1.columnCount() < 2):
            self.tbl1.setColumnCount(2)
        __qtablewidgetitem = QTableWidgetItem()
        self.tbl1.setHorizontalHeaderItem(0, __qtablewidgetitem)
        __qtablewidgetitem1 = QTableWidgetItem()
        self.tbl1.setHorizontalHeaderItem(1, __qtablewidgetitem1)
        self.tbl1.setObjectName(u"tbl1")
        self.tbl1.setGeometry(QRect(240, 490, 260, 150))
        self.tbl1.setRowCount(3)

        self.retranslateUi(Form)

        self.tabw1.setCurrentIndex(0)


        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"T\u1ea5t c\u1ea3 \u0111\u1ed1i t\u01b0\u1ee3ng", None))
        self.grp1.setTitle(QCoreApplication.translate("Form", u"Khung nh\u00f3m", None))
        self.tabw1.setTabText(self.tabw1.indexOf(self.tab1), QCoreApplication.translate("Form", u"Th\u1ebb 1", None))
        self.tabw1.setTabText(self.tabw1.indexOf(self.tab2), QCoreApplication.translate("Form", u"Th\u1ebb 2", None))
        self.lbl1.setText(QCoreApplication.translate("Form", u"Ch\u1eef", None))
        self.img1.setText("")
        self.btn1.setText(QCoreApplication.translate("Form", u"N\u00fat", None))
        self.chk1.setText(QCoreApplication.translate("Form", u"\u0110\u00e1nh d\u1ea5u", None))
        self.rad1.setText(QCoreApplication.translate("Form", u"L\u1ef1a ch\u1ecdn", None))
        self.cbo1.setItemText(0, QCoreApplication.translate("Form", u"M\u1ee5c 1", None))
        self.cbo1.setItemText(1, QCoreApplication.translate("Form", u"M\u1ee5c 2", None))
        self.cbo1.setItemText(2, QCoreApplication.translate("Form", u"M\u1ee5c 3", None))

        self.date1.setDisplayFormat(QCoreApplication.translate("Form", u"dd/MM/yyyy", None))

        __sortingEnabled = self.lst1.isSortingEnabled()
        self.lst1.setSortingEnabled(False)
        ___qlistwidgetitem = self.lst1.item(0)
        ___qlistwidgetitem.setText(QCoreApplication.translate("Form", u"M\u1ee5c 1", None))
        ___qlistwidgetitem1 = self.lst1.item(1)
        ___qlistwidgetitem1.setText(QCoreApplication.translate("Form", u"M\u1ee5c 2", None))
        ___qlistwidgetitem2 = self.lst1.item(2)
        ___qlistwidgetitem2.setText(QCoreApplication.translate("Form", u"M\u1ee5c 3", None))
        self.lst1.setSortingEnabled(__sortingEnabled)

        ___qtablewidgetitem = self.tbl1.horizontalHeaderItem(0)
        ___qtablewidgetitem.setText(QCoreApplication.translate("Form", u"C\u1ed9t 1", None))
        ___qtablewidgetitem1 = self.tbl1.horizontalHeaderItem(1)
        ___qtablewidgetitem1.setText(QCoreApplication.translate("Form", u"C\u1ed9t 2", None))
    # retranslateUi

