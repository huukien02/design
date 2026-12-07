/* Bộ tính bố cục (layout) gần giống Qt 6 trên Windows.
   Dùng khi mở file .ui có QVBoxLayout / QHBoxLayout / QGridLayout / QFormLayout:
   tính ra vị trí, kích thước từng đối tượng rồi đổi thành vị trí cố định. */
window.DN = window.DN || {};

(function () {
  var INF = 16777215;
  var M = {               // số đo đã lấy từ PyQt6, style windows11, Segoe UI 9pt
    topMargin: 11,        // lề layout của cửa sổ chính
    childMargin: 9,       // lề layout trong khung / widget con
    spacing: 6,
    groupFrame: { l: 2, t: 18, r: 2, b: 2 }   // QGroupBox.contentsRect
  };
  DN.LAYOUT_METRICS = M;

  /* ---- Đo chữ bằng canvas ---- */
  var ctx2d = null;
  function textWidth(text, pt, bold) {
    if (typeof document === 'undefined') return String(text).length * 6;
    if (!ctx2d) ctx2d = document.createElement('canvas').getContext('2d');
    ctx2d.font = (bold ? 'bold ' : '') + (pt * 4 / 3) + 'px "Segoe UI", Tahoma, Arial, sans-serif';
    var w = 0;
    String(text || '').split('\n').forEach(function (line) { w = Math.max(w, ctx2d.measureText(line).width); });
    return Math.round(w);
  }
  function fontH(pt) { return Math.round(pt * 16 / 9); }

  var GROW = ['Minimum', 'Preferred', 'Expanding', 'MinimumExpanding', 'Ignored'];
  var EXPAND = ['Expanding', 'MinimumExpanding', 'Ignored'];
  var SHRINK = ['Maximum', 'Preferred', 'Expanding', 'Ignored'];

  /* Cỡ mặc định (sizeHint), cỡ nhỏ nhất và chính sách co giãn của từng loại */
  function baseHint(cls, p, itemsTexts) {
    var pt = (p.font && p.font.size) || 9, bold = !!(p.font && p.font.bold);
    var fh = fontH(pt);
    var tw = function (t) { return textWidth(t, pt, bold); };
    var ctrlH = Math.max(26, fh + 10);
    switch (cls) {
      case 'QLabel': {
        var lines = String(p.text || '').split('\n').length;
        var w = tw(p.text || '') + 1, h = fh * lines;
        return { w: w, h: h, mw: w, mh: h, hp: 'Preferred', vp: 'Preferred' };
      }
      case 'QPushButton': case 'QToolButton': case 'QCommandLinkButton':
        var bw = Math.max(cls === 'QToolButton' ? 26 : 81, tw(p.text || '') + 16);
        return { w: bw, h: ctrlH, mw: bw, mh: ctrlH, hp: cls === 'QToolButton' ? 'Fixed' : 'Minimum', vp: 'Fixed' };
      case 'QLineEdit':
        return { w: 110, h: ctrlH, mw: 32, mh: ctrlH, hp: 'Expanding', vp: 'Fixed' };
      case 'QDateEdit': case 'QTimeEdit': case 'QDateTimeEdit':
        return { w: 123, h: ctrlH, mw: 123, mh: ctrlH, hp: 'Minimum', vp: 'Fixed' };
      case 'QDial':
        return { w: 100, h: 100, mw: 50, mh: 50, hp: 'Preferred', vp: 'Preferred' };
      case 'QLCDNumber':
        return { w: 64, h: 23, mw: 64, mh: 23, hp: 'Minimum', vp: 'Minimum' };
      case 'QTextEdit': case 'QPlainTextEdit': case 'QListWidget': case 'QListView': case 'QTableWidget':
      case 'QTableView': case 'QTreeWidget': case 'QTreeView': case 'QTextBrowser': case 'QScrollArea':
        return { w: 256, h: 192, mw: 58, mh: 58, hp: 'Expanding', vp: 'Expanding' };
      case 'QSpinBox': case 'QDoubleSpinBox': {
        var dbl = cls === 'QDoubleSpinBox';
        var dec = p.decimals != null ? p.decimals : 2;
        var mx = Math.max(Math.abs(p.minimum || 0), Math.abs(p.maximum != null ? p.maximum : (dbl ? 99.99 : 99)));
        var sw = dbl ? 62 + 6 * Number(mx).toFixed(dec).length : 65 + 6 * String(mx).length;
        return { w: sw, h: ctrlH, mw: sw, mh: ctrlH, hp: 'Minimum', vp: 'Fixed' };
      }
      case 'QCheckBox': case 'QRadioButton': {
        var cw = tw(p.text || '') + 32, ch = Math.max(24, fh + 8);
        return { w: cw, h: ch, mw: cw, mh: ch, hp: 'Minimum', vp: 'Fixed' };
      }
      case 'QComboBox': {
        var mw = 0;
        (itemsTexts || []).forEach(function (t) { mw = Math.max(mw, tw(t)); });
        var cbw = Math.max(mw, 20) + 45;
        return { w: cbw, h: ctrlH, mw: cbw, mh: ctrlH, hp: 'Preferred', vp: 'Fixed' };
      }
      case 'QSlider': case 'QScrollBar':
        return p.orientation && /Vertical/.test(p.orientation)
          ? { w: 16, h: 84, mw: 16, mh: 16, hp: 'Fixed', vp: 'Expanding' }
          : { w: 84, h: 16, mw: 16, mh: 16, hp: 'Expanding', vp: 'Fixed' };
      case 'QProgressBar':
        return { w: 87, h: 24, mw: 87, mh: 18, hp: 'Expanding', vp: 'Fixed' };
      case 'Line':
        return /VLine/.test(p.frameShape || p.orientation || '')
          ? { w: 3, h: 20, mw: 3, mh: 0, hp: 'Fixed', vp: 'Expanding' }
          : { w: 20, h: 3, mw: 0, mh: 3, hp: 'Expanding', vp: 'Fixed' };
      default:
        return { w: 0, h: 0, mw: 0, mh: 0, hp: 'Preferred', vp: 'Preferred' };
    }
  }

  function margins(props, def) {
    var m = props.margin != null ? props.margin : def;
    return {
      l: props.leftMargin != null ? props.leftMargin : m,
      t: props.topMargin != null ? props.topMargin : m,
      r: props.rightMargin != null ? props.rightMargin : m,
      b: props.bottomMargin != null ? props.bottomMargin : m
    };
  }

  /* Hoàn thiện số đo của một mục: áp dụng sizePolicy, minimumSize, maximumSize */
  function finish(n, p) {
    if (p && p.sizePolicy) {
      if (p.sizePolicy.h) n.hp = p.sizePolicy.h;
      if (p.sizePolicy.v) n.vp = p.sizePolicy.v;
      n.hs = p.sizePolicy.hs || 0; n.vs = p.sizePolicy.vs || 0;
    }
    n.growH = GROW.indexOf(n.hp) >= 0; n.expH = EXPAND.indexOf(n.hp) >= 0;
    n.growV = GROW.indexOf(n.vp) >= 0; n.expV = EXPAND.indexOf(n.vp) >= 0;
    n.minW = n.hp === 'Ignored' ? 0 : (SHRINK.indexOf(n.hp) >= 0 ? n.mw : n.w);
    n.minH = n.vp === 'Ignored' ? 0 : (SHRINK.indexOf(n.vp) >= 0 ? n.mh : n.h);
    n.maxW = n.growH ? INF : n.w;
    n.maxH = n.growV ? INF : n.h;
    if (p && p.minimumSize) {
      if (p.minimumSize.w > 0) { n.minW = p.minimumSize.w; n.w = Math.max(n.w, n.minW); }
      if (p.minimumSize.h > 0) { n.minH = p.minimumSize.h; n.h = Math.max(n.h, n.minH); }
    }
    if (p && p.maximumSize) {
      if (p.maximumSize.w < INF) { n.maxW = p.maximumSize.w; n.w = Math.min(n.w, n.maxW); n.minW = Math.min(n.minW, n.maxW); }
      if (p.maximumSize.h < INF) { n.maxH = p.maximumSize.h; n.h = Math.min(n.h, n.maxH); n.minH = Math.min(n.minH, n.maxH); }
    }
    n.maxW = Math.max(n.maxW, n.w); n.maxH = Math.max(n.maxH, n.h);
    return n;
  }

  /* ---- Đọc cây layout từ XML ----
     api = { kids, readProps, readItems, isContainer(cls) } do ui-reader cung cấp */
  DN.parseLayout = function (lay, defMargin, api) {
    var p = api.readProps(lay);
    var cls = lay.getAttribute('class');
    var node = {
      kind: 'l', cls: cls,
      m: margins(p, defMargin),
      hsp: p.horizontalSpacing != null && p.horizontalSpacing >= 0 ? p.horizontalSpacing : (p.spacing != null && p.spacing >= 0 ? p.spacing : M.spacing),
      vsp: p.verticalSpacing != null && p.verticalSpacing >= 0 ? p.verticalSpacing : (p.spacing != null && p.spacing >= 0 ? p.spacing : M.spacing),
      stretch: (lay.getAttribute('stretch') || '').split(',').map(Number),
      colStretch: (lay.getAttribute('columnstretch') || '').split(',').map(Number),
      rowStretch: (lay.getAttribute('rowstretch') || '').split(',').map(Number),
      items: []
    };
    api.kids(lay, 'item').forEach(function (it) {
      var c = it.firstElementChild;
      if (!c) return;
      var child;
      if (c.tagName === 'widget') child = widgetNode(c, api);
      else if (c.tagName === 'layout') child = DN.parseLayout(c, 0, api);
      else if (c.tagName === 'spacer') child = spacerNode(c, api);
      else return;
      child.row = parseInt(it.getAttribute('row') || '0', 10);
      child.col = parseInt(it.getAttribute('column') || '0', 10);
      child.rs = parseInt(it.getAttribute('rowspan') || '1', 10);
      child.cs = parseInt(it.getAttribute('colspan') || '1', 10);
      child.align = it.getAttribute('alignment') || '';
      node.items.push(child);
    });
    measureLayout(node);
    return node;
  };

  function widgetNode(we, api) {
    var p = api.readProps(we);
    var cls = we.getAttribute('class');
    // Cỡ chữ / đậm thực tế (phông kế thừa + QSS) ảnh hưởng tới cỡ mặc định
    var si = api.styleInfo ? api.styleInfo(we) : null;
    var pe = p;
    if (si && (si.pt || si.bold)) {
      pe = Object.assign({}, p, { font: { size: si.pt || (p.font && p.font.size) || 9, bold: si.bold != null ? si.bold : !!(p.font && p.font.bold) } });
    }
    var n = baseHint(cls, pe, api.readItems(we));
    if (si) {
      if (si.minH) { n.h = Math.max(n.h, si.minH); n.mh = Math.max(n.mh, si.minH); }
      if (si.minW) { n.w = Math.max(n.w, si.minW); n.mw = Math.max(n.mw, si.minW); }
      if (si.maxH) p = Object.assign({}, p, { maximumSize: { w: (p.maximumSize && p.maximumSize.w) || INF, h: si.maxH } });
      if (si.maxW) p = Object.assign({}, p, { maximumSize: { w: si.maxW, h: (p.maximumSize && p.maximumSize.h) || INF } });
    }
    n.kind = 'w'; n.el = we; n.props = p; n.cls = cls;
    var inner = api.kids(we, 'layout')[0];
    if (cls === 'QTabWidget') {
      // Cỡ mặc định = trang lớn nhất + phần viền và hàng tên thẻ
      var T = DN.TAB_PAGE, pw = 0, ph = 0, pmw = 0, pmh = 0;
      api.kids(we, 'widget').forEach(function (pg) {
        var pl = api.kids(pg, 'layout')[0];
        if (!pl) return;
        var sub2 = DN.parseLayout(pl, M.childMargin, api);
        pw = Math.max(pw, sub2.w); ph = Math.max(ph, sub2.h); pmw = Math.max(pmw, sub2.minW); pmh = Math.max(pmh, sub2.minH);
      });
      n.w = pw + T.l + T.r; n.h = ph + T.t + T.b; n.mw = pmw + T.l + T.r; n.mh = pmh + T.t + T.b;
      n.hp = 'Expanding'; n.vp = 'Expanding';
      finish(n, p);
    } else if (inner && api.isContainer(cls)) {
      var sub = DN.parseLayout(inner, M.childMargin, api);
      var fwd = cls === 'QFrame' && !/NoFrame/.test(p.frameShape || 'NoFrame') ? 1 : 0;
      var fr = cls === 'QGroupBox' ? M.groupFrame : { l: fwd, t: fwd, r: fwd, b: fwd };
      n.w = sub.w + fr.l + fr.r; n.h = sub.h + fr.t + fr.b;
      n.mw = sub.minW + fr.l + fr.r; n.mh = sub.minH + fr.t + fr.b;
      if (cls === 'QGroupBox') {
        var t = textWidth(p.title || '', 9, false) + 19;
        n.w = Math.max(n.w, t); n.mw = Math.max(n.mw, t);
      }
      n.hp = 'Preferred'; n.vp = 'Preferred';
      finish(n, p);
      // khung chứa layout co giãn được nếu bên trong co giãn được
      n.expH = n.expH || sub.expH; n.expV = n.expV || sub.expV;
    } else if (api.isContainer(cls)) {
      var g = p.geometry;
      n.w = n.mw = g ? g.width : 100; n.h = n.mh = g ? g.height : 100;
      n.hp = 'Preferred'; n.vp = 'Preferred';
      finish(n, p);
    } else {
      finish(n, p);
    }
    return n;
  }

  function spacerNode(sp, api) {
    var p = api.readProps(sp);
    var vert = /Vertical/.test(p.orientation || '');
    var hint = p.sizeHint || (vert ? { w: 20, h: 40 } : { w: 40, h: 20 });
    var type = String(p.sizeType || 'Expanding'); type = type.slice(type.lastIndexOf(':') + 1);
    var n = { kind: 's', empty: true, w: hint.w, h: hint.h, mw: 0, mh: 0,
      hp: vert ? 'Minimum' : type, vp: vert ? type : 'Minimum' };
    return finish(n, null);
  }

  /* ---- Đo layout: sizeHint, min, max, co giãn ---- */
  function isEmpty(n) { return n.kind === 's' || (n.kind === 'l' && n.items.every(isEmpty)); }

  function axisInfo(list, horiz) {
    return list.map(function (n) {
      return horiz
        ? { hint: n.w, min: n.minW, max: n.maxW, grow: n.growH, exp: n.expH, empty: isEmpty(n) }
        : { hint: n.h, min: n.minH, max: n.maxH, grow: n.growV, exp: n.expV, empty: isEmpty(n) };
    });
  }

  function measureLayout(n) {
    var m = n.m;
    var items = n.items;
    if (n.cls === 'QHBoxLayout' || n.cls === 'QVBoxLayout') {
      var horiz = n.cls === 'QHBoxLayout';
      var sp = horiz ? n.hsp : n.vsp;
      var main = axisInfo(items, horiz), cross = axisInfo(items, !horiz);
      var ne = main.filter(function (a) { return !a.empty; }).length;
      var gaps = Math.max(0, ne - 1) * sp;
      var sum = function (k) { return main.reduce(function (s, a) { return s + a[k]; }, 0); };
      var mx = function (arr, k) { return arr.reduce(function (s, a) { return Math.max(s, a[k]); }, 0); };
      var mainHint = sum('hint') + gaps, mainMin = sum('min') + gaps;
      var mainMax = Math.min(INF, sum('max') + gaps);
      var crossHint = mx(cross, 'hint'), crossMin = mx(cross, 'min');
      var crossMax = cross.some(function (a) { return a.max >= INF; }) || !cross.length ? INF : mx(cross, 'max');
      set(n, horiz, mainHint, mainMin, mainMax, crossHint, crossMin, crossMax, main, cross);
    } else {
      var g = gridInfo(n);
      var colSum = function (arr, k, sp) {
        var ne = arr.filter(function (a) { return !a.empty; }).length;
        return arr.reduce(function (s, a) { return s + a[k]; }, 0) + Math.max(0, ne - 1) * sp;
      };
      n.w = colSum(g.cols, 'hint', n.hsp); n.minW = colSum(g.cols, 'min', n.hsp);
      n.h = colSum(g.rows, 'hint', n.vsp); n.minH = colSum(g.rows, 'min', n.vsp);
      n.growH = g.cols.some(function (a) { return a.grow; }); n.expH = g.cols.some(function (a) { return a.exp; });
      n.growV = g.rows.some(function (a) { return a.grow; }); n.expV = g.rows.some(function (a) { return a.exp; });
      n.maxW = n.growH ? INF : n.w; n.maxH = n.growV ? INF : n.h;
    }
    n.w += m.l + m.r; n.minW += m.l + m.r;
    n.h += m.t + m.b; n.minH += m.t + m.b;
    if (n.maxW < INF) n.maxW += m.l + m.r;
    if (n.maxH < INF) n.maxH += m.t + m.b;
  }

  function set(n, horiz, mh, mmin, mmax, ch, cmin, cmax, main, cross) {
    var growMain = main.some(function (a) { return a.grow; }), expMain = main.some(function (a) { return a.exp; });
    var growCross = cross.some(function (a) { return a.grow; }), expCross = cross.some(function (a) { return a.exp; });
    if (horiz) {
      n.w = mh; n.minW = mmin; n.maxW = growMain ? INF : mmax; n.growH = growMain; n.expH = expMain;
      n.h = ch; n.minH = cmin; n.maxH = growCross ? INF : cmax; n.growV = growCross; n.expV = expCross;
    } else {
      n.h = mh; n.minH = mmin; n.maxH = growMain ? INF : mmax; n.growV = growMain; n.expV = expMain;
      n.w = ch; n.minW = cmin; n.maxW = growCross ? INF : cmax; n.growH = growCross; n.expH = expCross;
    }
  }

  /* Gom thông tin theo cột / hàng cho QGridLayout và QFormLayout */
  function gridInfo(n) {
    var form = n.cls === 'QFormLayout';
    var nc = 0, nr = 0;
    n.items.forEach(function (it) {
      if (form && it.cs === 1 && it.col === 0 && n.items.length && isSpanRole(it)) it.cs = 2;
      nc = Math.max(nc, it.col + it.cs); nr = Math.max(nr, it.row + it.rs);
    });
    if (form) nc = 2;
    function blank() { return { hint: 0, min: 0, max: 0, grow: false, exp: false, empty: true, stretch: 0 }; }
    var cols = [], rows = [], i;
    for (i = 0; i < nc; i++) { cols.push(blank()); cols[i].stretch = n.colStretch[i] || 0; }
    for (i = 0; i < nr; i++) { rows.push(blank()); rows[i].stretch = n.rowStretch[i] || 0; }

    function acc(arr, idx, a) {
      var c = arr[idx];
      c.hint = Math.max(c.hint, a.hint); c.min = Math.max(c.min, a.min);
      c.grow = c.grow || a.grow; c.exp = c.exp || a.exp; c.empty = c.empty && a.empty;
      c.max = Math.max(c.max, a.max);
    }
    n.items.forEach(function (it) {
      var h = axisInfo([it], true)[0], v = axisInfo([it], false)[0];
      if (it.cs === 1) acc(cols, it.col, h);
      if (it.rs === 1) acc(rows, it.row, v);
    });
    // Ô trải nhiều cột/hàng: chỉ làm cột/hàng giãn nếu chưa cột/hàng nào trong đó giãn
    n.items.forEach(function (it) {
      [[cols, it.col, it.cs, axisInfo([it], true)[0]], [rows, it.row, it.rs, axisInfo([it], false)[0]]].forEach(function (x) {
        var arr = x[0], s = x[1], k = x[2], a = x[3], j;
        if (k === 1) return;
        for (j = s; j < s + k; j++) arr[j].empty = arr[j].empty && a.empty;
        var anyExp = false, anyGrow = false;
        for (j = s; j < s + k; j++) { anyExp = anyExp || arr[j].exp; anyGrow = anyGrow || arr[j].grow; }
        if (a.exp && !anyExp) arr[s + k - 1].exp = arr[s + k - 1].grow = true;
        else if (a.grow && !anyGrow) arr[s + k - 1].grow = true;
      });
    });
    // Đối tượng trải nhiều cột/hàng: nới cột/hàng cuối nếu thiếu chỗ
    n.items.forEach(function (it) {
      [[cols, it.col, it.cs, it.w, n.hsp], [rows, it.row, it.rs, it.h, n.vsp]].forEach(function (x) {
        var arr = x[0], s = x[1], k = x[2];
        if (k === 1) return;
        var tot = 0;
        for (var j = s; j < s + k; j++) tot += arr[j].hint;
        tot += (k - 1) * x[4];
        if (x[3] > tot) arr[s + k - 1].hint += x[3] - tot;
      });
    });
    if (form) {
      // Cột nhãn không bao giờ giãn; cột ô nhập giãn theo chiều ngang
      cols[0].grow = false; cols[0].exp = false;
      cols[1].grow = true; cols[1].exp = true;
      rows.forEach(function (r) { r.grow = r.exp; });
    }
    cols.forEach(function (c) { if (!c.grow) c.max = c.hint; else c.max = INF; });
    rows.forEach(function (r) { if (!r.grow) r.max = r.hint; else r.max = INF; });
    return { cols: cols, rows: rows };
  }
  function isSpanRole(it) { return false; }

  /* Tìm mức L sao cho tổng clamp(L*w, lo, hi) = T (đổ nước đều) */
  function waterFill(idx, w, lo, hi, T) {
    var f = function (L) { return idx.reduce(function (s, j) { return s + Math.min(hi[j], Math.max(lo[j], L * w[j])); }, 0); };
    var a = 0, b = 1;
    while (f(b) < T && b < 1e9) b *= 2;
    for (var k = 0; k < 60; k++) { var m = (a + b) / 2; if (f(m) < T) a = m; else b = m; }
    var out = {};
    idx.forEach(function (j) { out[j] = Math.min(hi[j], Math.max(lo[j], b * w[j])); });
    return out;
  }

  /* Chia khoảng trống cho các mục (gần giống qGeomCalc của Qt):
     - có hệ số giãn (stretch): chia theo tỉ lệ, không quan tâm cỡ mặc định
     - không: các mục "Expanding" (nếu không có thì các mục giãn được) to dần đều nhau */
  function distribute(arr, avail, stretchOf) {
    var n = arr.length, j;
    var sizes = arr.map(function (a) { return a.hint; });
    var total = sizes.reduce(function (s, v) { return s + v; }, 0);
    var all = []; for (j = 0; j < n; j++) all.push(j);
    var pick = function (f) { return all.filter(function (k) { return f(arr[k], k); }); };
    var hi = arr.map(function (a) { return a.max; });

    // Có hệ số giãn: chia theo tỉ lệ (kể cả khi thiếu chỗ), không quan tâm cỡ mặc định
    var cands = pick(function (a, k) { return stretchOf(k) > 0 && a.grow; });
    if (cands.length) {
      var rest = total - cands.reduce(function (s, k) { return s + sizes[k]; }, 0);
      var T = avail - rest;
      var lo = arr.map(function (a) { return a.min; });
      var sumLo = cands.reduce(function (s, k) { return s + lo[k]; }, 0);
      if (T >= sumLo) {
        var r1 = waterFill(cands, arr.map(function (a, k) { return stretchOf(k) || 0; }), lo, hi, T);
        cands.forEach(function (k) { sizes[k] = r1[k]; });
        var used = sizes.reduce(function (s, v) { return s + v; }, 0);
        return { sizes: sizes, leftover: Math.max(0, avail - used) };
      }
    }
    if (avail >= total) {
      cands = pick(function (a) { return a.exp && a.max > a.hint; });
      if (!cands.length) cands = pick(function (a) { return a.grow && a.max > a.hint; });
      if (cands.length) {
        var T2 = avail - (total - cands.reduce(function (s, k) { return s + sizes[k]; }, 0));
        var r2 = waterFill(cands, arr.map(function () { return 1; }), sizes.slice(), hi, T2);
        cands.forEach(function (k) { sizes[k] = r2[k]; });
      }
      var used2 = sizes.reduce(function (s, v) { return s + v; }, 0);
      return { sizes: sizes, leftover: Math.max(0, avail - used2) };
    }
    // Thiếu chỗ: co các mục co được, theo tỉ lệ phần co được
    var deficit = total - avail;
    var room = arr.map(function (a, k) { return Math.max(0, sizes[k] - a.min); });
    var tr = room.reduce(function (s, v) { return s + v; }, 0);
    for (j = 0; j < n; j++) sizes[j] -= tr > 0 ? Math.min(room[j], deficit * room[j] / tr) : 0;
    return { sizes: sizes, leftover: 0 };
  }

  /* Đặt các ô liên tiếp có khoảng cách (bỏ khoảng cách quanh mục rỗng) */
  function positions(arr, sizes, start, sp, leftover) {
    var pos = [], cur = start, prev = false;
    var ne = arr.filter(function (a) { return !a.empty; }).length;
    // Qt rải phần thừa (khi không mục nào giãn được) đều vào các khoảng giữa
    var gapExtra = leftover > 0 && ne > 1 ? leftover / (arr.length) : 0;
    var lead = leftover > 0 ? (ne > 1 ? gapExtra / 2 : leftover / 2) : 0;
    cur += lead;
    arr.forEach(function (a, i) {
      if (!a.empty && prev) cur += sp;
      if (i > 0) cur += gapExtra;
      pos.push(cur);
      cur += sizes[i];
      if (!a.empty) prev = true;
    });
    return pos;
  }

  /* Đặt một mục vào ô r: giới hạn theo max, căn giữa (hoặc theo alignment) */
  function placeIn(it, r, out) {
    if (it.kind === 's') return;
    if (it.kind === 'l') { layoutInto(it, r, out); return; }
    var a = it.align || '';
    var w = Math.min(r.w, it.maxW), h = Math.min(r.h, it.maxH);
    if (/AlignLeft|AlignRight|AlignHCenter|AlignCenter/.test(a)) w = Math.min(r.w, it.w);
    if (/AlignTop|AlignBottom|AlignVCenter|AlignCenter/.test(a)) h = Math.min(r.h, it.h);
    var x = r.x, y = r.y;
    if (/AlignRight/.test(a)) x = r.x + r.w - w;
    else if (!/AlignLeft|AlignLeading/.test(a)) x = r.x + (r.w - w) / 2;
    if (/AlignBottom/.test(a)) y = r.y + r.h - h;
    else if (!/AlignTop/.test(a)) y = r.y + (r.h - h) / 2;
    out.push({ node: it, x: x, y: y, w: w, h: h });
  }

  function layoutInto(n, rect, out) {
    var m = n.m;
    var r = { x: rect.x + m.l, y: rect.y + m.t, w: Math.max(0, rect.w - m.l - m.r), h: Math.max(0, rect.h - m.t - m.b) };
    if (n.cls === 'QHBoxLayout' || n.cls === 'QVBoxLayout') {
      var horiz = n.cls === 'QHBoxLayout';
      var sp = horiz ? n.hsp : n.vsp;
      var main = axisInfo(n.items, horiz);
      var ne = main.filter(function (a) { return !a.empty; }).length;
      var avail = (horiz ? r.w : r.h) - Math.max(0, ne - 1) * sp;
      var d = distribute(main, avail, function (j) { return n.stretch[j] || 0; });
      var pos = positions(main, d.sizes, horiz ? r.x : r.y, sp, d.leftover);
      n.items.forEach(function (it, i) {
        var cell = horiz
          ? { x: pos[i], y: r.y, w: d.sizes[i], h: r.h }
          : { x: r.x, y: pos[i], w: r.w, h: d.sizes[i] };
        placeIn(it, cell, out);
      });
      return;
    }
    var g = gridInfo(n);
    var form = n.cls === 'QFormLayout';
    var neC = g.cols.filter(function (a) { return !a.empty; }).length;
    var neR = g.rows.filter(function (a) { return !a.empty; }).length;
    var dc = distribute(g.cols, r.w - Math.max(0, neC - 1) * n.hsp, function (j) { return g.cols[j].stretch; });
    var dr = distribute(g.rows, r.h - Math.max(0, neR - 1) * n.vsp, function (j) { return g.rows[j].stretch; });
    // Form layout: các hàng xếp từ trên xuống, không rải khoảng trống
    var px = positions(g.cols, dc.sizes, r.x, n.hsp, form ? 0 : dc.leftover);
    var py = positions(g.rows, dr.sizes, r.y, n.vsp, form ? 0 : dr.leftover);
    n.items.forEach(function (it) {
      var c2 = it.col + it.cs - 1, r2 = it.row + it.rs - 1;
      var cell = { x: px[it.col], y: py[it.row], w: px[c2] + dc.sizes[c2] - px[it.col], h: py[r2] + dr.sizes[r2] - py[it.row] };
      if (form && it.kind === 'w') {
        if (it.col === 0 && it.cs === 1) {
          // Nhãn: sát trái, cao bằng hàng (chữ tự căn giữa theo chiều dọc)
          out.push({ node: it, x: cell.x, y: cell.y, w: Math.min(cell.w, it.w), h: Math.min(cell.h, it.maxH) });
          return;
        }
        // Ô nhập: giãn ngang nếu được, nếu không giữ cỡ mặc định và sát trái
        var w = it.growH ? Math.min(cell.w, it.maxW) : Math.min(cell.w, it.w);
        var h = Math.min(cell.h, it.maxH);
        out.push({ node: it, x: cell.x, y: cell.y + (cell.h - h) / 2, w: w, h: h });
        return;
      }
      placeIn(it, cell, out);
    });
  }

  /* Tính vị trí cho layout trong khung rect. Trả về [{node, x, y, w, h}] (đã làm tròn) */
  DN.computeLayout = function (node, rect) {
    var out = [];
    layoutInto(node, rect, out);
    out.forEach(function (o) {
      var x2 = Math.round(o.x + o.w), y2 = Math.round(o.y + o.h);
      o.x = Math.round(o.x); o.y = Math.round(o.y);
      o.w = Math.max(1, x2 - o.x); o.h = Math.max(1, y2 - o.y);
    });
    return out;
  };
})();
