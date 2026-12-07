/* Mới / Mở / Lưu file .ui và tự lưu vào trình duyệt. */
window.DN = window.DN || {};

(function () {
  var AUTOSAVE_KEY = 'designer-nhi-autosave';
  var canPick = typeof window.showOpenFilePicker === 'function' && typeof window.showSaveFilePicker === 'function';
  var PICK_TYPES = [{ description: 'Giao diện Qt (.ui)', accept: { 'application/xml': ['.ui'] } }];

  DN.file = { handle: null, name: null, savedSnap: null };

  DN.isDirty = function () {
    return JSON.stringify(DN.state.form) !== DN.file.savedSnap;
  };

  function markSaved() {
    DN.file.savedSnap = JSON.stringify(DN.state.form);
    DN.updateTitle();
  }

  DN.updateTitle = function () {
    var name = DN.file.name || 'Chưa đặt tên';
    var dirty = DN.isDirty();
    document.getElementById('fileName').textContent = name + (dirty ? ' *' : '');
    document.getElementById('fileName').title = dirty ? 'Có thay đổi chưa lưu' : 'Đã lưu';
    document.title = (dirty ? '* ' : '') + name + ' – Designer';
  };

  function loadForm(form, name, handle) {
    DN.state.form = form;
    DN.state.selection = [];
    DN.file.name = name || null;
    DN.file.handle = handle || null;
    DN.file.converted = false;
    DN.file.overwriteOk = false;
    DN.history.reset();
    markSaved();
    DN.renderAll();
    DN.autosave();
  }

  function confirmDiscard() {
    if (!DN.isDirty() || !DN.state.form.widgets.length) return true;
    return window.confirm('Bài hiện tại có thay đổi chưa lưu. Bỏ qua các thay đổi này?');
  }

  DN.newFile = function () {
    if (!confirmDiscard()) return;
    loadForm(DN.newForm(), null, null);
    DN.toast('Đã tạo cửa sổ mới', 'info');
  };

  function openText(text, name, handle) {
    try {
      var form = DN.fromUiXml(text);
      var info = DN.lastImport || { warnings: [], converted: false };
      // Giữ đúng tên file đã mở. File đã bị chuyển đổi (layout -> vị trí cố định) thì lần Lưu đầu hỏi lại.
      loadForm(form, name, handle);
      DN.file.converted = !!info.converted;
      if (info.warnings.length) {
        DN.toast('Đã mở ' + name + '. Lưu ý: ' + info.warnings.join(' '), 'warning', 12000);
      } else {
        DN.toast('Đã mở ' + name, 'success');
      }
    } catch (err) {
      DN.toast('Không mở được file: ' + err.message, 'danger', 8000);
    }
  }

  DN.openFile = async function () {
    if (!confirmDiscard()) return;
    if (canPick) {
      try {
        var hs = await window.showOpenFilePicker({ types: PICK_TYPES, multiple: false });
        var f = await hs[0].getFile();
        openText(await f.text(), f.name, hs[0]);
      } catch (err) {
        if (err.name !== 'AbortError') DN.toast('Không mở được file: ' + err.message, 'danger');
      }
    } else {
      var inp = document.getElementById('fileInput');
      inp.value = '';
      inp.click();
    }
  };

  function ensureExt(name) {
    name = (name || '').trim() || 'giao_dien';
    return /\.ui$/i.test(name) ? name : name + '.ui';
  }

  async function writeHandle(handle) {
    var wr = await handle.createWritable();
    await wr.write(DN.toUiXml());
    await wr.close();
  }

  function download(name) {
    var blob = new Blob([DN.toUiXml()], { type: 'application/xml' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function checkBeforeSave() {
    if (!DN.state.form.widgets.length) {
      DN.toast('Cửa sổ chưa có đối tượng nào. Hãy thêm đối tượng trước khi lưu.', 'warning');
      return false;
    }
    return true;
  }

  /* Hỏi trước khi ghi đè file đã mở. Trả về 'overwrite' | 'saveas' | 'cancel' */
  function askOverwrite() {
    var name = esc(DN.file.name);
    var h = '<p class="fs-6">Sắp <b>ghi đè</b> lên file <code class="fs-6">' + name + '</code>. ' +
      'Nội dung cũ trong file sẽ bị thay bằng giao diện đang làm và <b>không lấy lại được</b>.</p>';
    if (DN.file.converted) {
      h += '<div class="alert alert-warning small mb-2"><i class="bi bi-info-circle"></i> File này lúc mở có dùng ' +
        '<b>bố cục tự động (layout)</b> của Qt Designer, đã được đổi thành vị trí cố định, ' +
        'nên ghi đè thì layout gốc sẽ mất.</div>';
    }
    h += '<p class="small text-muted mb-0">Muốn giữ file cũ? Bấm <b>Lưu thành file khác</b>.</p>';
    document.getElementById('overwriteBody').innerHTML = h;
    var el = document.getElementById('overwriteModal');
    var modal = bootstrap.Modal.getOrCreateInstance(el);
    return new Promise(function (resolve) {
      var choice = 'cancel';
      function onClick(e) {
        var b = e.target.closest('[data-ow]');
        if (!b) return;
        choice = b.dataset.ow;
        modal.hide();
      }
      function onHidden() {
        el.removeEventListener('click', onClick);
        el.removeEventListener('hidden.bs.modal', onHidden);
        resolve(choice);
      }
      el.addEventListener('click', onClick);
      el.addEventListener('hidden.bs.modal', onHidden);
      modal.show();
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  DN.saveFile = async function () {
    if (!checkBeforeSave()) return;
    // Lần lưu đầu lên file đã mở: cảnh báo ghi đè (các lần sau không hỏi nữa)
    if (DN.file.handle && !DN.file.overwriteOk) {
      if (askOverwrite.busy) return;           // bảng cảnh báo đang mở (bấm Ctrl+S lần nữa)
      askOverwrite.busy = true;
      var choice = await askOverwrite();
      askOverwrite.busy = false;
      if (choice === 'cancel') return;
      if (choice === 'saveas') return DN.saveFileAs();
    }
    if (DN.file.handle) {
      try {
        await writeHandle(DN.file.handle);
        DN.file.overwriteOk = true;
        DN.file.converted = false;
        markSaved();
        DN.toast('Đã lưu ' + DN.file.name, 'success');
        return;
      } catch (err) {
        DN.toast('Không lưu đè được, hãy chọn nơi lưu: ' + err.message, 'warning');
      }
    }
    return DN.saveFileAs();
  };

  DN.saveFileAs = async function () {
    if (!checkBeforeSave()) return;
    var suggested = ensureExt(DN.file.name || 'giao_dien.ui');
    if (canPick) {
      try {
        var h = await window.showSaveFilePicker({ suggestedName: suggested, types: PICK_TYPES });
        await writeHandle(h);
        DN.file.handle = h;
        DN.file.name = h.name;
        DN.file.converted = false;
        DN.file.overwriteOk = true;   // hộp chọn file của máy đã tự hỏi ghi đè rồi
        markSaved();
        DN.toast('Đã lưu ' + h.name, 'success');
      } catch (err) {
        if (err.name !== 'AbortError') DN.toast('Không lưu được: ' + err.message, 'danger');
      }
    } else {
      var name = window.prompt('Đặt tên file (không dấu, không cách, ví dụ: bai1.ui):', suggested);
      if (name === null) return;
      // Giữ nguyên tên đã gõ (chỉ bỏ ký tự Windows không cho dùng trong tên file)
      name = ensureExt(name.replace(/[\\/:*?"<>|]/g, '').trim() || 'giao_dien');
      download(name);
      DN.file.name = name;
      markSaved();
      DN.toast('Đã tải về ' + name + ' (trong thư mục Tải xuống / Downloads)', 'success', 6000);
    }
  };

  /* ---- Tự lưu ---- */
  DN.autosave = function () {
    var data = { form: DN.state.form, name: DN.file.name, savedSnap: DN.file.savedSnap, time: Date.now() };
    // Chỉ giữ ảnh đang dùng
    var imgs = {};
    DN.state.form.widgets.forEach(function (w) { if (w.image && DN.images[w.image]) imgs[w.image] = DN.images[w.image]; });
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(Object.assign({ images: imgs }, data)));
    } catch (e) {
      // Ảnh quá lớn so với bộ nhớ trình duyệt: lưu bài không kèm ảnh
      try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(data)); } catch (e2) { /* bỏ qua */ }
    }
  };

  DN.checkRestore = function () {
    var raw;
    try { raw = localStorage.getItem(AUTOSAVE_KEY); } catch (e) { return; }
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    if (!data || !data.form || !data.form.widgets || !data.form.widgets.length) return;

    var t = new Date(data.time);
    document.getElementById('restoreInfo').textContent =
      (data.name || 'Bài chưa đặt tên') + ' – ' + data.form.widgets.length + ' đối tượng – lúc ' +
      t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ngày ' + t.toLocaleDateString('vi-VN');
    var modal = new bootstrap.Modal(document.getElementById('restoreModal'));
    document.getElementById('btnRestore').onclick = function () {
      // Đánh số id mới để không trùng
      var max = 0;
      data.form.widgets.forEach(function (w) { var n = parseInt(String(w.id).slice(1), 10); if (n > max) max = n; });
      DN._nextId = Math.max(DN._nextId, max + 1);
      if (data.images) Object.assign(DN.images, data.images);
      loadForm(data.form, data.name, null);
      DN.file.savedSnap = data.savedSnap || null;
      DN.updateTitle();
      modal.hide();
    };
    modal.show();
  };

  DN.initFileIO = function () {
    document.getElementById('fileInput').addEventListener('change', function (e) {
      var f = e.target.files[0];
      if (!f) return;
      f.text().then(function (t) { openText(t, f.name, null); });
    });
    // Kéo thả file .ui từ máy tính vào trang để mở
    document.addEventListener('dragover', function (e) {
      if (Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) e.preventDefault();
    });
    document.addEventListener('drop', function (e) {
      var f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      e.preventDefault();
      if (!/\.ui$/i.test(f.name)) { DN.toast('Chỉ mở được file .ui', 'warning'); return; }
      if (!confirmDiscard()) return;
      f.text().then(function (t) { openText(t, f.name, null); });
    });
    window.addEventListener('beforeunload', function (e) {
      if (DN.isDirty() && DN.state.form.widgets.length) { e.preventDefault(); e.returnValue = ''; }
    });
    markSaved();
  };
})();
