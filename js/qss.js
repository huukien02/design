/* Mô phỏng Qt Style Sheet (QSS) trên bàn vẽ.
   - Hiểu bộ chọn: Kiểu, .Kiểu, #ten, Kiểu#ten, *, con cháu (dấu cách), con trực tiếp (>), :hover :pressed :focus :checked …
   - Thứ tự ưu tiên như Qt: style của chính đối tượng > khung chứa gần > … > cửa sổ; cùng nơi thì so độ cụ thể rồi thứ tự.
   - Đổi qlineargradient / qradialgradient / rgba(…, 0-255) sang CSS.
   Không hỗ trợ: sub-control (::indicator, ::drop-down…), ảnh url(), palette(). */
window.DN = window.DN || {};

(function () {
  var INH = {
    QPushButton: ['QPushButton', 'QAbstractButton', 'QWidget'],
    QCheckBox: ['QCheckBox', 'QAbstractButton', 'QWidget'],
    QRadioButton: ['QRadioButton', 'QAbstractButton', 'QWidget'],
    QLabel: ['QLabel', 'QFrame', 'QWidget'],
    QLineEdit: ['QLineEdit', 'QWidget'],
    QTextEdit: ['QTextEdit', 'QAbstractScrollArea', 'QFrame', 'QWidget'],
    QSpinBox: ['QSpinBox', 'QAbstractSpinBox', 'QWidget'],
    QComboBox: ['QComboBox', 'QWidget'],
    QListWidget: ['QListWidget', 'QListView', 'QAbstractItemView', 'QAbstractScrollArea', 'QFrame', 'QWidget'],
    QGroupBox: ['QGroupBox', 'QWidget'],
    QFrame: ['QFrame', 'QWidget'],
    QTabWidget: ['QTabWidget', 'QWidget'],
    QDoubleSpinBox: ['QDoubleSpinBox', 'QAbstractSpinBox', 'QWidget'],
    QSlider: ['QSlider', 'QAbstractSlider', 'QWidget'],
    QDial: ['QDial', 'QAbstractSlider', 'QWidget'],
    QProgressBar: ['QProgressBar', 'QWidget'],
    QLCDNumber: ['QLCDNumber', 'QFrame', 'QWidget'],
    QDateEdit: ['QDateEdit', 'QDateTimeEdit', 'QAbstractSpinBox', 'QWidget'],
    QTableWidget: ['QTableWidget', 'QTableView', 'QAbstractItemView', 'QAbstractScrollArea', 'QFrame', 'QWidget'],
    Form: ['QWidget']
  };

  /* ---------- Phân tích QSS ---------- */
  var cache = {};
  function parse(text) {
    text = text || '';
    if (cache[text]) return cache[text];
    var src = text.replace(/\/\*[\s\S]*?\*\//g, '');
    var rules = [], order = 0;
    if (src.indexOf('{') < 0) {
      var d = decls(src);
      if (d.length) rules.push({ sels: [sel('*')], decls: d, order: order++ });
    } else {
      var re = /([^{}]*)\{([^{}]*)\}/g, m;
      while ((m = re.exec(src))) {
        var sels = m[1].split(',').map(function (s) { return sel(s.trim()); }).filter(Boolean);
        var ds = decls(m[2]);
        if (sels.length && ds.length) rules.push({ sels: sels, decls: ds, order: order++ });
      }
    }
    cache[text] = rules;
    return rules;
  }

  function decls(block) {
    var out = [], depth = 0, cur = '';
    for (var i = 0; i < block.length; i++) {
      var ch = block[i];
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ';' && depth <= 0) { push(cur); cur = ''; } else cur += ch;
    }
    push(cur);
    return out;
    function push(s) {
      var k = s.indexOf(':');
      if (k < 0) return;
      var p = s.slice(0, k).trim().toLowerCase(), v = s.slice(k + 1).trim();
      if (p && v) out.push([p, v]);
    }
  }

  /* Bộ chọn -> danh sách phần (từ trái sang phải) kèm dấu nối */
  function sel(s) {
    if (!s) return null;
    var parts = [], comb = ' ';
    var toks = s.replace(/\s*>\s*/g, ' > ').split(/\s+/);
    for (var i = 0; i < toks.length; i++) {
      if (toks[i] === '>') { comb = '>'; continue; }
      var c = compound(toks[i]);
      if (!c) return null;
      c.comb = comb; comb = ' ';
      parts.push(c);
    }
    if (!parts.length) return null;
    var spec = 0;
    parts.forEach(function (c) {
      spec += (c.id ? 100 : 0) + (c.attrs.length + c.states.length) * 10 + (c.type && c.type !== '*' ? 1 : 0) + (c.sub ? 1 : 0);
    });
    return { parts: parts, spec: spec };
  }

  function compound(t) {
    var m = /^(\*|\.?[A-Za-z_][\w]*)?(#[\w-]+)?((?:\[[^\]]*\])*)((?::!?[\w-]+)*)(?:::([\w-]+)((?::!?[\w-]+)*))?$/.exec(t);
    if (!m) return null;
    var type = m[1] || null, exact = false;
    if (type && type[0] === '.') { exact = true; type = type.slice(1); }
    var attrs = [];
    (m[3] || '').replace(/\[([\w-]+)\s*=\s*"?([^"\]]*)"?\]/g, function (_, k, v) { attrs.push([k, v]); });
    var states = (m[4] || '').split(':').filter(Boolean).concat((m[6] || '').split(':').filter(Boolean));
    return { type: type, exact: exact, id: m[2] ? m[2].slice(1) : null, attrs: attrs, states: states, sub: m[5] || null };
  }

  /* ---------- So khớp ---------- */
  function matchCompound(c, n, subject, stateSet) {
    if (c.type && c.type !== '*') {
      var chain = INH[n.type] || [n.type, 'QWidget'];
      if (c.exact ? chain[0] !== c.type : chain.indexOf(c.type) < 0) return false;
    }
    if (c.id && c.id !== n.name) return false;
    for (var i = 0; i < c.attrs.length; i++) {
      var k = c.attrs[i][0], v = c.attrs[i][1];
      var val = k === 'objectName' ? n.name : n.w ? n.w[k] : undefined;
      if (val === undefined || String(val) !== v) return false;
    }
    if (c.sub) return false;
    if (c.states.length) {
      if (!subject) return false;
      for (var j = 0; j < c.states.length; j++) {
        var s = c.states[j], neg = s[0] === '!';
        if (neg) s = s.slice(1);
        var has = stateSet.has(s);
        if (neg ? has : !has) return false;
      }
    }
    return true;
  }

  function matchSel(sl, node, stateSet) {
    var parts = sl.parts, i = parts.length - 1;
    if (!matchCompound(parts[i], node, true, stateSet)) return false;
    var cur = node;
    for (i = i - 1; i >= 0; i--) {
      var comb = parts[i + 1].comb;
      if (comb === '>') {
        cur = cur.parent;
        if (!cur || !matchCompound(parts[i], cur, false)) return false;
      } else {
        cur = cur.parent;
        while (cur && !matchCompound(parts[i], cur, false)) cur = cur.parent;
        if (!cur) return false;
      }
    }
    return true;
  }

  /* ---------- Đổi giá trị Qt -> CSS ---------- */
  function splitArgs(s) {
    var out = [], depth = 0, cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function fixColors(v) {
    return v.replace(/rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+%?)\s*\)/g, function (all, r, g, b, a) {
      var al = /%$/.test(a) ? parseFloat(a) / 100 : parseFloat(a);
      if (!/%$/.test(a) && al > 1) al = al / 255;
      return 'rgba(' + r + ',' + g + ',' + b + ',' + (+al.toFixed(3)) + ')';
    });
  }

  function gradient(kind, args) {
    var o = {}, stops = [];
    splitArgs(args).forEach(function (a) {
      var m = /^stop\s*:\s*([\d.]+)\s+(.+)$/.exec(a);
      if (m) { stops.push(fixColors(m[2]) + ' ' + Math.round(parseFloat(m[1]) * 100) + '%'); return; }
      var k = a.indexOf(':');
      if (k > 0) o[a.slice(0, k).trim()] = a.slice(k + 1).trim();
    });
    if (!stops.length) return null;
    if (stops.length === 1) stops.push(stops[0]);
    var f = function (k, d) { return o[k] != null ? parseFloat(o[k]) : d; };
    if (kind === 'qlineargradient') {
      var dx = f('x2', 0) - f('x1', 0), dy = f('y2', 1) - f('y1', 0);
      var ang = Math.round(Math.atan2(dx, -dy) * 180 / Math.PI);
      return 'linear-gradient(' + ang + 'deg, ' + stops.join(', ') + ')';
    }
    if (kind === 'qradialgradient') {
      return 'radial-gradient(circle at ' + Math.round(f('cx', 0.5) * 100) + '% ' + Math.round(f('cy', 0.5) * 100) + '%, ' + stops.join(', ') + ')';
    }
    return 'conic-gradient(from ' + Math.round(90 - f('angle', 0)) + 'deg at ' + Math.round(f('cx', 0.5) * 100) + '% ' +
      Math.round(f('cy', 0.5) * 100) + '%, ' + stops.join(', ') + ')';
  }

  function fixGradients(v) {
    var re = /(qlineargradient|qradialgradient|qconicalgradient)\s*\(/;
    var m;
    while ((m = re.exec(v))) {
      var start = m.index + m[0].length, depth = 1, i = start;
      while (i < v.length && depth) { if (v[i] === '(') depth++; if (v[i] === ')') depth--; i++; }
      var g = gradient(m[1], v.slice(start, i - 1));
      if (!g) return null;
      v = v.slice(0, m.index) + g + v.slice(i);
    }
    return v;
  }

  function qtWeight(v) {
    return v.replace(/(^|\s)(\d{1,2})(?=\s|$)/g, function (_, sp, n) { return sp + (parseInt(n, 10) >= 63 ? '700' : '400'); });
  }

  var ALLOWED = /^(color|background|background-color|border(-(top|right|bottom|left))?(-(color|style|width))?|border-(top|bottom)-(left|right)-radius|border-radius|padding(-(top|right|bottom|left))?|margin(-(top|right|bottom|left))?|font|font-size|font-weight|font-style|font-family|text-align|text-decoration)$/;

  function toCss(p, v) {
    if (!ALLOWED.test(p)) return null;
    if (/url\(|palette\(/.test(v)) {
      if (p === 'background') { v = v.replace(/url\([^)]*\)/g, '').trim(); if (!v || /palette\(/.test(v)) return null; }
      else return null;
    }
    v = fixGradients(v);
    if (v == null) return null;
    v = fixColors(v);
    if (p === 'font' || p === 'font-weight') v = qtWeight(v);
    // Qt cho phép gradient trong background-color; CSS thì không. Dùng "background" để xoá luôn nền mặc định.
    if (p === 'background-color') p = 'background';
    return p + ':' + v;
  }

  /* ---------- Tính style cho một đối tượng ---------- */
  function nodeOf(w, cacheMap) {
    if (!w) return null;
    if (cacheMap[w.id]) return cacheMap[w.id];
    var n = { type: DN.runtimeClass(w), name: w.name, w: w, sheet: w.styleSheet || '' };
    cacheMap[w.id] = n;
    n.parent = w.parent ? nodeOf(DN.find(w.parent), cacheMap) : cacheMap.__root;
    return n;
  }

  /* Danh sách khai báo CSS (đã sắp thứ tự ưu tiên) cho node ở trạng thái stateSet */
  function compute(node, stateSet) {
    var chain = [], cur = node;
    while (cur) { chain.unshift(cur); cur = cur.parent; }
    var hits = [];
    chain.forEach(function (scope, k) {
      parse(scope.sheet).forEach(function (r) {
        var best = -1;
        r.sels.forEach(function (sl) { if (sl.spec > best && matchSel(sl, node, stateSet)) best = sl.spec; });
        if (best < 0) return;
        r.decls.forEach(function (d) { hits.push({ k: k, spec: best, order: r.order, d: d }); });
      });
    });
    hits.sort(function (a, b) { return a.k - b.k || a.spec - b.spec || a.order - b.order; });
    return hits.map(function (h) { return h.d; });
  }

  var MAIN = {
    QLabel: '.qt-label', QPushButton: '.qt-button', QLineEdit: '.qt-lineedit', QTextEdit: '.qt-textedit',
    QSpinBox: '.qt-spinbox', QCheckBox: '.qt-check', QRadioButton: '.qt-check', QComboBox: '.qt-combo',
    QListWidget: '.qt-list', QGroupBox: '.qt-group',
    Image: '.qt-image', Line: '.qt-line', QProgressBar: '.qt-progress', QLCDNumber: '.qt-lcd',
    QDoubleSpinBox: '.qt-spinbox', QSlider: '.qt-slider-wrap', QDial: '.qt-dial', QDateEdit: '.qt-date',
    QTableWidget: '.qt-table', QFrame: '.qt-frame', QTabWidget: '.qt-tabpage'
  };
  var STATES = [
    { name: '', extra: [], css: '' },
    { name: 'hover', extra: ['hover'], css: ':hover', preview: true },
    { name: 'pressed', extra: ['hover', 'pressed'], css: ':active', preview: true },
    { name: 'focus', extra: ['focus'], css: ':focus', preview: true }
  ];

  function block(list, type) {
    var css = [], hasBorder = false, hasBg = false;
    list.forEach(function (d) {
      if (/^border/.test(d[0]) && d[0] !== 'border-radius') hasBorder = true;
      if (/^background/.test(d[0])) hasBg = true;
      var c = toCss(d[0], d[1]);
      if (c) css.push(c);
    });
    // Như Qt: nút / danh sách thả xuống có viền riêng thì mất nền mặc định
    if ((type === 'QPushButton' || type === 'QComboBox') && hasBorder && !hasBg) css.unshift('background:transparent');
    if ((type === 'QPushButton' || type === 'QComboBox') && (hasBorder || hasBg) && !hasBorder) css.unshift('border:none');
    return css.join(';');
  }

  /* Tạo CSS cho cả cửa sổ, trả về chuỗi để đặt vào thẻ <style> */
  DN.qssToCss = function (form) {
    var widgets = form.widgets;
    var any = (form.styleSheet || '').trim() || widgets.some(function (w) { return (w.styleSheet || '').trim(); });
    if (!any) return '';
    var map = {};
    map.__root = { type: 'Form', name: 'Form', w: null, sheet: form.styleSheet || '', parent: null };
    var out = [];
    var rootBase = block(compute(map.__root, new Set(['enabled'])), 'Form');
    if (rootBase) out.push('#formBody{' + rootBase + '}');
    widgets.forEach(function (w) {
      var n = nodeOf(w, map);
      var base = new Set(['enabled']);
      if (w.type === 'QCheckBox' || w.type === 'QRadioButton') base.add(w.checked ? 'checked' : 'unchecked');
      if (w.readOnly) base.add('read-only');
      var sel = '#formBody .qw[data-id="' + w.id + '"] > ' + MAIN[w.type];
      var baseCss = null;
      STATES.forEach(function (st) {
        var set = new Set(base);
        st.extra.forEach(function (e) { set.add(e); });
        var css = block(compute(n, set), w.type);
        if (st.name === '') baseCss = css;
        else if (css === baseCss) return;      // trạng thái không có gì khác
        if (!css) return;
        out.push((st.preview ? '.qt-window.preview ' : '') + sel + st.css + '{' + css + '}');
      });
    });
    return out.join('\n');
  };

  /* Đổi tên #cu -> #moi trong mọi stylesheet */
  DN.renameInSheets = function (oldName, newName) {
    if (!oldName || oldName === newName) return;
    var re = new RegExp('#' + oldName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])', 'g');
    var f = DN.state.form;
    if (f.styleSheet) f.styleSheet = f.styleSheet.replace(re, '#' + newName);
    f.widgets.forEach(function (w) { if (w.styleSheet) w.styleSheet = w.styleSheet.replace(re, '#' + newName); });
  };

  /* Khai báo QSS áp dụng cho node {type, name, sheet, parent} (thứ tự: sau thắng trước) */
  DN.qssDecls = function (node, stateSet) {
    return compute(node, stateSet || new Set(['enabled']));
  };

  DN.QSS = { parse: parse };
})();
