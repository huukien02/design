/* Đọc nội dung file .ui -> mô hình.
   - File có layout (bố cục tự động): tự tính vị trí rồi đổi thành vị trí cố định.
   - QMainWindow: lấy phần giữa (centralwidget), bỏ thanh menu / trạng thái.
   - Đối tượng chưa hỗ trợ: bỏ qua và ghi vào danh sách cảnh báo.
   Sau khi đọc, DN.lastImport = { warnings: [...], converted: true/false } */
window.DN = window.DN || {};

(function () {
  function kids(el, tag) {
    return Array.prototype.filter.call(el.children, function (c) { return c.tagName === tag; });
  }
  function lastPart(s) { s = String(s || '').trim(); var i = s.lastIndexOf('::'); return i >= 0 ? s.slice(i + 2) : s; }
  function num(el, tag) { var e = kids(el, tag)[0]; return e ? parseInt(e.textContent, 10) || 0 : 0; }

  function readProps(el) {
    var props = {};
    kids(el, 'property').forEach(function (p) {
      var v = p.firstElementChild;
      if (!v) return;
      var name = p.getAttribute('name');
      switch (v.tagName) {
        case 'string': case 'cstring': props[name] = v.textContent; break;
        case 'number': props[name] = parseInt(v.textContent, 10) || 0; break;
        case 'double': props[name] = parseFloat(v.textContent) || 0; break;
        case 'bool': props[name] = v.textContent.trim() === 'true'; break;
        case 'set': props[name] = v.textContent.trim(); break;
        case 'pixmap': props[name] = v.textContent.trim(); break;
        case 'date':
          var pad = function (n) { return String(n).padStart(2, '0'); };
          props[name] = num(v, 'year') + '-' + pad(num(v, 'month')) + '-' + pad(num(v, 'day'));
          break;
        case 'enum': props[name] = v.textContent.trim(); break;
        case 'rect':
          props[name] = { x: num(v, 'x'), y: num(v, 'y'), width: num(v, 'width'), height: num(v, 'height') };
          break;
        case 'size':
          props[name] = { w: num(v, 'width'), h: num(v, 'height') };
          break;
        case 'sizepolicy':
          props[name] = { h: lastPart(v.getAttribute('hsizetype')), v: lastPart(v.getAttribute('vsizetype')),
            hs: num(v, 'horstretch'), vs: num(v, 'verstretch') };
          break;
        case 'font':
          var f = {};
          var ps = kids(v, 'pointsize')[0];
          if (ps) f.size = parseInt(ps.textContent, 10) || null;
          var b = kids(v, 'bold')[0];
          var wt = kids(v, 'weight')[0];
          f.bold = (b && b.textContent.trim() === 'true') || (wt && parseInt(wt.textContent, 10) >= 63) || false;
          var it = kids(v, 'italic')[0];
          f.italic = !!(it && it.textContent.trim() === 'true');
          var fam = kids(v, 'family')[0];
          if (fam && fam.textContent.trim()) f.family = fam.textContent.trim();
          props[name] = f;
          break;
        default: props[name] = v.textContent;
      }
    });
    return props;
  }

  function readItems(el) {
    return kids(el, 'item').map(function (it) { return readProps(it).text || ''; });
  }

  function parseColors(css) {
    var out = { color: null, bg: null };
    if (!css) return out;
    var m = /(?:^|[^-\w])color\s*:\s*(#[0-9a-fA-F]{3,8}|[a-zA-Z]+)/.exec(css);
    if (m) out.color = m[1];
    var n = /background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,8}|[a-zA-Z]+)/.exec(css);
    if (n) out.bg = n[1];
    return out;
  }

  function parseAlign(s) {
    if (!s) return 'left';
    if (/AlignRight|AlignTrailing/.test(s)) return 'right';
    if (/AlignCenter|AlignHCenter/.test(s)) return 'center';
    return 'left';
  }

  /* QSS không có bộ chọn -> bọc trong * { } để ghép được với QSS khác */
  function normalizeSheet(s) {
    s = (s || '').trim();
    if (!s) return '';
    return s.indexOf('{') < 0 ? '* { ' + s + ' }' : s;
  }
  function joinSheets(a, b) {
    a = (a || '').trim(); b = (b || '').trim();
    if (!a) return b;
    if (!b) return a;
    return normalizeSheet(a) + '\n' + normalizeSheet(b);
  }
  /* Cửa sổ gốc luôn được ghi lại là QWidget tên "Form": đổi các bộ chọn trỏ tới nó */
  function fixRootRefs(sheet, ctx) {
    if (!sheet) return '';
    ctx.rootNames.forEach(function (n) {
      sheet = sheet.replace(new RegExp('#' + n + '(?![\\w-])', 'g'), '#Form');
    });
    return sheet.replace(/\bQMainWindow\b/g, 'QWidget#Form').replace(/\bQDialog\b(?!\w)/g, 'QWidget#Form');
  }
  /* Tách quy tắc màu do chính ứng dụng sinh ra (ở cuối QSS) */
  function splitOwnColors(sheet, name) {
    var re = new RegExp('\\s*#' + name + ' \\{ (?:color: ([^;]+); )?(?:background-color: ([^;]+); )?\\}\\s*$');
    var m = re.exec(sheet || '');
    if (!m) return { sheet: sheet || '', color: null, bg: null };
    return { sheet: sheet.slice(0, m.index), color: m[1] || null, bg: m[2] || null };
  }

  function htmlToText(html) {
    var d = new DOMParser().parseFromString(html, 'text/html');
    return (d.body && (d.body.innerText || d.body.textContent) || '').trim();
  }

  /* Các widget chỉ dùng để chứa: bỏ đi, đưa con ra ngoài (giữ nguyên vị trí) */
  var FLATTEN = ['QWidget'];
  /* Bỏ qua lặng lẽ (thuộc QMainWindow) */
  var SILENT = ['QMenuBar', 'QStatusBar', 'QToolBar', 'QMenu'];

  function isContainer(cls) { return ['QGroupBox', 'QFrame', 'QTabWidget', 'QWidget'].indexOf(cls) >= 0; }

  /* Lớp Qt trong file -> loại đối tượng của ứng dụng */
  function kindOf(cls, p) {
    if (cls === 'Line' || (cls === 'QFrame' && /HLine|VLine/.test(p.frameShape || ''))) return 'Line';
    if (cls === 'QLabel' && (p.pixmap || (p.scaledContents != null && !p.text))) return 'Image';
    return DN.SPEC[cls] && !DN.SPEC[cls].cls ? cls : null;
  }
  function frameWidth(shape) {
    if (/NoFrame/.test(shape || 'NoFrame')) return 0;
    return /WinPanel/.test(shape) ? 2 : 1;
  }

  /* ---- Style thực tế của một thẻ <widget> trong file (để tính cỡ khi có layout) ---- */
  var cur = null;   // ngữ cảnh đang đọc
  function parentWidgetEl(el) {
    var p = el.parentElement;
    while (p && p.tagName !== 'widget') p = p.parentElement;
    return p;
  }
  function qssNode(we) {
    if (!we || cur.rootEls.indexOf(we) >= 0) return cur.rootNode;
    if (cur.nodes.has(we)) return cur.nodes.get(we);
    var n = { type: we.getAttribute('class'), name: we.getAttribute('name') || '',
      sheet: fixRootRefs(readProps(we).styleSheet || '', cur), w: null };
    cur.nodes.set(we, n);
    n.parent = qssNode(parentWidgetEl(we));
    return n;
  }
  function pxOf(v, unitDefault) {
    var m = /(-?[\d.]+)\s*(pt|px)?/.exec(v || '');
    if (!m) return null;
    var n = parseFloat(m[1]);
    return (m[2] || unitDefault) === 'pt' ? n : n * 3 / 4;   // trả về pt
  }
  /* -> { pt, bold, minW, minH, maxW, maxH } */
  function styleInfo(we) {
    var info = { pt: null, bold: null, minW: 0, minH: 0, maxW: null, maxH: null };
    // Phông chữ trong file: lan từ khung chứa / cửa sổ xuống con
    for (var e = we; e; e = parentWidgetEl(e)) {
      var f = readProps(e).font;
      if (f) {
        if (info.pt == null && f.size) info.pt = f.size;
        if (info.bold == null && f.bold) info.bold = true;
      }
    }
    var ff = cur.form.font;
    if (ff) { if (info.pt == null && ff.size) info.pt = ff.size; if (info.bold == null && ff.bold) info.bold = true; }
    // QSS (chỉ áp dụng cho chính đối tượng)
    try {
      DN.qssDecls(qssNode(we)).forEach(function (d) {
        var p = d[0], v = d[1];
        if (p === 'font-size') { var s = pxOf(v, 'px'); if (s) info.pt = s; }
        else if (p === 'font-weight') info.bold = /bold|[6-9]00/.test(v) || parseInt(v, 10) >= 63;
        else if (p === 'font') {
          var sz = /([\d.]+)\s*(pt|px)/.exec(v);
          if (sz) info.pt = pxOf(sz[0]);
          info.bold = /\bbold\b|\b[6-9]00\b/.test(v) || /(^|\s)(6[3-9]|[7-9]\d)(\s|$)/.test(v);
        }
        else if (p === 'min-height') info.minH = Math.round(pxOf(v, 'px') * 4 / 3);
        else if (p === 'min-width') info.minW = Math.round(pxOf(v, 'px') * 4 / 3);
        else if (p === 'max-height') info.maxH = Math.round(pxOf(v, 'px') * 4 / 3);
        else if (p === 'max-width') info.maxW = Math.round(pxOf(v, 'px') * 4 / 3);
      });
    } catch (err) { /* QSS lạ: bỏ qua */ }
    return info;
  }

  var API = { kids: kids, readProps: readProps, readItems: readItems, isContainer: isContainer, styleInfo: styleInfo };

  DN.fromUiXml = function (text) {
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) {
      throw new Error('File bị hỏng hoặc không phải file .ui.');
    }
    var ui = doc.documentElement;
    if (!ui || ui.tagName !== 'ui') throw new Error('Đây không phải file giao diện .ui của Qt.');
    var root = kids(ui, 'widget')[0];
    if (!root) throw new Error('File .ui không có cửa sổ nào.');

    var form = DN.newForm();
    var ctx = { form: form, used: new Set(['Form']), warnings: [], skipped: {}, converted: false,
      rootNames: [root.getAttribute('name') || 'Form'] };
    var rp = readProps(root);
    form.title = rp.windowTitle || '';
    var gw = rp.geometry ? rp.geometry.width : 480, gh = rp.geometry ? rp.geometry.height : 360;

    var container = root, top = true;
    var rootClass = root.getAttribute('class');
    if (rootClass === 'QMainWindow') {
      container = kids(root, 'widget').filter(function (w) { return w.getAttribute('class') === 'QWidget'; })[0];
      if (!container) throw new Error('Không tìm thấy phần giữa (centralwidget) của QMainWindow.');
      var cut = 0;
      kids(root, 'widget').forEach(function (w) {
        var c = w.getAttribute('class');
        if (c === 'QMenuBar' && (kids(w, 'widget').length || kids(w, 'addaction').length)) {
          var g = readProps(w).geometry; cut += g && g.height ? g.height : 22;   // thanh menu trống thì Qt ẩn đi
        }
        if (c === 'QStatusBar') cut += 21;
        if (c === 'QToolBar') cut += 30;
      });
      gh -= cut;
      top = false;
      ctx.rootNames.push(container.getAttribute('name') || 'centralwidget');
      ctx.converted = true;
      ctx.warnings.push('Cửa sổ QMainWindow đã đổi thành QWidget (bỏ thanh menu, thanh trạng thái). Trong Python vẫn dùng win.tenDoiTuong như bình thường.');
    } else if (rootClass !== 'QWidget' && rootClass !== 'QDialog') {
      throw new Error('Cửa sổ loại "' + rootClass + '" chưa được hỗ trợ.');
    }
    form.w = Math.max(120, gw); form.h = Math.max(80, gh);

    // Style và phông chữ của cửa sổ (QMainWindow: gộp cả phần giữa)
    var sheet = rp.styleSheet || '';
    if (container !== root) sheet = joinSheets(sheet, readProps(container).styleSheet);
    form.styleSheet = fixRootRefs(sheet, ctx).trim();
    if (rp.font) form.font = { size: rp.font.size || null, bold: !!rp.font.bold, italic: !!rp.font.italic, family: rp.font.family || null };
    ctx.rootEls = container === root ? [root] : [root, container];
    ctx.rootNode = { type: 'Form', name: 'Form', sheet: form.styleSheet, parent: null, w: null };
    ctx.nodes = new Map();
    cur = ctx;

    fillContainer(ctx, container, null, 0, 0, form.w, form.h, top ? DN.LAYOUT_METRICS.topMargin : DN.LAYOUT_METRICS.childMargin, null, '');

    if (ctx.usedLayout) {
      ctx.warnings.unshift('File dùng bố cục tự động (layout) – đã đổi thành vị trí cố định. Vị trí có thể lệch vài điểm ảnh so với Qt.');
    }
    if (ctx.pushedStyle) {
      ctx.warnings.push('Style của các khung trung gian (QWidget/QFrame) đã được chuyển xuống các đối tượng bên trong.');
    }
    var sk = Object.keys(ctx.skipped);
    if (sk.length) {
      ctx.warnings.push('Đã bỏ qua các đối tượng chưa hỗ trợ: ' + sk.map(function (k) { return k + ' (' + ctx.skipped[k].join(', ') + ')'; }).join('; ') + '.');
    }
    DN.lastImport = { warnings: ctx.warnings, converted: ctx.converted || !!ctx.usedLayout || sk.length > 0 };
    return form;
  };

  /* Đưa các con của el vào khung parentId; (ox, oy) là độ lệch toạ độ khi el bị "làm phẳng" */
  function fillContainer(ctx, el, parentId, ox, oy, w, h, layMargin, frame, inherited) {
    kids(el, 'widget').forEach(function (we) {
      var cls = we.getAttribute('class');
      if (SILENT.indexOf(cls) >= 0) return;
      var p = readProps(we);
      var g = p.geometry || { x: 0, y: 0, width: 100, height: 30 };
      placeWidget(ctx, we, p, ox + g.x, oy + g.y, g.width, g.height, parentId, inherited);
    });
    var lay = kids(el, 'layout')[0];
    if (lay) {
      ctx.usedLayout = true;
      var node = DN.parseLayout(lay, layMargin, API);
      var fr = frame || { l: 0, t: 0, r: 0, b: 0 };
      var rect = { x: ox + fr.l, y: oy + fr.t, w: w - fr.l - fr.r, h: h - fr.t - fr.b };
      DN.computeLayout(node, rect).forEach(function (o) {
        placeWidget(ctx, o.node.el, o.node.props, o.x, o.y, o.w, o.h, parentId, inherited);
      });
    }
  }

  function placeWidget(ctx, we, p, x, y, w, h, parentId, inherited) {
    var cls = we.getAttribute('class');
    var name = we.getAttribute('name') || '';
    if (SILENT.indexOf(cls) >= 0) return;

    if (FLATTEN.indexOf(cls) >= 0) {
      // Khung trung gian bị bỏ: chuyển style của nó xuống các đối tượng con
      var own = fixRootRefs(p.styleSheet || '', ctx);
      if (own.trim()) ctx.pushedStyle = true;
      fillContainer(ctx, we, parentId, x, y, w, h, DN.LAYOUT_METRICS.childMargin, null, joinSheets(inherited, own));
      return;
    }
    var kind = kindOf(cls, p);
    var spec = kind && DN.SPEC[kind];
    if (!spec) {
      (ctx.skipped[cls] = ctx.skipped[cls] || []).push(name);
      return;
    }
    if (ctx.used.has(name) || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) name = DN.uniqueName(spec.prefix, ctx.used);
    ctx.used.add(name);

    var wd = {
      id: DN.newId(), type: kind, name: name,
      x: Math.round(x), y: Math.round(y), w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)), parent: parentId,
      fontSize: p.font && p.font.size || null,
      bold: !!(p.font && p.font.bold), italic: !!(p.font && p.font.italic)
    };
    var d = JSON.parse(JSON.stringify(spec.defaults));
    Object.keys(d).forEach(function (k) { wd[k] = d[k]; });
    if (p.font && p.font.family) wd.fontFamily = p.font.family;
    var sp = splitOwnColors(fixRootRefs(p.styleSheet || '', ctx), name);
    wd.color = sp.color; wd.bg = sp.bg;
    wd.styleSheet = joinSheets(inherited, sp.sheet).trim();

    if (ctx.tabCtx && ctx.tabCtx.id === parentId) wd.tab = ctx.tabCtx.i;
    var mm = function (dmin, dmax) {
      wd.min = p.minimum != null ? p.minimum : dmin;
      wd.max = p.maximum != null ? p.maximum : dmax;
      wd.value = p.value || 0;
    };
    var orient = function () { return /Vertical/.test(p.orientation || '') || /VLine/.test(p.frameShape || '') ? 'v' : 'h'; };
    switch (kind) {
      case 'Image':
        wd.image = p.pixmap || ''; wd.scaled = !!p.scaledContents; break;
      case 'Line':
        wd.orient = orient(); break;
      case 'QSlider':
        mm(0, 99); wd.orient = orient(); break;
      case 'QDial':
        mm(0, 99); break;
      case 'QProgressBar':
        mm(0, 100); break;
      case 'QDoubleSpinBox':
        mm(0, 99.99); wd.decimals = p.decimals != null ? p.decimals : 2; break;
      case 'QLCDNumber':
        wd.digits = p.digitCount || 5; wd.value = Math.round(p.intValue || p.value || 0); break;
      case 'QDateEdit':
        wd.date = p.date || '2000-01-01'; wd.calendar = !!p.calendarPopup; break;
      case 'QTableWidget':
        wd.columns = kids(we, 'column').map(function (c) { return readProps(c).text || ''; });
        if (!wd.columns.length && p.columnCount) for (var ci = 0; ci < p.columnCount; ci++) wd.columns.push('');
        wd.rows = p.rowCount != null ? p.rowCount : kids(we, 'row').length;
        break;
      case 'QFrame':
        wd.shape = /NoFrame/.test(p.frameShape || 'NoFrame') ? 'NoFrame' : lastPart(p.frameShape);
        break;
      case 'QTabWidget':
        wd.currentTab = p.currentIndex || 0; break;
      case 'QLabel':
        wd.text = p.text || ''; wd.align = parseAlign(p.alignment); break;
      case 'QPushButton': case 'QCheckBox': case 'QRadioButton':
        wd.text = p.text || ''; if (cls !== 'QPushButton') wd.checked = !!p.checked; break;
      case 'QLineEdit':
        wd.text = p.text || ''; wd.placeholder = p.placeholderText || ''; wd.readOnly = !!p.readOnly; break;
      case 'QTextEdit':
        wd.text = p.plainText || (p.html ? htmlToText(p.html) : '');
        wd.placeholder = p.placeholderText || ''; wd.readOnly = !!p.readOnly; break;
      case 'QSpinBox':
        wd.min = p.minimum != null ? p.minimum : 0;
        wd.max = p.maximum != null ? p.maximum : 99;
        wd.value = p.value || 0; break;
      case 'QComboBox': case 'QListWidget':
        wd.items = readItems(we); break;
      case 'QGroupBox':
        wd.text = p.title || ''; break;
    }
    ctx.form.widgets.push(wd);

    var saved = ctx.tabCtx;
    if (kind === 'QGroupBox') {
      // Con của khung: toạ độ tính từ góc khung; layout nằm trong phần dưới tiêu đề
      ctx.tabCtx = null;
      fillContainer(ctx, we, wd.id, 0, 0, wd.w, wd.h, DN.LAYOUT_METRICS.childMargin, DN.LAYOUT_METRICS.groupFrame, '');
    } else if (kind === 'QFrame') {
      ctx.tabCtx = null;
      var fw = frameWidth(wd.shape);
      fillContainer(ctx, we, wd.id, 0, 0, wd.w, wd.h, DN.LAYOUT_METRICS.childMargin, { l: fw, t: fw, r: fw, b: fw }, '');
    } else if (kind === 'QTabWidget') {
      // Mỗi trang (QWidget) -> một thẻ; con của trang thuộc thẻ đó
      var T = DN.TAB_PAGE;
      wd.tabs = [];
      kids(we, 'widget').forEach(function (pg, i) {
        var title = '';
        kids(pg, 'attribute').forEach(function (a) {
          if (a.getAttribute('name') === 'title') title = a.textContent.trim();
        });
        var pname = pg.getAttribute('name') || '';
        if (ctx.used.has(pname) || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(pname)) pname = DN.uniqueName('tab', ctx.used);
        ctx.used.add(pname);
        wd.tabs.push({ name: pname, title: title || ('Thẻ ' + (i + 1)) });
        var pSheet = fixRootRefs(readProps(pg).styleSheet || '', ctx);
        if (pSheet.trim()) ctx.pushedStyle = true;
        ctx.tabCtx = { id: wd.id, i: i };
        fillContainer(ctx, pg, wd.id, 0, 0, wd.w - T.l - T.r, wd.h - T.t - T.b, DN.LAYOUT_METRICS.childMargin, null, pSheet);
      });
      if (!wd.tabs.length) wd.tabs.push({ name: DN.uniqueName('tab', ctx.used), title: 'Thẻ 1' });
      wd.currentTab = Math.min(wd.currentTab, wd.tabs.length - 1);
    }
    ctx.tabCtx = saved;
  }
})();
