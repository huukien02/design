/* Mô hình dữ liệu: cửa sổ (form) và các đối tượng. Không dùng DOM. */
window.DN = window.DN || {};

DN.newForm = function () {
  return { title: 'Cửa sổ', w: 480, h: 360, widgets: [] };
};

DN.state = {
  form: DN.newForm(),
  selection: [],      // danh sách id đang chọn
  grid: true,
  preview: false,
  clipboard: null
};

/* Ảnh đã chọn: tên file -> dataURL (chỉ để hiển thị; file .ui chỉ ghi tên file) */
DN.images = {};

DN._nextId = 1;
DN.newId = function () { return 'w' + (DN._nextId++); };

DN.find = function (id) {
  return DN.state.form.widgets.find(function (w) { return w.id === id; }) || null;
};

/* Con trực tiếp của parentId (null = cửa sổ). Khung nhóm luôn nằm dưới các đối tượng khác. */
DN.childrenOf = function (parentId, form, tab) {
  form = form || DN.state.form;
  var list = form.widgets.filter(function (w) {
    return (w.parent || null) === (parentId || null) && (tab === undefined || (w.tab || 0) === tab);
  });
  var groups = list.filter(function (w) { return DN.SPEC[w.type].container; });
  var others = list.filter(function (w) { return !DN.SPEC[w.type].container; });
  return groups.concat(others);
};

DN.descendantIds = function (id, form) {
  form = form || DN.state.form;
  var out = [];
  var stack = [id];
  while (stack.length) {
    var cur = stack.pop();
    form.widgets.forEach(function (w) {
      if (w.parent === cur) { out.push(w.id); stack.push(w.id); }
    });
  }
  return out;
};

/* Vị trí tuyệt đối (so với góc cửa sổ) */
DN.absPos = function (w) {
  var x = 0, y = 0;
  while (w) {
    x += w.x; y += w.y;
    w = w.parent ? DN.find(w.parent) : null;
    if (w) { var o = DN.contentOffset(w); x += o.x; y += o.y; }
  }
  return { x: x, y: y };
};

/* Đối tượng có đang hiện không (nằm trong thẻ đang mở) */
DN.isShown = function (w) {
  while (w && w.parent) {
    var p = DN.find(w.parent);
    if (p && p.type === 'QTabWidget' && (w.tab || 0) !== (p.currentTab || 0)) return false;
    w = p;
  }
  return true;
};

