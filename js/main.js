/* Khởi động ứng dụng, thanh công cụ, phím tắt. */
window.DN = window.DN || {};

(function () {
  DN.renderAll = function () {
    DN.renderCanvas();
    DN.renderProps();
    DN.updateToolbar();
  };

  DN.onHistoryChange = function () {
    DN.updateToolbar();
    DN.updateTitle && DN.updateTitle();
  };

  DN.updateToolbar = function () {
    var n = DN.state.selection.length;
    var pv = DN.state.preview;
    document.getElementById('btnUndo').disabled = !DN.history.canUndo() || pv;
    document.getElementById('btnRedo').disabled = !DN.history.canRedo() || pv;
    document.getElementById('btnDelete').disabled = n === 0;
    document.getElementById('btnDuplicate').disabled = n === 0;
    document.getElementById('alignGroup').classList.toggle('d-none', n < 2);
    var g = document.getElementById('btnGrid');
    g.classList.toggle('active', DN.state.grid);
    document.getElementById('countText').textContent = DN.state.form.widgets.length + ' đối tượng';
  };

  /* ---- Sao chép / Dán / Nhân bản ---- */
  function topSelected() {
    var set = new Set(DN.state.selection);
    return DN.state.selection.map(DN.find).filter(function (w) {
      var p = w;
      while (p && p.parent) { if (set.has(p.parent)) return false; p = DN.find(p.parent); }
      return !!w;
    });
  }

  function copyData() {
    var tops = topSelected();
    var ids = new Set();
    tops.forEach(function (w) { ids.add(w.id); DN.descendantIds(w.id).forEach(function (d) { ids.add(d); }); });
    // Giữ thứ tự: cha trước con
    return DN.state.form.widgets.filter(function (w) { return ids.has(w.id); })
      .sort(function (a, b) { return depthOf(a) - depthOf(b); })
      .map(function (w) { return JSON.parse(JSON.stringify(w)); });
  }
  function depthOf(w) { var d = 0; while (w.parent) { d++; w = DN.find(w.parent); } return d; }

  function pasteData(list, offset) {
    if (!list || !list.length) return;
    var map = {};
    var used = DN.usedNames();
    var newSel = [];
    list.forEach(function (src) {
      var w = JSON.parse(JSON.stringify(src));
      var oldId = w.id;
      w.id = DN.newId();
      map[oldId] = w.id;
      var base = w.name.replace(/\d+$/, '') || DN.SPEC[w.type].prefix;
      var oldName = w.name;
      w.name = used.has(w.name) ? DN.uniqueName(base, used) : w.name;
      if (w.styleSheet && oldName !== w.name) {
        w.styleSheet = w.styleSheet.replace(new RegExp('#' + oldName + '(?![\\w-])', 'g'), '#' + w.name);
      }
      used.add(w.name);
      // Ô thẻ: mỗi trang cũng có tên riêng, không được trùng
      (w.tabs || []).forEach(function (t) {
        if (used.has(t.name)) t.name = DN.uniqueName('tab', used);
        used.add(t.name);
      });
      if (w.parent && map[w.parent]) {
        w.parent = map[w.parent];
      } else {
        if (w.parent && !DN.find(w.parent)) {
          // Khung cũ đã bị xóa: đặt ra cửa sổ
          w.parent = null;
          delete w.tab;
        }
        w.x += offset; w.y += offset;
        newSel.push(w.id);
      }
      DN.state.form.widgets.push(w);
    });
    DN.state.selection = newSel;
    DN.history.commit();
    DN.renderAll();
  }

  /* ---- Căn hàng (theo toạ độ tuyệt đối) ---- */
  function align(kind) {
    var ws = topSelected();
    if (ws.length < 2) return;
    var first = ws[0];
    var abs = ws.map(function (w) { return DN.absPos(w); });
    var minX = Math.min.apply(null, abs.map(function (a) { return a.x; }));
    var minY = Math.min.apply(null, abs.map(function (a) { return a.y; }));
    var maxR = Math.max.apply(null, ws.map(function (w, i) { return abs[i].x + w.w; }));
    var maxB = Math.max.apply(null, ws.map(function (w, i) { return abs[i].y + w.h; }));
    ws.forEach(function (w, i) {
      var a = abs[i];
      switch (kind) {
        case 'alignLeft': w.x += minX - a.x; break;
        case 'alignTop': w.y += minY - a.y; break;
        case 'alignRight': w.x += maxR - (a.x + w.w); break;
        case 'alignBottom': w.y += maxB - (a.y + w.h); break;
        case 'sameWidth': w.w = first.w; break;
        case 'sameHeight': w.h = first.h; break;
      }
    });
    DN.history.commit();
    DN.renderAll();
  }

  var pasteCount = 0;

  DN.doAction = function (act) {
    if (DN.state.preview && ['new', 'open', 'save', 'saveAs', 'preview', 'names', 'code', 'help'].indexOf(act) < 0) return;
    switch (act) {
      case 'new': DN.newFile(); break;
      case 'open': DN.openFile(); break;
      case 'save': DN.saveFile(); break;
      case 'saveAs': DN.saveFileAs(); break;
      case 'undo': DN.history.undo(); break;
      case 'redo': DN.history.redo(); break;
      case 'delete':
        if (!DN.state.selection.length) return;
        DN.removeWidgets(DN.state.selection.slice());
        DN.history.commit(); DN.renderAll(); break;
      case 'duplicate': pasteData(copyData(), 10); break;
      case 'copy':
        if (!DN.state.selection.length) return;
        DN.state.clipboard = copyData(); pasteCount = 0;
        DN.showStatus('Đã sao chép ' + DN.state.clipboard.length + ' đối tượng', 2000); break;
      case 'paste':
        pasteCount++;
        pasteData(DN.state.clipboard, 10 * pasteCount); break;
      case 'selectAll':
        DN.state.selection = DN.childrenOf(null).map(function (w) { return w.id; });
        DN.renderAll(); break;
      case 'grid': DN.state.grid = !DN.state.grid; DN.renderAll(); break;
      case 'preview': DN.setPreview(!DN.state.preview); break;
      case 'names': DN.showNames(); break;
      case 'code': DN.showCode(); break;
      case 'mode': DN.setMode(!DN.state.advanced); break;
      case 'help': bootstrap.Modal.getOrCreateInstance(document.getElementById('helpModal')).show(); break;
      case 'alignLeft': case 'alignRight': case 'alignTop': case 'alignBottom':
      case 'sameWidth': case 'sameHeight': align(act); break;
    }
  };

  /* ---- Cơ bản / Nâng cao ---- */
  DN.setMode = function (adv, silent) {
    DN.state.advanced = !!adv;
    document.body.classList.toggle('simple', !adv);
    try { localStorage.setItem('designer-nhi-mode', adv ? 'adv' : 'simple'); } catch (e) { /* bỏ qua */ }
    var b = document.getElementById('btnMode');
    b.classList.toggle('active', !!adv);
    b.querySelector('i').className = 'bi ' + (adv ? 'bi-toggle-on' : 'bi-toggle-off');
    if (!silent) {
      DN.renderAll();
      DN.toast(adv ? 'Đã bật Nâng cao: hiện đầy đủ đối tượng và tuỳ chọn.' : 'Đã về chế độ Cơ bản.', 'info', 2500);
    }
  };

  /* ---- Phím tắt ---- */
  function onKey(e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    var ctrl = e.ctrlKey || e.metaKey;
    var k = e.key.toLowerCase();

    if (ctrl && k === 's') { e.preventDefault(); DN.doAction(e.shiftKey ? 'saveAs' : 'save'); return; }
    if (ctrl && k === 'o') { e.preventDefault(); DN.doAction('open'); return; }
    if (ctrl && k === 'r') { e.preventDefault(); DN.doAction('preview'); return; }
    if (document.querySelector('.modal.show')) return;
    if (typing) return;
    if (e.key === 'Escape' && DN.state.preview) { DN.setPreview(false); return; }

    if (ctrl && k === 'z' && !e.shiftKey) { e.preventDefault(); DN.doAction('undo'); return; }
    if (ctrl && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); DN.doAction('redo'); return; }
    if (ctrl && k === 'd') { e.preventDefault(); DN.doAction('duplicate'); return; }
    if (ctrl && k === 'c') { DN.doAction('copy'); return; }
    if (ctrl && k === 'v') { DN.doAction('paste'); return; }
    if (ctrl && k === 'a') { e.preventDefault(); DN.doAction('selectAll'); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); DN.doAction('delete'); return; }
    if (e.key === 'Escape') { DN.state.selection = []; DN.renderAll(); return; }

    var arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[e.key] && DN.state.selection.length && !DN.state.preview) {
      e.preventDefault();
      var step = e.shiftKey ? DN.GRID : 1;
      var d = arrows[e.key];
      topSelected().forEach(function (w) { w.x += d[0] * step; w.y += d[1] * step; });
      DN.renderAll();
      clearTimeout(onKey.t);
      onKey.t = setTimeout(function () { DN.history.commit(); }, 400);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    DN.setMode(true, true);   // luôn mở ở chế độ Nâng cao
    DN.initPalette();
    DN.initCanvas();
    DN.initProps();
    DN.initHelpers();
    DN.initGuide();
    DN.initSmart();
    DN.initFileIO();
    DN.history.reset();

    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
      new bootstrap.Tooltip(el, { trigger: 'hover', placement: 'bottom', delay: { show: 400, hide: 0 } });
    });
    document.querySelectorAll('[data-action]').forEach(function (b) {
      b.addEventListener('click', function () {
        var tip = bootstrap.Tooltip.getInstance(b);
        if (tip) tip.hide();
        DN.doAction(b.dataset.action);
      });
    });
    document.addEventListener('keydown', onKey);

    DN.renderAll();
    DN.updateTitle();
    DN.checkRestore();
  });
})();
