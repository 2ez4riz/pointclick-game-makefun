// cursor.js — cursor style + selected-item cursor label.
// Pointer + tooltip over hotspots, default elsewhere; when an inventory
// item is selected, the item rides the cursor.
(function () {
  function update(canvas, state) {
    if (state.win) {
      canvas.style.cursor = 'default';
      return;
    }
    // Pointer over hotspots and over inventory slots alike.
    var overSlot = state.mouse && window.G.inventory.slotAt(state.mouse.x, state.mouse.y) >= 0;
    if (state.hover || overSlot) {
      canvas.style.cursor = 'pointer';
    } else if (state.selected) {
      canvas.style.cursor = 'crosshair';
    } else {
      canvas.style.cursor = 'default';
    }
  }

  // Draw the selected item icon next to the cursor — below-right, so it
  // never covers the tooltip label (which sits above the cursor).
  function drawSelected(ctx, state) {
    if (!state.selected || !state.mouse) return;
    if (state.mouse.y >= window.G.inventory.STRIP.y) return;
    var mx = state.mouse.x, my = state.mouse.y;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(10, 26, 34, 0.8)';
    ctx.beginPath();
    ctx.arc(mx + 30, my + 30, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    window.G.inventory.drawItemIcon(ctx, state.selected, mx + 30, my + 30, 30);
    ctx.restore();
  }

  window.G.cursor = { update: update, drawSelected: drawSelected };
})();