DN.todayISO = function () {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

/* Phông chữ thực tế: như Qt, đối tượng lấy phông của khung chứa / cửa sổ nếu không tự đặt */
DN.effectiveFont = function (w) {
  var f = { size: null, bold: false, italic: false, family: null };
  var cur = w;
  while (cur) {
    if (f.size == null && cur.fontSize) f.size = cur.fontSize;
    if (!f.family && cur.fontFamily) f.family = cur.fontFamily;
    f.bold = f.bold || !!cur.bold;
    f.italic = f.italic || !!cur.italic;
    cur = cur.parent ? DN.find(cur.parent) : null;
  }
  var ff = DN.state.form.font;
  if (ff) {
    if (f.size == null && ff.size) f.size = ff.size;
    if (!f.family && ff.family) f.family = ff.family;
    f.bold = f.bold || !!ff.bold;
    f.italic = f.italic || !!ff.italic;
  }
  if (f.size == null) f.size = DN.DEFAULT_PT;
  return f;
};

DN.usedNames = function (exceptId) {
  var s = new Set(['Form']);
  DN.state.form.widgets.forEach(function (w) {
    if (w.id !== exceptId) s.add(w.name);
    (w.tabs || []).forEach(function (t) { s.add(t.name); });
  });
  return s;
};

DN.uniqueName = function (prefix, used) {
  var n = 1;
  while (used.has(prefix + n)) n++;
  return prefix + n;
};

DN.createWidget = function (type, x, y, parentId) {
  var spec = DN.SPEC[type];
  var w = {
    id: DN.newId(), type: type,
    name: DN.uniqueName(spec.prefix, DN.usedNames()),
    x: Math.round(x), y: Math.round(y), w: spec.w, h: spec.h,
    parent: parentId || null,
    fontSize: null, bold: false, italic: false, color: null, bg: null
  };
  var d = JSON.parse(JSON.stringify(spec.defaults));
  Object.keys(d).forEach(function (k) { w[k] = d[k]; });
  if (type === 'QTabWidget') {
    var used = DN.usedNames();
    used.add(w.name);
    w.tabs = [1, 2].map(function (i) {
      var n = DN.uniqueName('tab', used); used.add(n);
      return { name: n, title: 'Thẻ ' + i };
    });
  }
  if (type === 'QDateEdit' && !w.date) w.date = DN.todayISO();
  var par = parentId ? DN.find(parentId) : null;
  if (par && par.type === 'QTabWidget') w.tab = par.currentTab || 0;
  DN.state.form.widgets.push(w);
  return w;
};

DN.removeWidgets = function (ids) {
  var all = new Set();
  ids.forEach(function (id) { all.add(id); DN.descendantIds(id).forEach(function (d) { all.add(d); }); });
  DN.state.form.widgets = DN.state.form.widgets.filter(function (w) { return !all.has(w.id); });
  DN.state.selection = DN.state.selection.filter(function (id) { return !all.has(id); });
};

/* ---- Kiểm tra tên đối tượng ---- */
DN.PY_KEYWORDS = ['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from',
  'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise',
  'return', 'try', 'while', 'with', 'yield', 'print', 'input', 'int', 'str', 'float', 'list',
  'len', 'range', 'win', 'app', 'uic'];

/* Tên trùng với lệnh có sẵn của cửa sổ Qt -> sẽ che mất lệnh đó (vd: win.close()) */
DN.QT_RESERVED = ['show', 'hide', 'close', 'update', 'repaint', 'move', 'resize', 'size',
  'width', 'height', 'x', 'y', 'pos', 'rect', 'font', 'text', 'title', 'layout', 'parent',
  'children', 'style', 'palette', 'cursor', 'raise_', 'lower', 'setText', 'setFocus',
  'isVisible', 'setVisible', 'setEnabled', 'isEnabled', 'windowTitle', 'setWindowTitle',
  'objectName', 'setObjectName', 'geometry', 'setGeometry', 'destroyed', 'timer', 'event',
  'Form', 'activateWindow', 'adjustSize', 'grab', 'scroll', 'focusWidget', 'window'];

DN.removeAccents = function (s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D');
};

DN.suggestName = function (s) {
  var t = DN.removeAccents(s).replace(/[^A-Za-z0-9_]+(.)?/g, function (m, c) {
    return c ? c.toUpperCase() : '';
  });
  if (/^[0-9]/.test(t)) t = '_' + t;
  return t;
};

/* Trả về { ok, msg, suggestion } */
DN.validateName = function (name, selfId) {
  var sug = null;
  if (!name) return { ok: false, msg: 'Tên không được để trống.' };
  if (/\s/.test(name)) {
    sug = DN.suggestName(name);
    return { ok: false, msg: 'Tên không được có dấu cách.', suggestion: sug };
  }
  if (DN.removeAccents(name) !== name) {
    sug = DN.suggestName(name);
    return { ok: false, msg: 'Tên không được có dấu tiếng Việt.', suggestion: sug };
  }
  if (/^[0-9]/.test(name)) {
    return { ok: false, msg: 'Tên không được bắt đầu bằng chữ số.', suggestion: '_' + name };
  }
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    sug = DN.suggestName(name);
    return { ok: false, msg: 'Tên chỉ gồm chữ cái a-z, A-Z, chữ số và dấu gạch dưới _', suggestion: sug };
  }
  if (DN.PY_KEYWORDS.indexOf(name) >= 0) {
    return { ok: false, msg: '"' + name + '" là từ khóa của Python, hãy chọn tên khác.', suggestion: name + '1' };
  }
  if (DN.QT_RESERVED.indexOf(name) >= 0) {
    return { ok: false, msg: '"' + name + '" trùng với lệnh có sẵn của cửa sổ, hãy chọn tên khác.', suggestion: name + '1' };
  }
  if (DN.usedNames(selfId).has(name)) {
    return { ok: false, msg: 'Đã có đối tượng khác tên "' + name + '".', suggestion: DN.uniqueName(name, DN.usedNames(selfId)) };
  }
  return { ok: true, msg: '' };
};
