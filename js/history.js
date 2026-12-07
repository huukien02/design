/* Hoàn tác / Làm lại: lưu ảnh chụp (JSON) của cửa sổ sau mỗi thay đổi. */
window.DN = window.DN || {};

DN.history = {
  stack: [],
  index: -1,
  MAX: 300,

  reset: function () {
    this.stack = [JSON.stringify(DN.state.form)];
    this.index = 0;
    DN.onHistoryChange && DN.onHistoryChange();
  },

  /* Gọi sau mỗi thay đổi hoàn chỉnh */
  commit: function () {
    var snap = JSON.stringify(DN.state.form);
    if (snap === this.stack[this.index]) return;
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(snap);
    if (this.stack.length > this.MAX) this.stack.shift();
    this.index = this.stack.length - 1;
    DN.onHistoryChange && DN.onHistoryChange();
    DN.autosave && DN.autosave();
  },

  canUndo: function () { return this.index > 0; },
  canRedo: function () { return this.index < this.stack.length - 1; },

  undo: function () {
    if (!this.canUndo()) return;
    this.index--;
    this._restore();
  },

  redo: function () {
    if (!this.canRedo()) return;
    this.index++;
    this._restore();
  },

  _restore: function () {
    DN.state.form = JSON.parse(this.stack[this.index]);
    DN.state.selection = DN.state.selection.filter(function (id) { return !!DN.find(id); });
    DN.renderAll && DN.renderAll();
    DN.onHistoryChange && DN.onHistoryChange();
    DN.autosave && DN.autosave();
  }
};
