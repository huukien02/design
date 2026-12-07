# -*- coding: utf-8 -*-

################################################################################
## Form generated from reading UI file 'nhieu_loai.ui'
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
from PySide6.QtWidgets import (QApplication, QDateEdit, QDial, QDoubleSpinBox,
    QFrame, QHeaderView, QLCDNumber, QLabel,
    QProgressBar, QPushButton, QSizePolicy, QSlider,
    QTabWidget, QTableWidget, QTableWidgetItem, QWidget)

class Ui_Form(object):
    def setupUi(self, Form):
        if not Form.objectName():
            Form.setObjectName(u"Form")
        Form.resize(640, 480)
        self.tabwChinh = QTabWidget(Form)
        self.tabwChinh.setObjectName(u"tabwChinh")
        self.tabwChinh.setGeometry(QRect(10, 10, 300, 200))
        self.tab1 = QWidget()
        self.tab1.setObjectName(u"tab1")
        self.btnTrang1 = QPushButton(self.tab1)
        self.btnTrang1.setObjectName(u"btnTrang1")
        self.btnTrang1.setGeometry(QRect(10, 10, 100, 32))
        self.tabwChinh.addTab(self.tab1, "")
        self.tab2 = QWidget()
        self.tab2.setObjectName(u"tab2")
        self.sldDoc = QSlider(self.tab2)
        self.sldDoc.setObjectName(u"sldDoc")
        self.sldDoc.setGeometry(QRect(10, 10, 22, 120))
        self.sldDoc.setMinimum(0)
        self.sldDoc.setMaximum(50)
        self.sldDoc.setValue(20)
        self.sldDoc.setOrientation(Qt.Orientation.Vertical)
        self.tabwChinh.addTab(self.tab2, "")
        self.frmMau = QFrame(Form)
        self.frmMau.setObjectName(u"frmMau")
        self.frmMau.setGeometry(QRect(320, 10, 200, 120))
        self.frmMau.setFrameShape(QFrame.Shape.Box)
        self.frmMau.setFrameShadow(QFrame.Shadow.Raised)
        self.lblTrongKhung = QLabel(self.frmMau)
        self.lblTrongKhung.setObjectName(u"lblTrongKhung")
        self.lblTrongKhung.setGeometry(QRect(10, 10, 100, 24))
        self.imgLogo = QLabel(Form)
        self.imgLogo.setObjectName(u"imgLogo")
        self.imgLogo.setGeometry(QRect(320, 140, 120, 90))
        self.imgLogo.setPixmap(QPixmap(u"anh.png"))
        self.imgLogo.setScaledContents(True)
        self.lineNgang = QFrame(Form)
        self.lineNgang.setObjectName(u"lineNgang")
        self.lineNgang.setGeometry(QRect(10, 220, 200, 16))
        self.lineNgang.setFrameShape(QFrame.Shape.HLine)
        self.lineNgang.setFrameShadow(QFrame.Shadow.Sunken)
        self.lineDoc = QFrame(Form)
        self.lineDoc.setObjectName(u"lineDoc")
        self.lineDoc.setGeometry(QRect(300, 220, 16, 100))
        self.lineDoc.setFrameShape(QFrame.Shape.VLine)
        self.lineDoc.setFrameShadow(QFrame.Shadow.Sunken)
        self.prgTai = QProgressBar(Form)
        self.prgTai.setObjectName(u"prgTai")
        self.prgTai.setGeometry(QRect(10, 250, 160, 24))
        self.prgTai.setMinimum(0)
        self.prgTai.setMaximum(100)
        self.prgTai.setValue(60)
        self.lcdDem = QLCDNumber(Form)
        self.lcdDem.setObjectName(u"lcdDem")
        self.lcdDem.setGeometry(QRect(10, 280, 100, 40))
        self.lcdDem.setDigitCount(4)
        self.lcdDem.setIntValue(123)
        self.dblGia = QDoubleSpinBox(Form)
        self.dblGia.setObjectName(u"dblGia")
        self.dblGia.setGeometry(QRect(120, 280, 90, 26))
        self.dblGia.setDecimals(1)
        self.dblGia.setMinimum(0.000000000000000)
        self.dblGia.setMaximum(1000.000000000000000)
        self.dblGia.setValue(3.500000000000000)
        self.dialAmLuong = QDial(Form)
        self.dialAmLuong.setObjectName(u"dialAmLuong")
        self.dialAmLuong.setGeometry(QRect(220, 280, 80, 80))
        self.dialAmLuong.setMinimum(0)
        self.dialAmLuong.setMaximum(99)
        self.dialAmLuong.setValue(30)
        self.dateSinh = QDateEdit(Form)
        self.dateSinh.setObjectName(u"dateSinh")
        self.dateSinh.setGeometry(QRect(10, 330, 120, 26))
        self.dateSinh.setDate(QDate(2013, 9, 5))
        self.dateSinh.setCalendarPopup(True)
        self.tblDiem = QTableWidget(Form)
        if (self.tblDiem.columnCount() < 2):
            self.tblDiem.setColumnCount(2)
        __qtablewidgetitem = QTableWidgetItem()
        self.tblDiem.setHorizontalHeaderItem(0, __qtablewidgetitem)
        __qtablewidgetitem1 = QTableWidgetItem()
        self.tblDiem.setHorizontalHeaderItem(1, __qtablewidgetitem1)
        self.tblDiem.setObjectName(u"tblDiem")
        self.tblDiem.setGeometry(QRect(320, 250, 260, 150))
        self.tblDiem.setRowCount(4)

        self.retranslateUi(Form)

        self.tabwChinh.setCurrentIndex(0)


        QMetaObject.connectSlotsByName(Form)
    # setupUi

    def retranslateUi(self, Form):
        Form.setWindowTitle(QCoreApplication.translate("Form", u"Nhi\u1ec1u lo\u1ea1i", None))
        self.btnTrang1.setText(QCoreApplication.translate("Form", u"N\u00fat", None))
        self.tabwChinh.setTabText(self.tabwChinh.indexOf(self.tab1), QCoreApplication.translate("Form", u"Th\u1ebb 1", None))
        self.tabwChinh.setTabText(self.tabwChinh.indexOf(self.tab2), QCoreApplication.translate("Form", u"Th\u1ebb 2", None))
        self.frmMau.setStyleSheet(QCoreApplication.translate("Form", u"#frmMau { background-color: #fdd835; }", None))
        self.lblTrongKhung.setText(QCoreApplication.translate("Form", u"Trong khung", None))
        self.imgLogo.setText("")
        self.dateSinh.setDisplayFormat(QCoreApplication.translate("Form", u"dd/MM/yyyy", None))
        ___qtablewidgetitem = self.tblDiem.horizontalHeaderItem(0)
        ___qtablewidgetitem.setText(QCoreApplication.translate("Form", u"H\u1ecd t\u00ean", None))
        ___qtablewidgetitem1 = self.tblDiem.horizontalHeaderItem(1)
        ___qtablewidgetitem1.setText(QCoreApplication.translate("Form", u"\u0110i\u1ec3m", None))
    # retranslateUi

