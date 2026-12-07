/* Bảng thuộc tính bên phải. */
window.DN = window.DN || {};

(function () {
  var panel;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* adv = true: chỉ hiện khi bật Nâng cao */
  function section(title, html, adv) {
    return '<div class="prop-section' + (adv ? ' adv-only' : '') + '"><div class="prop-title">' + title + '</div>' + html + '</div>';
  }

  function swatches(attr, current) {
    var h = '<div class="swatches">';
    h += '<button type="button" class="swatch swatch-none' + (!current ? ' active' : '') + '" data-' + attr + '="" title="Mặc định"></button>';
    DN.COLORS.forEach(function (c) {
      h += '<button type="button" class="swatch' + (current && current.toLowerCase() === c ? ' active' : '') +
        '" data-' + attr + '="' + c + '" style="background:' + c + '" title="' + c + '"></button>';
    });
    var custom = current && DN.COLORS.indexOf(current.toLowerCase()) < 0 && /^#[0-9a-f]{6}$/i.test(current);
    h += '<label class="swatch swatch-custom' + (custom ? ' active' : '') + '" title="Màu khác"' +
      (custom ? ' style="background:' + current + '"' : '') + '><i class="bi bi-palette"></i>' +
      '<input type="color" data-custom="' + attr + '" value="' + (custom ? current : '#336699') + '"></label>';
    return h + '</div>';
  }

  function alignButtons() {
    return '<div class="d-flex flex-wrap gap-1">' +
      btn('alignLeft', 'bi-align-start', 'Thẳng mép trái') +
      btn('alignRight', 'bi-align-end', 'Thẳng mép phải') +
      btn('alignTop', 'bi-align-top', 'Thẳng mép trên') +
      btn('alignBottom', 'bi-align-bottom', 'Thẳng mép dưới') +
      btn('sameWidth', 'bi-arrows', 'Cùng chiều rộng (theo đối tượng chọn đầu tiên)') +
      btn('sameHeight', 'bi-arrows-vertical', 'Cùng chiều cao (theo đối tượng chọn đầu tiên)') +
      '</div>';
    function btn(act, icon, tip) {
      return '<button type="button" class="btn btn-outline-secondary btn-sm" data-act="' + act + '" title="' + tip + '"><i class="bi ' + icon + '"></i></button>';
    }
  }

  function actionButtons() {
    return '<div class="d-flex gap-2 mt-3">' +
      '<button type="button" class="btn btn-outline-primary flex-fill adv-only" data-act="duplicate"><i class="bi bi-copy"></i> Nhân bản</button>' +
      '<button type="button" class="btn btn-outline-danger flex-fill" data-act="delete"><i class="bi bi-trash"></i> Xóa</button></div>';
  }

  /* Ô sửa Qt Style Sheet (cho người đã biết QSS, hoặc file mở từ Qt Designer) */
  function qssBox(attr, value, note) {
    return '<details class="prop-section qss-box adv-only"' + ((value || '').trim() ? ' open' : '') + '>' +
      '<summary class="prop-title">Style nâng cao (QSS)' + ((value || '').trim() ? ' <span class="badge text-bg-info">có style</span>' : '') + '</summary>' +
      '<textarea class="form-control font-monospace qss-input" rows="6" spellcheck="false" ' + attr +
      ' placeholder="Ví dụ:\nQPushButton {\n  border-radius: 8px;\n  background: #ffcc00;\n}">' + esc(value || '') + '</textarea>' +
      '<div class="form-text">Viết giống ô styleSheet của Qt Designer. ' + (note || '') + '</div></details>';
  }

  function renderForm() {
    var f = DN.state.form;
    var h = '<div class="props-head"><i class="bi bi-window"></i><div><b>Cửa sổ</b><div class="text-muted small">QWidget – tên: Form</div></div></div>';
    h += section('Tiêu đề cửa sổ', '<input class="form-control" data-form="title" value="' + esc(f.title) + '">');
    h += section('Kích thước',
      '<div class="row g-2"><div class="col"><label class="form-label small">Rộng</label><input type="number" min="120" class="form-control" data-form="w" value="' + f.w + '"></div>' +
      '<div class="col"><label class="form-label small">Cao</label><input type="number" min="80" class="form-control" data-form="h" value="' + f.h + '"></div></div>' +
      '<div class="form-text">Hoặc kéo góc dưới bên phải của cửa sổ.</div>', true);
    h += qssBox('data-form="styleSheet"', f.styleSheet, 'Style ở đây áp dụng cho cả cửa sổ.');
    h += '<div class="hint-box"><b><i class="bi bi-lightbulb"></i> Làm theo 3 bước:</b><ol class="steps">' +
      '<li><b>Bấm</b> một đối tượng bên trái để thêm vào cửa sổ.</li>' +
      '<li><b>Kéo</b> đối tượng đến chỗ cần đặt. Bấm vào để sửa chữ, đặt tên.</li>' +
      '<li>Bấm <b>Lưu</b> ở trên cùng.</li></ol>' +
      '<div class="small text-muted">Thao tác nhầm: bấm <b>Hoàn tác</b>. Kéo góc ◢ của cửa sổ để đổi cỡ.</div></div>';
    panel.innerHTML = h;
  }

  function renderMulti(ids) {
    var h = '<div class="props-head"><i class="bi bi-collection"></i><div><b>Đang chọn ' + ids.length + ' đối tượng</b>' +
      '<div class="text-muted small">' + ids.map(function (id) { return DN.find(id).name; }).join(', ') + '</div></div></div>';
    h += section('Căn thẳng hàng', alignButtons());
    h += section('Màu chữ (tất cả)', swatches('color', null));
    h += section('Màu nền (tất cả)', swatches('bg', null));
    h += actionButtons();
    panel.innerHTML = h;
  }

  function renderOne(w) {
    var s = DN.SPEC[w.type];
    var h = '<div class="props-head"><i class="bi ' + s.icon + '"></i><div><b>' + s.vi + '</b><div class="text-muted small">' + DN.runtimeClass(w) + '</div></div>' +
      '<button type="button" class="btn btn-sm btn-outline-primary ms-auto" id="pGuide" title="Hướng dẫn chi tiết cách dùng"><i class="bi bi-question-circle"></i> Hướng dẫn</button></div>';

    h += '<div class="prop-section name-section"><div class="prop-title">Tên đối tượng <span class="badge text-bg-warning">quan trọng</span></div>' +
      '<input id="pName" class="form-control form-control-lg name-input" spellcheck="false" autocomplete="off" value="' + esc(w.name) + '">' +
      '<div id="pNameMsg" class="name-msg"></div>' +
      '<div id="pNameFromText">' + nameChip(w) + '</div>' +
      '<div class="name-hint">Trong Python gọi là: <code id="pNameCode">win.' + esc(w.name) + '</code></div></div>';

    var p = s.props;
    var body = '';
    if (p.indexOf('text') >= 0)
      body += field(s.textLabel || 'Chữ', '<input class="form-control" data-f="text" value="' + esc(w.text) + '">');
    if (p.indexOf('textMulti') >= 0)
      body += field(s.textLabel || 'Chữ', '<textarea class="form-control" rows="3" data-f="text">' + esc(w.text) + '</textarea>');
    if (p.indexOf('placeholder') >= 0)
      body += field('Chữ gợi ý (hiện mờ khi ô trống)', '<input class="form-control" data-f="placeholder" value="' + esc(w.placeholder) + '">');
    if (p.indexOf('items') >= 0)
      body += field('Các mục (mỗi dòng 1 mục)', '<textarea class="form-control" rows="4" data-f="items">' + esc((w.items || []).join('\n')) + '</textarea>');
    if (p.indexOf('number') >= 0)
      body += '<div class="row g-2 mb-2">' +
        '<div class="col"><label class="form-label small">Nhỏ nhất</label><input type="number" class="form-control" data-f="min" value="' + w.min + '"></div>' +
        '<div class="col"><label class="form-label small">Lớn nhất</label><input type="number" class="form-control" data-f="max" value="' + w.max + '"></div>' +
        '<div class="col"><label class="form-label small">Giá trị</label><input type="number" class="form-control" data-f="value" value="' + w.value + '"></div></div>';
    if (p.indexOf('checked') >= 0)
      body += sw('checked', 'Được chọn sẵn', w.checked);
    if (p.indexOf('readOnly') >= 0)
      body += sw('readOnly', 'Chỉ đọc (không cho gõ)', w.readOnly);
    if (p.indexOf('align') >= 0) {
      body += field('Căn chữ', '<div class="btn-group w-100">' +
        ['left', 'center', 'right'].map(function (a) {
          var ic = { left: 'bi-text-left', center: 'bi-text-center', right: 'bi-text-right' }[a];
          var tx = { left: 'Trái', center: 'Giữa', right: 'Phải' }[a];
          return '<button type="button" class="btn btn-outline-secondary btn-sm' + (w.align === a ? ' active' : '') +
            '" data-align="' + a + '"><i class="bi ' + ic + '"></i> ' + tx + '</button>';
        }).join('') + '</div>');
    }
    if (p.indexOf('image') >= 0) {
      body += field('Ảnh', '<div class="d-flex gap-2 mb-1"><button type="button" class="btn btn-primary btn-sm" id="pPickImage"><i class="bi bi-folder2-open"></i> Chọn ảnh…</button>' +
        '<input class="form-control form-control-sm" data-f="image" placeholder="ten_anh.png" value="' + esc(w.image) + '"></div>' +
        '<div class="form-text mb-1"><i class="bi bi-info-circle"></i> Nhớ chép file ảnh vào <b>cùng thư mục</b> với file .ui</div>');
      body += sw('scaled', 'Co giãn ảnh cho vừa khung', w.scaled !== false);
    }
    if (p.indexOf('orient') >= 0) {
      body += field('Hướng', '<div class="btn-group w-100">' +
        [['h', 'bi-arrows', 'Ngang'], ['v', 'bi-arrows-vertical', 'Dọc']].map(function (o) {
          return '<button type="button" class="btn btn-outline-secondary btn-sm' + ((w.orient || 'h') === o[0] ? ' active' : '') +
            '" data-orient="' + o[0] + '"><i class="bi ' + o[1] + '"></i> ' + o[2] + '</button>';
        }).join('') + '</div>');
    }
    if (p.indexOf('double') >= 0) {
      var st = Math.pow(10, -(w.decimals != null ? w.decimals : 2));
      body += '<div class="row g-2 mb-2">' +
        '<div class="col"><label class="form-label small">Nhỏ nhất</label><input type="number" step="' + st + '" class="form-control" data-f="min" value="' + w.min + '"></div>' +
        '<div class="col"><label class="form-label small">Lớn nhất</label><input type="number" step="' + st + '" class="form-control" data-f="max" value="' + w.max + '"></div>' +
        '<div class="col"><label class="form-label small">Giá trị</label><input type="number" step="' + st + '" class="form-control" data-f="value" value="' + w.value + '"></div></div>' +
        field('Số chữ số sau dấu phẩy', '<input type="number" min="0" max="6" class="form-control" data-f="decimals" value="' + (w.decimals != null ? w.decimals : 2) + '">');
    }
    if (p.indexOf('lcd') >= 0) {
      body += '<div class="row g-2 mb-2">' +
        '<div class="col"><label class="form-label small">Số chữ số</label><input type="number" min="1" max="20" class="form-control" data-f="digits" value="' + (w.digits || 5) + '"></div>' +
        '<div class="col"><label class="form-label small">Số hiện sẵn</label><input type="number" class="form-control" data-f="value" value="' + (w.value || 0) + '"></div></div>';
    }
    if (p.indexOf('date') >= 0) {
      body += field('Ngày có sẵn', '<input type="date" class="form-control" data-f="date" value="' + esc(w.date) + '">');
      body += sw('calendar', 'Bấm vào thì hiện lịch để chọn', w.calendar !== false);
    }
    if (p.indexOf('table') >= 0) {
      body += field('Số hàng', '<input type="number" min="0" max="500" class="form-control" data-f="rows" value="' + (w.rows || 0) + '">');
      body += field('Tên các cột (mỗi dòng 1 cột)', '<textarea class="form-control" rows="4" data-f="columns">' + esc((w.columns || []).join('\n')) + '</textarea>');
    }
    if (p.indexOf('frame') >= 0) {
      body += field('Kiểu viền', '<select class="form-select" data-f="shape">' +
        [['NoFrame', 'Không viền'], ['StyledPanel', 'Viền mảnh'], ['Box', 'Viền hộp (đen)'], ['Panel', 'Viền chìm']].map(function (o) {
          return '<option value="' + o[0] + '"' + ((w.shape || 'StyledPanel') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select>');
    }
    if (p.indexOf('tabs') >= 0) {
      body += field('Tên các thẻ (mỗi dòng 1 thẻ)', '<textarea class="form-control" rows="3" data-f="tabsText">' +
        esc((w.tabs || []).map(function (t) { return t.title; }).join('\n')) + '</textarea>');
      body += field('Đang mở thẻ (để đặt đối tượng vào)', '<div class="btn-group flex-wrap">' + (w.tabs || []).map(function (t, i) {
        return '<button type="button" class="btn btn-outline-primary btn-sm' + ((w.currentTab || 0) === i ? ' active' : '') + '" data-curtab="' + i + '">' + esc(t.title) + '</button>';
      }).join('') + '</div>');
    }
    if (body) h += section('Nội dung', body);

    var sizes = '<div class="btn-group flex-wrap mb-2">' + DN.FONT_SIZES.map(function (fs) {
      return '<button type="button" class="btn btn-outline-secondary btn-sm' + ((w.fontSize || null) === fs.value ? ' active' : '') +
        '" data-size="' + (fs.value || '') + '">' + fs.label + '</button>';
    }).join('') + '</div>';
    h += section('Cỡ chữ', sizes +
      '<div class="d-flex gap-2 align-items-center">' +
      '<div class="input-group input-group-sm adv-only" style="width:110px"><input type="number" min="6" max="72" class="form-control" data-f="fontSize" value="' + (w.fontSize || '') + '" placeholder="' + DN.DEFAULT_PT + '"><span class="input-group-text">pt</span></div>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary' + (w.bold ? ' active' : '') + '" data-toggle-f="bold" title="Chữ đậm"><i class="bi bi-type-bold"></i></button>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary' + (w.italic ? ' active' : '') + '" data-toggle-f="italic" title="Chữ nghiêng"><i class="bi bi-type-italic"></i></button>' +
      '</div>');

    h += section('Màu chữ', swatches('color', w.color));
    h += section('Màu nền', swatches('bg', w.bg));
    h += '<details class="prop-section geo-box adv-only" id="pGeoBox"' + (geoOpen ? ' open' : '') + '>' +
      '<summary class="prop-title">Vị trí & kích thước <span class="text-muted fw-normal small">' + w.x + ', ' + w.y + ' · ' + w.w + '×' + w.h + '</span></summary>' +
      '<div class="row g-2">' + geo('x', 'X (ngang)', w.x) + geo('y', 'Y (dọc)', w.y) + '</div>' +
      '<div class="row g-2 mt-1">' + geo('w', 'Rộng', w.w) + geo('h', 'Cao', w.h) + '</div></details>';
    h += qssBox('data-f="styleSheet"', w.styleSheet, 'Màu chọn ở trên được ưu tiên hơn style này.');
    h += actionButtons();
    panel.innerHTML = h;

    function field(label, ctrl) { return '<label class="form-label small mb-1">' + label + '</label><div class="mb-2">' + ctrl + '</div>'; }
    function sw(f, label, on) {
      return '<div class="form-check form-switch mb-2"><input class="form-check-input" type="checkbox" role="switch" id="sw-' + f + '" data-f="' + f + '"' + (on ? ' checked' : '') +
        '><label class="form-check-label" for="sw-' + f + '">' + label + '</label></div>';
    }
    function geo(k, label, v) {
      return '<div class="col"><label class="form-label small mb-0">' + label + '</label><input type="number" class="form-control form-control-sm" data-g="' + k + '" value="' + v + '"></div>';
    }
  }

  /* Tên còn là tên tự đặt (btn1…) mà đã có chữ: gợi ý tên theo chữ, bấm 1 lần là đổi */
  function nameChip(w) {
    if (!DN.isAutoName(w)) return '';
    var n = DN.nameFromText(w);
    if (!n) return '';
    return '<div class="name-chip">Đặt tên theo chữ: <button type="button" class="btn btn-sm btn-success py-0" id="pNameFromTextBtn" data-name="' +
      esc(n) + '"><i class="bi bi-magic"></i> ' + esc(n) + '</button></div>';
  }
  function updateNameChip(w) {
    var box = document.getElementById('pNameFromText');
    if (box) box.innerHTML = nameChip(w);
  }

  /* Giữ trạng thái mở / đóng của mục "Vị trí & kích thước" giữa các lần vẽ lại */
  var geoOpen = false;

  var lastSelKey = null;
  DN.renderProps = function () {
    var sel = DN.state.selection;
    var key = sel.join(',');
    if (key !== lastSelKey) { document.getElementById('propsPanel').scrollTop = 0; lastSelKey = key; }
    if (sel.length === 0) renderForm();
    else if (sel.length === 1) renderOne(DN.find(sel[0]));
    else renderMulti(sel);
  };

  function current() {
    return DN.state.selection.length === 1 ? DN.find(DN.state.selection[0]) : null;
  }
  function selected() { return DN.state.selection.map(DN.find).filter(Boolean); }

  function showNameMsg(res, reverted) {
    var box = document.getElementById('pNameMsg');
    var inp = document.getElementById('pName');
    if (!box) return;
    if (res.ok) {
      box.innerHTML = '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tên hợp lệ</span>';
      inp.classList.remove('is-invalid'); inp.classList.add('is-valid');
      return;
    }
    inp.classList.toggle('is-invalid', !reverted);
    inp.classList.remove('is-valid');
    var h = '<span class="text-danger"><i class="bi bi-exclamation-triangle-fill"></i> ' + esc(res.msg) + '</span>';
    if (reverted) h = '<span class="text-danger"><i class="bi bi-exclamation-triangle-fill"></i> ' + esc(res.msg) + ' Đã giữ lại tên cũ.</span>';
    else if (res.suggestion && DN.validateName(res.suggestion, current().id).ok)
      h += '<div class="mt-1">Gợi ý: <button type="button" class="btn btn-sm btn-success py-0" id="pNameSuggest" data-name="' + esc(res.suggestion) + '">' + esc(res.suggestion) + '</button></div>';
    box.innerHTML = h;
  }

  function applyName(name) {
    var w = current();
    var res = DN.validateName(name, w.id);
    if (res.ok) {
      DN.renameInSheets(w.name, name);
      w.name = name;
      var code = document.getElementById('pNameCode');
      if (code) code.textContent = 'win.' + name;
      DN.renderCanvas();
    }
    showNameMsg(res);
    return res;
  }

  function setField(w, f, el) {
    var v = el.type === 'checkbox' ? el.checked : el.value;
    switch (f) {
      case 'items': w.items = v.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); break;
      case 'min': case 'max': case 'value':
        w[f] = w.type === 'QDoubleSpinBox' ? (parseFloat(v) || 0) : (parseInt(v, 10) || 0); break;
      case 'rows': case 'digits': case 'decimals':
        var iv = parseInt(v, 10);
        w[f] = isNaN(iv) ? w[f] : Math.max(f === 'digits' ? 1 : 0, iv); break;
      case 'columns': w.columns = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); break;
      case 'tabsText': break;      // xử lý khi rời ô (onChange)
      case 'fontSize':
        var n = parseInt(v, 10);
        w.fontSize = n >= 6 && n <= 72 ? n : null; break;
      case 'checked':
        w.checked = v;
        // Nút chọn một: chỉ một nút trong cùng khung được chọn
        if (v && w.type === 'QRadioButton') {
          DN.state.form.widgets.forEach(function (o) {
            if (o !== w && o.type === 'QRadioButton' && (o.parent || null) === (w.parent || null)) o.checked = false;
          });
        }
        break;
      default: w[f] = v;
    }
  }

  function onInput(e) {
    var el = e.target;
    if (el.id === 'pName') { applyName(el.value.trim()); return; }
    if (el.dataset.custom) {
      var attr = el.dataset.custom;
      selected().forEach(function (w) { w[attr] = el.value; });
      DN.renderCanvas();
      return;
    }
    var w = current();
    if (el.dataset.form) {
      var f = DN.state.form, k = el.dataset.form;
      if (k === 'title' || k === 'styleSheet') f[k] = el.value;
      else { var n = parseInt(el.value, 10); if (n >= (k === 'w' ? 120 : 80) && n <= 3000) f[k] = n; }
      DN.renderCanvas();
      return;
    }
    if (!w) return;
    if (el.dataset.f) {
      setField(w, el.dataset.f, el);
      if (el.dataset.f === 'text') { DN.fitText(w); updateNameChip(w); }
      if (el.dataset.f === 'fontSize') DN.fitText(w);
      DN.renderCanvas();
    }
    else if (el.dataset.g) {
      var g = parseInt(el.value, 10);
      if (!isNaN(g)) {
        if ((el.dataset.g === 'w' || el.dataset.g === 'h') && g < 1) g = 1;
        w[el.dataset.g] = g;
        DN.renderCanvas();
      }
    }
  }

  function onChange(e) {
    var el = e.target;
    if (el.id === 'pName') {
      var w = current();
      var res = DN.validateName(el.value.trim(), w.id);
      if (!res.ok && el.value.trim() !== w.name) {
        el.value = w.name;
        showNameMsg(res, true);
        document.getElementById('pNameCode').textContent = 'win.' + w.name;
      } else if (res.ok) {
        el.value = w.name;
      }
      DN.history.commit();
      return;
    }
    if (el.dataset.custom) { DN.history.commit(); DN.renderProps(); return; }
    if (el.dataset.f === 'tabsText') { applyTabs(current(), el.value); return; }
    var cw = current();
    if (cw && cw.type === 'QSpinBox' && /^(min|max|value)$/.test(el.dataset.f || '')) {
      if (cw.max < cw.min) cw.max = cw.min;
      cw.value = Math.min(cw.max, Math.max(cw.min, cw.value));
      DN.renderAll();
    }
    if (el.dataset.f === 'checked') DN.renderCanvas();
    if (el.dataset.form || el.dataset.f === 'fontSize') DN.renderAll();
    DN.history.commit();
  }

  function onClick(e) {
    var b = e.target.closest('button');
    if (!b) return;
    var w = current();
    if (b.id === 'pNameSuggest') {
      var inp = document.getElementById('pName');
      inp.value = b.dataset.name;
      applyName(b.dataset.name);
      DN.history.commit();
      return;
    }
    if (b.id === 'pNameFromTextBtn') {
      document.getElementById('pName').value = b.dataset.name;
      applyName(b.dataset.name);
      DN.history.commit();
      updateNameChip(w);
      DN.toast('Đã đặt tên ' + b.dataset.name + ' – trong Python gọi là win.' + b.dataset.name, 'success', 3000);
      return;
    }
    if (b.id === 'pPickImage') { pickImage(w); return; }
    if (b.id === 'pGuide' && w) { DN.showGuide(w.type, w.name); return; }
    if (b.dataset.act) { DN.doAction(b.dataset.act); return; }
    if (w && b.dataset.orient) {
      if ((w.orient || 'h') !== b.dataset.orient) {
        w.orient = b.dataset.orient;
        // Đổi hướng: đổi chỗ rộng / cao
        var tmp = w.w; w.w = w.h; w.h = tmp;
      }
      DN.history.commit(); DN.renderAll(); return;
    }
    if (w && b.dataset.curtab != null) {
      w.currentTab = parseInt(b.dataset.curtab, 10);
      DN.history.commit(); DN.renderAll(); return;
    }
    if (b.hasAttribute('data-color') || b.hasAttribute('data-bg')) {
      var attr = b.hasAttribute('data-color') ? 'color' : 'bg';
      var val = b.getAttribute('data-' + attr) || null;
      selected().forEach(function (o) { o[attr] = val; });
    } else if (!w) {
      return;
    } else if (b.hasAttribute('data-size')) {
      w.fontSize = parseInt(b.dataset.size, 10) || null;
    } else if (b.dataset.toggleF) {
      w[b.dataset.toggleF] = !w[b.dataset.toggleF];
    } else if (b.dataset.align) {
      w.align = b.dataset.align;
    } else return;
    if (w) DN.fitText(w);
    DN.history.commit();
    DN.renderAll();
  }

  /* Sửa danh sách thẻ: thêm / đổi tên / bớt (bớt thẻ có đối tượng thì hỏi trước) */
  function applyTabs(w, text) {
    var titles = text.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!titles.length) titles = ['Thẻ 1'];
    var tabs = w.tabs || [];
    if (titles.length < tabs.length) {
      var lost = DN.state.form.widgets.filter(function (c) { return c.parent === w.id && (c.tab || 0) >= titles.length; });
      if (lost.length && !window.confirm('Bớt thẻ sẽ xóa ' + lost.length + ' đối tượng nằm trong các thẻ đó. Tiếp tục?')) {
        DN.renderProps();
        return;
      }
      DN.removeWidgets(lost.map(function (c) { return c.id; }));
    }
    var used = DN.usedNames();
    w.tabs = titles.map(function (t, i) {
      if (tabs[i]) return { name: tabs[i].name, title: t };
      var n = DN.uniqueName('tab', used); used.add(n);
      return { name: n, title: t };
    });
    w.currentTab = Math.min(w.currentTab || 0, w.tabs.length - 1);
    DN.history.commit();
    DN.renderAll();
  }

  /* Chọn ảnh từ máy: chỉ để hiện trên bàn vẽ; file .ui ghi tên file */
  function pickImage(w) {
    var inp = document.getElementById('imageInput');
    inp.value = '';
    inp.onchange = function () {
      var f = inp.files[0];
      if (!f) return;
      if (f.size > 3 * 1024 * 1024) DN.toast('Ảnh khá lớn (' + Math.round(f.size / 1024 / 1024) + ' MB) – nên dùng ảnh nhỏ hơn cho nhẹ.', 'warning', 5000);
      var rd = new FileReader();
      rd.onload = function () {
        DN.images[f.name] = rd.result;
        w.image = f.name;
        DN.history.commit();
        DN.renderAll();
        DN.toast('Đã chọn ảnh ' + f.name + '. Cần chép ảnh này vào cùng thư mục với file .ui.', 'info', 6000);
      };
      rd.readAsDataURL(f);
    };
    inp.click();
  }

  DN.initProps = function () {
    panel = document.getElementById('propsBody');
    panel.addEventListener('input', onInput);
    panel.addEventListener('change', onChange);
    panel.addEventListener('click', onClick);
    // Giữ ô tên không bị mất focus khi bấm nút gợi ý (nếu không, tên sẽ bị trả về tên cũ trước)
    panel.addEventListener('mousedown', function (e) {
      if (e.target.closest('#pNameSuggest')) e.preventDefault();
    });
    panel.addEventListener('toggle', function (e) {
      if (e.target.id === 'pGeoBox') geoOpen = e.target.open;
    }, true);
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur();
    });
  };
})();
