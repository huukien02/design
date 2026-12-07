/* Bàn vẽ: hiển thị cửa sổ, kéo thả, di chuyển, đổi cỡ, chọn nhiều. */
window.DN = window.DN || {};

(function () {
  var body, win, titleEl, sizeEl;
  var drag = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function ptToPx(pt) { return (pt * 4 / 3) + 'px'; }

  function colorStyle(w) {
    var s = '';
    if (w.color) s += 'color:' + w.color + ';';
    if (w.bg) s += 'background:' + w.bg + ';';
    return s;
  }

  /* HTML mô phỏng hình dạng widget Qt */
  function innerHtml(w) {
    var cs = colorStyle(w);
    var dis = ' tabindex="-1"';
    switch (w.type) {
      case 'QLabel':
        return '<div class="qt-label align-' + (w.align || 'left') + '" style="' + cs + '">' + esc(w.text) + '</div>';
      case 'QPushButton':
        return '<button type="button" class="qt-button" style="' + cs + '"' + dis + '>' + esc(w.text) + '</button>';
      case 'QLineEdit':
        return '<input type="text" class="qt-lineedit" style="' + cs + '" value="' + esc(w.text) +
          '" placeholder="' + esc(w.placeholder) + '"' + (w.readOnly ? ' readonly' : '') + dis + '>';
      case 'QTextEdit':
        return '<textarea class="qt-textedit" style="' + cs + '" placeholder="' + esc(w.placeholder) + '"' +
          (w.readOnly ? ' readonly' : '') + dis + '>' + esc(w.text) + '</textarea>';
      case 'QSpinBox':
        return '<input type="number" class="qt-spinbox" style="' + cs + '" min="' + w.min + '" max="' + w.max +
          '" value="' + w.value + '"' + dis + '>';
      case 'QCheckBox':
      case 'QRadioButton':
        var t = w.type === 'QCheckBox' ? 'checkbox' : 'radio';
        return '<label class="qt-check" style="' + cs + '"><input type="' + t + '" name="grp-' + (w.parent || 'root') + '"' +
          (w.checked ? ' checked' : '') + dis + '><span>' + esc(w.text) + '</span></label>';
      case 'QComboBox':
        return '<select class="qt-combo" style="' + cs + '"' + dis + '>' +
          (w.items || []).map(function (i) { return '<option>' + esc(i) + '</option>'; }).join('') + '</select>';
      case 'QListWidget':
        return '<div class="qt-list" style="' + cs + '">' +
          (w.items || []).map(function (i) { return '<div class="qt-list-item">' + esc(i) + '</div>'; }).join('') + '</div>';
      case 'QGroupBox':
        return '<fieldset class="qt-group" style="' + cs + '"><legend>' + esc(w.text) + '</legend></fieldset>';
      case 'Image':
        var src = w.image && DN.images[w.image];
        if (src) return '<div class="qt-image" style="' + cs + '"><img src="' + src + '" class="' + (w.scaled !== false ? 'fill' : 'natural') + '" draggable="false"></div>';
        return '<div class="qt-image ph" style="' + cs + '"><i class="bi bi-image"></i><span>' + esc(w.image || 'Chưa chọn ảnh') + '</span></div>';
      case 'Line':
        return '<div class="qt-line ' + (w.orient === 'v' ? 'v' : 'h') + '"></div>';
      case 'QProgressBar':
        var pct = w.max > w.min ? Math.round((w.value - w.min) * 100 / (w.max - w.min)) : 0;
        pct = Math.max(0, Math.min(100, pct));
        return '<div class="qt-progress" style="' + cs + '"><div class="groove"><div class="bar" style="width:' + pct + '%"></div></div><span class="txt">' + pct + '%</span></div>';
      case 'QLCDNumber':
        var digits = String(Math.round(w.value || 0));
        return '<div class="qt-lcd" style="' + cs + 'font-size:' + Math.max(8, Math.round(w.h * 0.62)) + 'px">' +
          esc(digits.length > (w.digits || 5) ? 'E' : digits) + '</div>';
      case 'QDoubleSpinBox':
        var dec = w.decimals != null ? w.decimals : 2;
        return '<input type="number" class="qt-spinbox qt-dspin" style="' + cs + '" step="' + Math.pow(10, -dec) + '" min="' + w.min +
          '" max="' + w.max + '" value="' + Number(w.value || 0).toFixed(dec) + '"' + dis + '>';
      case 'QSlider':
        return '<div class="qt-slider-wrap ' + (w.orient === 'v' ? 'v' : 'h') + '" style="' + cs + '"><input type="range" class="qt-slider" min="' + w.min +
          '" max="' + w.max + '" value="' + w.value + '"' + dis + '></div>';
      case 'QDial':
        var range = (w.max - w.min) || 1;
        var ang = -150 + 300 * ((w.value - w.min) / range);
        return '<div class="qt-dial" style="' + cs + '"><div class="face"><div class="knob" style="transform:rotate(' + ang + 'deg)"></div></div></div>';
      case 'QDateEdit':
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(w.date || '') || [0, '2000', '01', '01'];
        return '<div class="qt-date" style="' + cs + '"><input type="text" value="' + m[3] + '/' + m[2] + '/' + m[1] + '"' + dis + '>' +
          '<span class="btn-dd">' + (w.calendar !== false ? '<i class="bi bi-chevron-down"></i>' : '<i class="bi bi-chevron-expand"></i>') + '</span></div>';
      case 'QTableWidget':
        var cols = w.columns || [], rows = Math.min(w.rows || 0, 60);
        var hd = '<tr><th class="corner"></th>' + cols.map(function (c, i) { return '<th>' + esc(c || String(i + 1)) + '</th>'; }).join('') + '</tr>';
        var bd = '';
        for (var r = 0; r < rows; r++) {
          bd += '<tr><th>' + (r + 1) + '</th>' + cols.map(function () { return '<td' + (DN.state.preview ? ' contenteditable="true"' : '') + '></td>'; }).join('') + '</tr>';
        }
        return '<div class="qt-table" style="' + cs + '"><table><thead>' + hd + '</thead><tbody>' + bd + '</tbody></table></div>';
      case 'QFrame':
        return '<div class="qt-frame shape-' + (w.shape || 'StyledPanel') + '" style="' + cs + '"></div>';
      case 'QTabWidget':
        var cur = w.currentTab || 0;
        return '<div class="qt-tabs" style="' + cs + '"><div class="qt-tabbar">' + (w.tabs || []).map(function (t, i) {
          return '<span class="qt-tab' + (i === cur ? ' active' : '') + '" data-tab="' + i + '">' + esc(t.title) + '</span>';
        }).join('') + '</div><div class="qt-tabpage"></div></div>';
    }
    return '';
  }

  function setGeom(el, w) {
    el.style.left = w.x + 'px';
    el.style.top = w.y + 'px';
    el.style.width = w.w + 'px';
    el.style.height = w.h + 'px';
  }

  function renderWidget(w) {
    var el = document.createElement('div');
    el.className = 'qw qw-' + w.type;
    el.dataset.id = w.id;
    setGeom(el, w);
    var ef = DN.effectiveFont(w);
    el.style.fontSize = ptToPx(ef.size);
    if (ef.bold) el.style.fontWeight = 'bold';
    if (ef.italic) el.style.fontStyle = 'italic';
    if (ef.family) el.style.fontFamily = '"' + ef.family + '", "Segoe UI", sans-serif';
    el.innerHTML = innerHtml(w);

    if (DN.SPEC[w.type].container) {
      var k = document.createElement('div');
      k.className = 'qw-kids';
      var tab;
      if (w.type === 'QTabWidget') {
        var T = DN.TAB_PAGE;
        Object.assign(k.style, { left: T.l + 'px', top: T.t + 'px', right: T.r + 'px', bottom: T.b + 'px' });
        tab = w.currentTab || 0;
      }
      DN.childrenOf(w.id, undefined, tab).forEach(function (c) { k.appendChild(renderWidget(c)); });
      el.appendChild(k);
    }

    var sel = DN.state.selection;
    if (sel.indexOf(w.id) >= 0) {
      el.classList.add('selected');
      var b = document.createElement('div');
      b.className = 'qw-badge';
      b.textContent = w.name;
      el.appendChild(b);
      if (sel.length === 1) {
        ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (d) {
          var h = document.createElement('div');
          h.className = 'rh rh-' + d;
          h.dataset.dir = d;
          el.appendChild(h);
        });
      }
    }
    return el;
  }

  DN.renderCanvas = function () {
    var f = DN.state.form;
    body.style.width = f.w + 'px';
    body.style.height = f.h + 'px';
    titleEl.textContent = f.title || ' ';
    sizeEl.textContent = f.w + ' × ' + f.h;
    body.classList.toggle('show-grid', DN.state.grid && !DN.state.preview);
    win.classList.toggle('preview', DN.state.preview);
    body.innerHTML = '';
    DN.childrenOf(null).forEach(function (w) { body.appendChild(renderWidget(w)); });
    // Style QSS (từ file .ui hoặc ô "Style nâng cao") -> CSS
    var css = '';
    try { css = DN.qssToCss(f); } catch (err) { console.warn('QSS:', err); }
    var tag = document.getElementById('qssStyle');
    if (tag.textContent !== css) tag.textContent = css;
  };

  /* ---- Tiện ích toạ độ ---- */
  function bodyPoint(e) {
    var r = body.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function snap(v, e) {
    if (!DN.state.grid || (e && e.altKey)) return Math.round(v);
    return Math.round(v / DN.GRID) * DN.GRID;
  }
  function depth(w) { var d = 0; while (w.parent) { d++; w = DN.find(w.parent); } return d; }

  /* Khung nhóm sâu nhất chứa điểm p (bỏ qua các id trong exclude) */
  DN.groupAt = function (p, exclude) {
    exclude = exclude || new Set();
    var best = null, bestDepth = -1;
    DN.state.form.widgets.forEach(function (w) {
      if (!DN.SPEC[w.type].container || exclude.has(w.id) || !DN.isShown(w)) return;
      var a = DN.absPos(w);
      var ins = w.type === 'QTabWidget' ? DN.TAB_PAGE : { l: 0, t: 0, r: 0, b: 0 };
      if (p.x >= a.x + ins.l && p.y >= a.y + ins.t && p.x < a.x + w.w - ins.r && p.y < a.y + w.h - ins.b) {
        var d = depth(w);
        // ">=": hai khung chồng nhau cùng cấp thì chọn khung vẽ sau (nằm trên)
        if (d >= bestDepth) { best = w; bestDepth = d; }
      }
    });
    return best;
  };

  /* Góc trên-trái vùng chứa con của khung (toạ độ cửa sổ) */
  DN.contentBase = function (c) {
    if (!c) return { x: 0, y: 0 };
    var a = DN.absPos(c), o = DN.contentOffset(c);
    return { x: a.x + o.x, y: a.y + o.y };
  };

  function elOf(id) { return body.querySelector('.qw[data-id="' + id + '"]'); }

  function highlightTarget(g) {
    body.querySelectorAll('.drop-target').forEach(function (e) { e.classList.remove('drop-target'); });
    if (g) { var el = elOf(g.id); if (el) el.classList.add('drop-target'); }
  }

  /* Chuyển đối tượng sang khung mới, giữ nguyên vị trí trên màn hình */
  function reparent(w, newParent) {
    var newPid = newParent ? newParent.id : null;
    var newTab = newParent && newParent.type === 'QTabWidget' ? (newParent.currentTab || 0) : undefined;
    if ((w.parent || null) === newPid && w.tab === newTab) return;
    var a = DN.absPos(w);
    var pa = DN.contentBase(newParent);
    w.parent = newPid;
    if (newTab === undefined) delete w.tab; else w.tab = newTab;
    w.x = a.x - pa.x;
    w.y = a.y - pa.y;
  }

  /* ---- Chuột ---- */
  function onDown(e) {
    if (DN.state.preview || e.button !== 0) return;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    e.preventDefault();
    var sel = DN.state.selection;
    var handle = e.target.closest('.rh');
    var wEl = e.target.closest('.qw');

    // Bấm vào tên thẻ: chuyển trang và chọn khung thẻ
    var tabEl = e.target.closest('.qt-tab');
    if (tabEl && wEl) {
      var tw = DN.find(wEl.dataset.id);
      tw.currentTab = parseInt(tabEl.dataset.tab, 10);
      DN.state.selection = [tw.id];
      DN.history.commit();
      DN.renderAll();
      return;
    }

    if (handle && wEl) {
      var w = DN.find(wEl.dataset.id);
      drag = { mode: 'resize', id: w.id, dir: handle.dataset.dir, sx: e.clientX, sy: e.clientY,
        r: { x: w.x, y: w.y, w: w.w, h: w.h } };
      return;
    }

    if (wEl) {
      var id = wEl.dataset.id;
      var changed = false;
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        var i = sel.indexOf(id);
        if (i >= 0) sel.splice(i, 1); else sel.push(id);
        changed = true;
      } else if (sel.indexOf(id) < 0) {
        DN.state.selection = [id];
        changed = true;
      }
      if (changed) DN.renderAll();
      if (DN.state.selection.indexOf(id) < 0) return;

      // Chỉ kéo các đối tượng mà khung cha của chúng không đang được chọn
      var selSet = new Set(DN.state.selection);
      var ids = DN.state.selection.filter(function (sid) {
        var w2 = DN.find(sid);
        while (w2 && w2.parent) { if (selSet.has(w2.parent)) return false; w2 = DN.find(w2.parent); }
        return true;
      });
      var starts = {};
      ids.forEach(function (sid) { var w3 = DN.find(sid); starts[sid] = { x: w3.x, y: w3.y }; });
      var exclude = new Set();
      ids.forEach(function (sid) { exclude.add(sid); DN.descendantIds(sid).forEach(function (d) { exclude.add(d); }); });
      drag = { mode: 'move', ids: ids, primary: ids.indexOf(id) >= 0 ? id : ids[0], starts: starts,
        exclude: exclude, sx: e.clientX, sy: e.clientY, moved: false };
      return;
    }

    // Bấm vào chỗ trống: bỏ chọn và bắt đầu kéo khung chọn
    if (!(e.shiftKey || e.ctrlKey)) {
      if (DN.state.selection.length) { DN.state.selection = []; DN.renderAll(); }
    }
    var p = bodyPoint(e);
    var m = document.createElement('div');
    m.className = 'marquee';
    body.appendChild(m);
    drag = { mode: 'marquee', p0: p, el: m, add: e.shiftKey || e.ctrlKey };
  }

  function onMove(e) {
    if (!drag) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;

    if (drag.mode === 'move') {
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      drag.moved = true;
      body.classList.add('dragging');
      var p0 = drag.starts[drag.primary];
      var ddx = snap(p0.x + dx, e) - p0.x;
      var ddy = snap(p0.y + dy, e) - p0.y;
      drag.ddx = ddx; drag.ddy = ddy;
      drag.ids.forEach(function (id) {
        var el = elOf(id);
        if (el) {
          el.style.left = (drag.starts[id].x + ddx) + 'px';
          el.style.top = (drag.starts[id].y + ddy) + 'px';
          el.classList.add('moving');
        }
      });
      highlightTarget(DN.groupAt(bodyPoint(e), drag.exclude));
    } else if (drag.mode === 'resize') {
      var r = Object.assign({}, drag.r), d = drag.dir;
      if (d.indexOf('e') >= 0) r.w = snap(drag.r.x + drag.r.w + dx, e) - r.x;
      if (d.indexOf('s') >= 0) r.h = snap(drag.r.y + drag.r.h + dy, e) - r.y;
      if (d.indexOf('w') >= 0) { var nx = snap(drag.r.x + dx, e); r.w = drag.r.x + drag.r.w - nx; r.x = nx; }
      if (d.indexOf('n') >= 0) { var ny = snap(drag.r.y + dy, e); r.h = drag.r.y + drag.r.h - ny; r.y = ny; }
      if (r.w < 10) { if (d.indexOf('w') >= 0) r.x = drag.r.x + drag.r.w - 10; r.w = 10; }
      if (r.h < 10) { if (d.indexOf('n') >= 0) r.y = drag.r.y + drag.r.h - 10; r.h = 10; }
      drag.result = r;
      var el2 = elOf(drag.id);
      if (el2) setGeom(el2, r);
      DN.showStatus(r.w + ' × ' + r.h);
    } else if (drag.mode === 'marquee') {
      var p = bodyPoint(e);
      var x = Math.min(p.x, drag.p0.x), y = Math.min(p.y, drag.p0.y);
      drag.rect = { x: x, y: y, w: Math.abs(p.x - drag.p0.x), h: Math.abs(p.y - drag.p0.y) };
      Object.assign(drag.el.style, { left: x + 'px', top: y + 'px', width: drag.rect.w + 'px', height: drag.rect.h + 'px' });
    } else if (drag.mode === 'form') {
      var f = DN.state.form;
      f.w = Math.max(120, snap(drag.r.w + dx, e));
      f.h = Math.max(80, snap(drag.r.h + dy, e));
      body.style.width = f.w + 'px';
      body.style.height = f.h + 'px';
      sizeEl.textContent = f.w + ' × ' + f.h;
    }
  }

  function onUp(e) {
    if (!drag) return;
    var d = drag;
    drag = null;
    body.classList.remove('dragging');
    highlightTarget(null);

    if (d.mode === 'move') {
      if (!d.moved) return;
      var target = DN.groupAt(bodyPoint(e), d.exclude);
      d.ids.forEach(function (id) {
        var w = DN.find(id);
        w.x = d.starts[id].x + (d.ddx || 0);
        w.y = d.starts[id].y + (d.ddy || 0);
        reparent(w, target);
      });
      DN.history.commit();
      DN.renderAll();
    } else if (d.mode === 'resize') {
      if (!d.result) return;
      Object.assign(DN.find(d.id), d.result);
      DN.history.commit();
      DN.renderAll();
    } else if (d.mode === 'marquee') {
      d.el.remove();
      if (!d.rect || d.rect.w < 3 || d.rect.h < 3) return;
      var R = d.rect;
      var picked = DN.state.form.widgets.filter(function (w) {
        if (!DN.isShown(w)) return false;
        var a = DN.absPos(w);
        return a.x >= R.x && a.y >= R.y && a.x + w.w <= R.x + R.w && a.y + w.h <= R.y + R.h;
      }).map(function (w) { return w.id; });
      // Nếu chọn cả khung, bỏ các con bên trong (đi theo khung)
      var pickedSet = new Set(picked);
      picked = picked.filter(function (id) {
        var w = DN.find(id);
        while (w.parent) { if (pickedSet.has(w.parent)) return false; w = DN.find(w.parent); }
        return true;
      });
      if (d.add) picked.forEach(function (id) { if (DN.state.selection.indexOf(id) < 0) DN.state.selection.push(id); });
      else DN.state.selection = picked;
      DN.renderAll();
    } else if (d.mode === 'form') {
      DN.history.commit();
      DN.renderAll();
    }
    DN.showStatus('');
  }

  /* ---- Thả từ khung Đối tượng ---- */
  function onDragOver(e) {
    if (DN.state.preview) return;
    if (Array.prototype.indexOf.call(e.dataTransfer.types, 'text/x-dn-widget') < 0) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    highlightTarget(DN.groupAt(bodyPoint(e)));
  }

  function onDrop(e) {
    var type = e.dataTransfer.getData('text/x-dn-widget');
    highlightTarget(null);
    if (!DN.SPEC[type] || DN.state.preview) return;
    e.preventDefault();
    var p = bodyPoint(e);
    var g = DN.groupAt(p);
    var base = DN.contentBase(g);
    DN.addWidget(type, snap(p.x - base.x), snap(p.y - base.y), g ? g.id : null);
  }

  /* Thêm đối tượng mới, chọn nó và lưu lịch sử */
  DN.addWidget = function (type, x, y, parentId) {
    var w = DN.createWidget(type, x, y, parentId);
    DN.state.selection = [w.id];
    DN.history.commit();
    DN.renderAll();
    DN.showStatus('Đã thêm ' + DN.SPEC[type].vi + ' – tên: ' + w.name, 2500);
    return w;
  };

  /* ---- Xem trước: bấm vào mục trong danh sách ---- */
  function onPreviewClick(e) {
    if (!DN.state.preview) return;
    var tabEl = e.target.closest('.qt-tab');
    if (tabEl) {
      var tw = DN.find(tabEl.closest('.qw').dataset.id);
      tw.currentTab = parseInt(tabEl.dataset.tab, 10);
      DN.renderCanvas();
      return;
    }
    var it = e.target.closest('.qt-list-item');
    if (it) {
      it.parentNode.querySelectorAll('.qt-list-item.active').forEach(function (x) { x.classList.remove('active'); });
      it.classList.add('active');
    }
  }

  DN.initCanvas = function () {
    body = document.getElementById('formBody');
    win = document.getElementById('formWindow');
    titleEl = document.getElementById('formTitle');
    sizeEl = document.getElementById('formSize');

    body.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    body.addEventListener('dragover', onDragOver);
    body.addEventListener('dragleave', function () { highlightTarget(null); });
    body.addEventListener('drop', onDrop);
    body.addEventListener('click', onPreviewClick);

    document.getElementById('formResize').addEventListener('pointerdown', function (e) {
      if (DN.state.preview) return;
      e.preventDefault();
      drag = { mode: 'form', sx: e.clientX, sy: e.clientY, r: { w: DN.state.form.w, h: DN.state.form.h } };
    });

    // Bấm vào vùng xám ngoài cửa sổ: bỏ chọn
    document.getElementById('canvasArea').addEventListener('pointerdown', function (e) {
      if (e.target.id === 'canvasArea' && DN.state.selection.length && !DN.state.preview) {
        DN.state.selection = [];
        DN.renderAll();
      }
    });
  };
})();
