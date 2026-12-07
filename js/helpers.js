/* Xem trước, Danh sách tên, Mã mẫu PyQt6, thông báo nhỏ. */
window.DN = window.DN || {};

(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---- Thông báo nhỏ góc màn hình ---- */
  DN.toast = function (msg, type, delay) {
    var box = document.getElementById('toastBox');
    var el = document.createElement('div');
    el.className = 'toast align-items-center border-0 text-bg-' + (type || 'secondary');
    el.setAttribute('role', 'status');
    el.innerHTML = '<div class="d-flex"><div class="toast-body">' + esc(msg) + '</div>' +
      '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>';
    box.appendChild(el);
    var t = new bootstrap.Toast(el, { delay: delay || 3000 });
    el.addEventListener('hidden.bs.toast', function () { el.remove(); });
    t.show();
  };

  var statusTimer = null;
  DN.showStatus = function (msg, ms) {
    var el = document.getElementById('statusText');
    el.textContent = msg || '';
    clearTimeout(statusTimer);
    if (ms) statusTimer = setTimeout(function () { el.textContent = ''; }, ms);
  };

  /* ---- Xem trước ---- */
  DN.setPreview = function (on) {
    DN.state.preview = on;
    if (on) DN.state.selection = [];
    document.body.classList.toggle('is-preview', on);
    var b = document.getElementById('btnPreview');
    b.classList.toggle('active', on);
    b.querySelector('span').textContent = on ? 'Thôi xem' : 'Xem trước';
    DN.renderAll();
    if (on) DN.toast('Đang xem trước: thử gõ chữ, bấm nút… Bấm "Thôi xem" để sửa tiếp.', 'info', 4000);
  };

  /* ---- Danh sách tên ---- */
  function allSorted() {
    var out = [];
    (function walk(pid, depth) {
      DN.childrenOf(pid).forEach(function (w) { out.push({ w: w, depth: depth }); if (DN.SPEC[w.type].container) walk(w.id, depth + 1); });
    })(null, 0);
    return out;
  }

  DN.showNames = function () {
    var rows = allSorted();
    var tb = document.getElementById('namesTable');
    if (!rows.length) {
      tb.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">Cửa sổ chưa có đối tượng nào.</td></tr>';
    } else {
      tb.innerHTML = rows.map(function (r) {
        var w = r.w, s = DN.SPEC[w.type];
        return '<tr><td style="padding-left:' + (0.5 + r.depth * 1.2) + 'rem"><i class="bi ' + s.icon + ' text-primary"></i> ' + s.vi +
          '<div class="small text-muted">' + DN.runtimeClass(w) + '</div></td>' +
          '<td><code class="fs-6">win.' + esc(w.name) + '</code></td>' +
          '<td class="small">' + s.usage.map(function (u) { u = u.charAt(0) === '.' ? 'win.' + w.name + u : u.replace('{n}', w.name); return '<code>' + esc(u) + '</code>'; }).join('<br>') + '</td>' +
          '<td><button class="btn btn-sm btn-outline-primary" data-copy="win.' + esc(w.name) + '" title="Sao chép"><i class="bi bi-clipboard"></i></button></td></tr>';
      }).join('');
    }
    bootstrap.Modal.getOrCreateInstance(document.getElementById('namesModal')).show();
  };

  /* ---- Mã mẫu PyQt6 ---- */
  DN.sampleCode = function () {
    var file = DN.file.name || 'giao_dien.ui';
    var rows = allSorted();
    var L = [];
    L.push('# Đặt file này cùng thư mục với "' + file + '"');
    L.push('# Cài thư viện (chỉ 1 lần): pip install PyQt6');
    L.push('from PyQt6 import uic');
    L.push('from PyQt6.QtWidgets import QApplication');
    L.push('');
    L.push('app = QApplication([])');
    L.push('win = uic.loadUi("' + file + '")');
    L.push('');
    if (rows.length) {
      L.push('# Các đối tượng trong giao diện:');
      rows.forEach(function (r) { L.push('#   win.' + r.w.name + '  -> ' + DN.SPEC[r.w.type].vi); });
      L.push('');
    }
    var buttons = rows.filter(function (r) { return r.w.type === 'QPushButton'; }).map(function (r) { return r.w; });
    var label = rows.filter(function (r) { return r.w.type === 'QLabel'; }).map(function (r) { return r.w; })[0];
    var line = rows.filter(function (r) { return r.w.type === 'QLineEdit'; }).map(function (r) { return r.w; })[0];

    buttons.forEach(function (b, i) {
      L.push('');
      L.push('def khi_bam_' + b.name + '():');
      L.push('    # Viết lệnh chạy khi bấm nút "' + (b.text || b.name) + '" ở đây');
      if (i === 0 && label && line) {
        L.push('    chu = win.' + line.name + '.text()');
        L.push('    win.' + label.name + '.setText("Vừa nhập: " + chu)');
      } else if (i === 0 && label) {
        L.push('    win.' + label.name + '.setText("Đã bấm nút!")');
      } else {
        L.push('    print("Đã bấm nút ' + b.name + '")');
      }
      L.push('');
    });
    buttons.forEach(function (b) {
      L.push('win.' + b.name + '.clicked.connect(khi_bam_' + b.name + ')');
    });
    if (buttons.length) L.push('');
    L.push('win.show()');
    L.push('app.exec()');
    return L.join('\n');
  };

  DN.showCode = function () {
    var code = DN.sampleCode();
    document.getElementById('codeBox').textContent = code;
    document.getElementById('btnCopyCode').dataset.copy = code;
    var py = (DN.file.name || 'giao_dien.ui').replace(/\.ui$/i, '') + '.py';
    document.getElementById('codeFileHint').textContent = py;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('codeModal')).show();
  };

  DN.copyText = function (text) {
    function ok() { DN.toast('Đã sao chép: ' + (text.length > 40 ? text.slice(0, 40) + '…' : text), 'success', 2000); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { DN.toast('Không sao chép được', 'danger'); }
      ta.remove();
    }
  };

  DN.initHelpers = function () {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-copy]');
      if (b) DN.copyText(b.dataset.copy);
    });
  };
})();
