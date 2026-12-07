/* Khung Đối tượng: các đối tượng chia theo nhóm, kéo vào cửa sổ (hoặc bấm để thêm). */
window.DN = window.DN || {};

(function () {
  var CLOSED_KEY = 'designer-nhi-palette-closed';

  function closedSet() {
    try { return new Set(JSON.parse(localStorage.getItem(CLOSED_KEY) || '[]')); } catch (e) { return new Set(); }
  }
  function saveClosed(set) {
    try { localStorage.setItem(CLOSED_KEY, JSON.stringify(Array.from(set))); } catch (e) { /* bỏ qua */ }
  }

  function makeItem(type) {
    var s = DN.SPEC[type];
    var it = document.createElement('div');
    it.className = 'palette-item';
    it.draggable = true;
    it.dataset.type = type;
    it.dataset.search = (s.vi + ' ' + (s.cls || type)).toLowerCase();
    it.title = s.vi + ' (' + (s.cls || type) + ')\n' + s.tip + '\n(Kéo vào cửa sổ, hoặc bấm để thêm)';
    it.innerHTML = '<i class="bi ' + s.icon + '"></i><div class="pi-text"><div class="pi-name">' + s.vi + '</div></div>' +
      '<button type="button" class="pi-help" draggable="false" title="Hướng dẫn chi tiết"><i class="bi bi-question-lg"></i></button>';
    it.querySelector('.pi-help').addEventListener('click', function (e) {
      e.stopPropagation();
      DN.showGuide(type);
    });

    it.addEventListener('dragstart', function (e) {
      e.dataTransfer.setData('text/x-dn-widget', type);
      e.dataTransfer.effectAllowed = 'copy';
    });

    // Bấm để thêm: vào khung đang chọn, hoặc góc trên cửa sổ
    it.addEventListener('click', function () { DN.paletteAdd(type); });
    return it;
  }

  /* Thêm một đối tượng: vào khung đang chọn, hoặc góc trên cửa sổ */
  DN.paletteAdd = function (type) {
    if (DN.state.preview) DN.setPreview(false);
    var sel = DN.state.selection.length === 1 ? DN.find(DN.state.selection[0]) : null;
    var parentId = sel && DN.SPEC[sel.type].container ? sel.id : null;
    var top = parentId && sel.type === 'QGroupBox' ? 30 : (parentId ? 10 : 20);
    var left = parentId ? 10 : 20;
    var spot = freeSpot(type, parentId, sel, left, top);
    if (!spot) {   // hết chỗ trống: xếp chéo như cũ
      var n = DN.childrenOf(parentId).length;
      spot = { x: left + (n % 8) * 20, y: top + (n % 8) * 20 };
    }
    DN.addWidget(type, spot.x, spot.y, parentId);
  };

  /* Tìm chỗ trống đầu tiên (từ trên xuống, trái sang phải) để đối tượng mới không đè lên đối tượng cũ */
  function freeSpot(type, parentId, parent, left, top) {
    var s = DN.SPEC[type], g = DN.GRID, gap = 10;
    var areaW, areaH;
    if (parent && parentId) {
      var off = parent.type === 'QTabWidget' ? DN.TAB_PAGE : { l: 0, t: 0, r: 0, b: 0 };
      areaW = parent.w - off.l - off.r; areaH = parent.h - off.t - off.b;
    } else { areaW = DN.state.form.w; areaH = DN.state.form.h; }
    var others = DN.childrenOf(parentId).filter(function (o) {
      return !(parent && parent.type === 'QTabWidget') || (o.tab || 0) === (parent.currentTab || 0);
    });
    function hit(x, y) {
      return others.some(function (o) {
        return x < o.x + o.w + gap && x + s.w + gap > o.x && y < o.y + o.h + gap && y + s.h + gap > o.y;
      });
    }
    // Ưu tiên: xếp thành cột – ngay dưới đối tượng thấp nhất, thẳng mép trái với nó
    if (!others.length) return { x: left, y: top };
    var low = others.reduce(function (a, o) { return o.y + o.h > a.y + a.h ? o : a; });
    var cx = low.x, cy = Math.ceil((low.y + low.h + gap) / g) * g;
    if (cx + s.w <= areaW - 10 && cy + s.h <= areaH - 10 && !hit(cx, cy)) return { x: cx, y: cy };
    // Hết chỗ phía dưới: tìm chỗ trống đầu tiên (trên xuống, trái sang phải)
    for (var y = top; y + s.h <= areaH - 10; y += g) {
      for (var x = left; x + s.w <= areaW - 10; x += g) {
        if (!hit(x, y)) return { x: x, y: y };
      }
    }
    return null;
  }

  DN.initPalette = function () {
    var box = document.getElementById('paletteList');
    var closed = closedSet();

    DN.GROUPS.forEach(function (g) {
      var sec = document.createElement('div');
      sec.className = 'palette-group' + (closed.has(g.name) ? ' closed' : '');
      var head = document.createElement('button');
      head.type = 'button';
      head.className = 'palette-head';
      head.innerHTML = '<i class="bi bi-chevron-down chev"></i><span>' + g.name + '</span><span class="cnt">' + g.items.length + '</span>';
      head.addEventListener('click', function () {
        sec.classList.toggle('closed');
        var set = closedSet();
        if (sec.classList.contains('closed')) set.add(g.name); else set.delete(g.name);
        saveClosed(set);
      });
      var list = document.createElement('div');
      list.className = 'palette-items';
      g.items.forEach(function (type) { list.appendChild(makeItem(type)); });
      sec.appendChild(head);
      sec.appendChild(list);
      box.appendChild(sec);
    });

    // Chế độ Cơ bản: chỉ các đối tượng hay dùng, không chia nhóm
    var basic = document.getElementById('paletteBasic');
    DN.BASIC.forEach(function (type) { basic.appendChild(makeItem(type)); });
    var moreBtn = document.getElementById('paletteMoreBtn');
    var more = document.getElementById('paletteMore');
    DN.BASIC_MORE.forEach(function (type) { more.appendChild(makeItem(type)); });
    function setMore(open) {
      more.classList.toggle('d-none', !open);
      moreBtn.innerHTML = open
        ? '<i class="bi bi-dash-lg"></i> Ẩn bớt'
        : '<i class="bi bi-plus-lg"></i> Thêm đối tượng khác (' + DN.BASIC_MORE.length + ')';
      try { localStorage.setItem('designer-nhi-palette-more', open ? '1' : ''); } catch (e) { /* bỏ qua */ }
    }
    setMore(localStorage.getItem('designer-nhi-palette-more') === '1');
    moreBtn.addEventListener('click', function () { setMore(more.classList.contains('d-none')); });

    // Tìm nhanh
    var search = document.getElementById('paletteSearch');
    search.addEventListener('input', function () {
      var q = DN.removeAccents(search.value.trim().toLowerCase());
      box.classList.toggle('searching', !!q);
      box.querySelectorAll('.palette-item').forEach(function (it) {
        var hit = !q || DN.removeAccents(it.dataset.search).indexOf(q) >= 0;
        it.classList.toggle('d-none', !hit);
      });
      box.querySelectorAll('.palette-group').forEach(function (sec) {
        sec.classList.toggle('d-none', !!q && !sec.querySelector('.palette-item:not(.d-none)'));
      });
    });
  };
})();
