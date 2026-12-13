(function () {
  var F = window.FPEM;
  var state = F.state;

  F.renderMenu = function () {
    var W = state.canvas.width, H = state.canvas.height;
    state.ctx.fillStyle = '#1a1a2e';
    state.ctx.fillRect(0, 0, W, H);

    var bg = F.menuBgImg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      var scale = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
      var dw = bg.naturalWidth * scale, dh = bg.naturalHeight * scale;
      state.ctx.drawImage(bg, 0, 0, dw, dh);
    }

    state.ctx.textAlign = 'center';
    state.ctx.textBaseline = 'middle';

    var rects = F.getButtonRects();
    var hovered = F.getHoveredButton();
    F.drawButtons(rects, hovered);
  };
})();
