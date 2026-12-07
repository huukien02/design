/* Chuyển mô hình -> nội dung file .ui (XML chuẩn Qt Designer). Không dùng DOM. */
window.DN = window.DN || {};

(function () {
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function prop(name, inner, ind) {
    return ind + '<property name="' + name + '">\n' + ind + ' ' + inner + '\n' + ind + '</property>\n';
  }
  function str(v) { return '<string>' + esc(v) + '</string>'; }
  function num(v) { return '<number>' + Math.round(v) + '</number>'; }
  function bool(v) { return '<bool>' + (v ? 'true' : 'false') + '</bool>'; }
  function dbl(v) { return '<double>' + (+v || 0) + '</double>'; }
  function orient(o) { return '<enum>Qt::Orientation::' + (o === 'v' ? 'Vertical' : 'Horizontal') + '</enum>'; }
  function dateXml(iso, ind) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '') || [0, 2000, 1, 1];
    return '<date>\n' + ind + '  <year>' + (+m[1]) + '</year>\n' + ind + '  <month>' + (+m[2]) + '</month>\n' +
      ind + '  <day>' + (+m[3]) + '</day>\n' + ind + ' </date>';
  }
  function minMax(w, i2, isDouble) {
    var f = isDouble ? dbl : num;
    return prop('minimum', f(w.min), i2) + prop('maximum', f(w.max), i2) + (w.value ? prop('value', f(w.value), i2) : '');
  }
  function kids(w, form, i2, tab) {
    var out = '';
    DN.childrenOf(w.id, form, tab).forEach(function (c) { out += widgetXml(c, i2, form); });
    return out;
  }

  function rect(x, y, w, h, ind) {
    return ind + '<property name="geometry">\n' +
      ind + ' <rect>\n' +
      ind + '  <x>' + Math.round(x) + '</x>\n' +
      ind + '  <y>' + Math.round(y) + '</y>\n' +
      ind + '  <width>' + Math.round(w) + '</width>\n' +
      ind + '  <height>' + Math.round(h) + '</height>\n' +
      ind + ' </rect>\n' +
      ind + '</property>\n';
  }

  var ALIGN = {
    left: 'Qt::AlignLeading|Qt::AlignLeft|Qt::AlignVCenter',
    center: 'Qt::AlignCenter',
    right: 'Qt::AlignRight|Qt::AlignTrailing|Qt::AlignVCenter'
  };

  function items(list, ind) {
    var out = '';
    (list || []).forEach(function (t) {
      out += ind + '<item>\n' + prop('text', str(t), ind + ' ') + ind + '</item>\n';
    });
    return out;
  }

  function widgetXml(w, ind, form) {
    var out = ind + '<widget class="' + DN.qtClass(w) + '" name="' + esc(w.name) + '">\n';
    var i2 = ind + ' ';
    out += rect(w.x, w.y, w.w, w.h, i2);

    if (w.fontSize || w.bold || w.italic || w.fontFamily) {
      var f = '<font>';
      if (w.fontFamily) f += '\n' + i2 + '  <family>' + esc(w.fontFamily) + '</family>';
      if (w.fontSize) f +='\n' + i2 + '  <pointsize>' + Math.round(w.fontSize) + '</pointsize>';
      if (w.italic) f += '\n' + i2 + '  <italic>true</italic>';
      if (w.bold) f += '\n' + i2 + '  <bold>true</bold>';
      f += '\n' + i2 + ' </font>';
      out += prop('font', f, i2);
    }

    // QSS gốc (giữ nguyên) + quy tắc màu do bảng thuộc tính đặt (ở cuối để được ưu tiên)
    var css = (w.styleSheet || '').trim();
    if (w.color || w.bg) {
      var own = '#' + w.name + ' { ';
      if (w.color) own += 'color: ' + w.color + '; ';
      if (w.bg) own += 'background-color: ' + w.bg + '; ';
      own += '}';
      css = css ? (css.indexOf('{') < 0 ? '* { ' + css + ' }' : css) + '\n' + own : own;
    }
    if (css) out += prop('styleSheet', str(css), i2);

    switch (w.type) {
      case 'QLabel':
        out += prop('text', str(w.text || ''), i2);
        if (w.align && w.align !== 'left') out += prop('alignment', '<set>' + ALIGN[w.align] + '</set>', i2);
        break;
      case 'QPushButton':
      case 'QCheckBox':
      case 'QRadioButton':
        out += prop('text', str(w.text || ''), i2);
        if (w.checked && w.type !== 'QPushButton') out += prop('checked', bool(true), i2);
        break;
      case 'QLineEdit':
        if (w.text) out += prop('text', str(w.text), i2);
        if (w.placeholder) out += prop('placeholderText', str(w.placeholder), i2);
        if (w.readOnly) out += prop('readOnly', bool(true), i2);
        break;
      case 'QTextEdit':
        if (w.readOnly) out += prop('readOnly', bool(true), i2);
        if (w.text) out += prop('plainText', str(w.text), i2);
        if (w.placeholder) out += prop('placeholderText', str(w.placeholder), i2);
        break;
      case 'QSpinBox':
        out += prop('minimum', num(w.min), i2);
        out += prop('maximum', num(w.max), i2);
        if (w.value) out += prop('value', num(w.value), i2);
        break;
      case 'QComboBox':
      case 'QListWidget':
        out += items(w.items, i2);
        break;
      case 'QGroupBox':
        out += prop('title', str(w.text || ''), i2);
        out += kids(w, form, i2);
        break;
      case 'Image':
        out += prop('text', str(''), i2);
        if (w.image) out += prop('pixmap', '<pixmap>' + esc(w.image) + '</pixmap>', i2);
        out += prop('scaledContents', bool(w.scaled !== false), i2);
        break;
      case 'Line':
        out += prop('orientation', orient(w.orient), i2);
        break;
      case 'QProgressBar':
      case 'QDial':
        out += minMax(w, i2);
        break;
      case 'QSlider':
        out += minMax(w, i2);
        out += prop('orientation', orient(w.orient), i2);
        break;
      case 'QDoubleSpinBox':
        out += prop('decimals', num(w.decimals != null ? w.decimals : 2), i2);
        out += minMax(w, i2, true);
        break;
      case 'QLCDNumber':
        out += prop('digitCount', num(w.digits || 5), i2);
        if (w.value) out += prop('intValue', num(w.value), i2);
        break;
      case 'QDateEdit':
        out += prop('date', dateXml(w.date, i2), i2);
        out += prop('displayFormat', str('dd/MM/yyyy'), i2);
        out += prop('calendarPopup', bool(w.calendar !== false), i2);
        break;
      case 'QTableWidget':
        out += prop('rowCount', num(w.rows || 0), i2);
        (w.columns || []).forEach(function (t) {
          out += i2 + '<column>\n' + prop('text', str(t), i2 + ' ') + i2 + '</column>\n';
        });
        break;
      case 'QFrame':
        out += prop('frameShape', '<enum>QFrame::Shape::' + (w.shape || 'StyledPanel') + '</enum>', i2);
        out += prop('frameShadow', '<enum>QFrame::Shadow::' + (w.shape === 'Panel' ? 'Sunken' : 'Raised') + '</enum>', i2);
        out += kids(w, form, i2);
        break;
      case 'QTabWidget':
        out += prop('currentIndex', num(w.currentTab || 0), i2);
        (w.tabs || []).forEach(function (t, i) {
          out += i2 + '<widget class="QWidget" name="' + esc(t.name) + '">\n';
          out += i2 + ' <attribute name="title">\n' + i2 + '  ' + str(t.title) + '\n' + i2 + ' </attribute>\n';
          out += kids(w, form, i2 + ' ', i);
          out += i2 + '</widget>\n';
        });
        break;
    }
    out += ind + '</widget>\n';
    return out;
  }

  DN.toUiXml = function (form) {
    form = form || DN.state.form;
    var out = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<ui version="4.0">\n' +
      ' <class>Form</class>\n' +
      ' <widget class="QWidget" name="Form">\n';
    out += rect(0, 0, form.w, form.h, '  ');
    var ff = form.font;
    if (ff && (ff.size || ff.bold || ff.italic || ff.family)) {
      var fx = '<font>';
      if (ff.family) fx += '\n    <family>' + esc(ff.family) + '</family>';
      if (ff.size) fx += '\n    <pointsize>' + Math.round(ff.size) + '</pointsize>';
      if (ff.italic) fx += '\n    <italic>true</italic>';
      if (ff.bold) fx += '\n    <bold>true</bold>';
      out += prop('font', fx + '\n   </font>', '  ');
    }
    out += prop('windowTitle', str(form.title || ''), '  ');
    if ((form.styleSheet || '').trim()) out += prop('styleSheet', str(form.styleSheet.trim()), '  ');
    DN.childrenOf(null, form).forEach(function (w) { out += widgetXml(w, '  ', form); });
    out += ' </widget>\n <resources/>\n <connections/>\n</ui>\n';
    return out;
  };
})();
