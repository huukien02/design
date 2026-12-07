/* Các tiện ích giúp làm ít thao tác hơn:
   - Tự giãn đối tượng cho vừa chữ
   - Gợi ý tên theo chữ (btn + "Tính tổng" -> btnTinhTong)
   - Bấm đúp (hoặc F2) để sửa chữ ngay trên cửa sổ
   - Menu chuột phải: sửa chữ, đổi tên, nhân bản, xóa, đưa lên trên / xuống dưới */
window.DN = window.DN || {};

(function () {
  /* ---- Đo chữ ---- */
  var ctx2d = null;
  function measure(text, w) {
    var f = DN.effectiveFont(w);
    var pt = f.size || DN.DEFAULT_PT;
    if (!ctx2d) ctx2d = document.createElement('canvas').getContext('2d');
    ctx2d.font = (f.italic ? 'italic ' : '') + (f.bold ? 'bold ' : '') + (pt * 4 / 3) + 'px ' +
      (f.family ? '"' + f.family + '", ' : '') + '"Segoe UI", Tahoma, Arial, sans-serif';
    var lines = String(text || '').split('\n');
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, ctx2d.measureText(l).width); });
    var lineH = Math.round(pt * 16 / 9) + 2;
    return { w: Math.ceil(tw), h: lineH * lines.length, lineH: lineH };
  }

  /* Đối tượng có chữ hiện trên mặt: thêm khoảng đệm bao nhiêu */
  var PAD = {
    QLabel: { x: 8, y: 6 },
    QPushButton: { x: 26, y: 14 },
    QCheckBox: { x: 34, y: 8 },
    QRadioButton: { x: 34, y: 8 },
    QGroupBox: { x: 30, y: 0 }
  };
  DN.TEXT_KINDS = Object.keys(PAD);

  /* Chỉ giãn ra (không tự co lại) để giữ kích thước đã kéo bằng tay */
  DN.fitText = function (w) {
    var p = PAD[w.type];
    if (!p) return false;
    var m = measure(w.text, w);
    var needW = m.w + p.x, changed = false;
    if (needW > w.w) { w.w = Math.ceil(needW / 2) * 2; changed = true; }
    if (w.type !== 'QGroupBox') {
      var needH = m.h + p.y;
      if (needH > w.h) { w.h = needH; changed = true; }
    }
    return changed;
  };

  /* ---- Gợi ý tên theo chữ ---- */
  DN.isAutoName = function (w) {
    return new RegExp('^' + DN.SPEC[w.type].prefix + '\\d+$').test(w.name);
  };
  DN.nameFromText = function (w) {
    var t = (w.text || '').trim();
    var def = (DN.SPEC[w.type].defaults || {}).text;
    if (!t || t === def) return null;
    var words = DN.removeAccents(t).replace(/[^A-Za-z0-9]+/g, ' ').trim().split(/\s+/).slice(0, 3);
    var body = words.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).join('');
    if (!body) return null;
    var name = DN.SPEC[w.type].prefix + body;
    if (DN.validateName(name, w.id).ok) return name;
    var alt = DN.uniqueName(name, DN.usedNames(w.id));
    return DN.validateName(alt, w.id).ok ? alt : null;
  };

  /* ---- Sửa chữ tại chỗ ---- */
  var editor = null;
  DN.canInlineEdit = function (w) { return !!w && DN.TEXT_KINDS.indexOf(w.type) >= 0; };

  DN.inlineEdit = function (id) {
    var w = DN.find(id);
    if (!w || DN.state.preview) return;
    if (!DN.canInlineEdit(w)) { focusContentField(); return; }
    closeEditor(false);
    var el = document.querySelector('#formBody .qw[data-id="' + id + '"]');
    if (!el) return;
    var r = el.getBoundingClientRect();
    var multi = w.type === 'QLabel' && /\n/.test(w.text || '');
    var inp = document.createElement(multi ? 'textarea' : 'input');
    inp.className = 'inline-editor';
    inp.value = w.text || '';
    var f = DN.effectiveFont(w);
    var top = w.type === 'QGroupBox' ? r.top - 2 : r.top;
    var h = w.type === 'QGroupBox' ? 24 : Math.max(r.height, 24);
    Object.assign(inp.style, {
      left: r.left + 'px', top: top + 'px', width: Math.max(r.width, 120) + 'px', height: h + 'px',
      fontSize: ((f.size || DN.DEFAULT_PT) * 4 / 3) + 'px', fontWeight: f.bold ? 'bold' : 'normal'
    });
    document.body.appendChild(inp);
    editor = { el: inp, id: id, old: w.text };
    inp.focus();
    inp.select();
    inp.addEventListener('input', function () {
      w.text = inp.value;
      DN.fitText(w);
      DN.renderCanvas();
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !(multi && e.shiftKey)) { e.preventDefault(); closeEditor(true); }
      else if (e.key === 'Escape') { e.preventDefault(); closeEditor(false); }
      e.stopPropagation();
    });
    inp.addEventListener('blur', function () { closeEditor(true); });
  };

  function closeEditor(save) {
    if (!editor) return;
    var ed = editor; editor = null;
    var w = DN.find(ed.id);
    if (w) {
      if (!save) w.text = ed.old;
      else DN.fitText(w);
    }
    ed.el.remove();
    if (save && w && w.text !== ed.old) DN.history.commit();
    DN.renderAll();
  }

  /* Đối tượng không có chữ trên mặt: nhảy tới ô sửa đầu tiên trong bảng Thuộc tính */
  function focusContentField() {
    var f = document.querySelector('#propsBody [data-f]:not([type=checkbox])');
    if (!f) return;
    f.focus({ preventScroll: true });
    if (f.select) f.select();
    // Chỉ cuộn bảng Thuộc tính (không kéo theo các khung khác)
    var pane = document.getElementById('propsPanel');
    var fr = f.getBoundingClientRect(), pr = pane.getBoundingClientRect();
    if (fr.top < pr.top + 60 || fr.bottom > pr.bottom) pane.scrollTop += fr.top - pr.top - 120;
  }

  /* ---- Đưa lên trên / xuống dưới ---- */
  function restack(toFront) {
    var ids = new Set(DN.state.selection);
    var list = DN.state.form.widgets;
    var moving = list.filter(function (w) { return ids.has(w.id); });
    var rest = list.filter(function (w) { return !ids.has(w.id); });
    DN.state.form.widgets = toFront ? rest.concat(moving) : moving.concat(rest);
    DN.history.commit();
    DN.renderAll();
  }

  /* ---- Menu chuột phải ---- */
  var menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }

  function showMenu(x, y, items) {
    closeMenu();
    menu = document.createElement('div');
    menu.className = 'dropdown-menu show ctx-menu';
    menu.innerHTML = items.map(function (it, i) {
      if (it === '-') return '<div class="dropdown-divider"></div>';
      return '<button type="button" class="dropdown-item' + (it.danger ? ' text-danger' : '') + '"' +
        (it.disabled ? ' disabled' : '') + ' data-i="' + i + '"><i class="bi ' + it.icon + '"></i> ' + it.label +
        (it.key ? '<span class="ctx-key">' + it.key + '</span>' : '') + '</button>';
    }).join('');
    document.body.appendChild(menu);
    var mw = menu.offsetWidth, mh = menu.offsetHeight;
    menu.style.left = Math.min(x, window.innerWidth - mw - 4) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - mh - 4) + 'px';
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b) return;
      var it = items[parseInt(b.dataset.i, 10)];
      closeMenu();
      it.run();
    });
  }

  function onContextMenu(e) {
    if (DN.state.preview) return;
    e.preventDefault();
    var wEl = e.target.closest('.qw');
    if (wEl) {
      var id = wEl.dataset.id;
      if (DN.state.selection.indexOf(id) < 0) { DN.state.selection = [id]; DN.renderAll(); }
      var one = DN.state.selection.length === 1 ? DN.find(DN.state.selection[0]) : null;
      var items = [];
      if (one) {
        items.push({ icon: 'bi-cursor-text', label: DN.canInlineEdit(one) ? 'Sửa chữ' : 'Sửa nội dung', key: 'F2',
          run: function () { DN.inlineEdit(one.id); } });
        items.push({ icon: 'bi-tag', label: 'Đổi tên', run: function () {
          var n = document.getElementById('pName'); if (n) { n.focus(); n.select(); }
        } });
        items.push({ icon: 'bi-question-circle', label: 'Hướng dẫn', run: function () { DN.showGuide(one.type, one.name); } });
        items.push('-');
      }
      items.push({ icon: 'bi-copy', label: 'Nhân bản', key: 'Ctrl+D', run: function () { DN.doAction('duplicate'); } });
      items.push({ icon: 'bi-front', label: 'Đưa lên trên cùng', run: function () { restack(true); } });
      items.push({ icon: 'bi-back', label: 'Đưa xuống dưới cùng', run: function () { restack(false); } });
      items.push('-');
      items.push({ icon: 'bi-trash', label: 'Xóa', key: 'Delete', danger: true, run: function () { DN.doAction('delete'); } });
      showMenu(e.clientX, e.clientY, items);
    } else {
      if (DN.state.selection.length) { DN.state.selection = []; DN.renderAll(); }
      showMenu(e.clientX, e.clientY, [
        { icon: 'bi-clipboard', label: 'Dán', key: 'Ctrl+V', disabled: !(DN.state.clipboard && DN.state.clipboard.length),
          run: function () { DN.doAction('paste'); } },
        { icon: 'bi-check2-all', label: 'Chọn tất cả', key: 'Ctrl+A', run: function () { DN.doAction('selectAll'); } },
        '-',
        { icon: 'bi-eye', label: 'Xem trước', run: function () { DN.doAction('preview'); } }
      ]);
    }
  }

  DN.initSmart = function () {
    var body = document.getElementById('formBody');
    body.addEventListener('dblclick', function (e) {
      if (DN.state.preview) return;
      var wEl = e.target.closest('.qw');
      if (!wEl || e.target.closest('.qt-tab')) return;
      // Bấm đúp vào khung chứa: sửa tiêu đề chỉ khi bấm vào phần tiêu đề
      var w = DN.find(wEl.dataset.id);
      if (w.type === 'QGroupBox') {
        var r = wEl.getBoundingClientRect();
        if (e.clientY - r.top > 22) return;
      } else if (DN.SPEC[w.type].container) return;
      DN.state.selection = [w.id];
      DN.renderAll();
      DN.inlineEdit(w.id);
    });
    body.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('pointerdown', function (e) { if (menu && !menu.contains(e.target)) closeMenu(); }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
      var tag = (e.target.tagName || '').toLowerCase();
      if (e.key === 'F2' && tag !== 'input' && tag !== 'textarea' && DN.state.selection.length === 1 && !DN.state.preview) {
        e.preventDefault();
        DN.inlineEdit(DN.state.selection[0]);
      }
    });
    window.addEventListener('resize', closeMenu);
    document.getElementById('canvasArea').addEventListener('scroll', closeMenu);
  };
})();
