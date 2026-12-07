// inventory.js — inventory strip: exactly 2 slots (Oil Can, Flint).
// Click a slot to select it; click again (or Esc / right-click) to deselect.
// Keyboard: 1 = Oil Can, 2 = Flint.
(function () {
  var STRIP = { x: 0, y: 646, w: 1280, h: 74 };
  var SLOT = { w: 210, h: 58, gap: 12 };

  var ITEMS = {
    oil:   { id: 'oil',   name: 'Oil Can', color: '#b8452a', label: 'Oil Can' },
    flint: { id: 'flint', name: 'Flint',   color: '#7d8a96', label: 'Flint' }
  };

  function slotRect(i) {
    var total = SLOT.w * 2 + SLOT.gap;
    var x0 = (1280 - total) / 2 + i * (SLOT.w + SLOT.gap);
    return { x: x0, y: STRIP.y + 8, w: SLOT.w, h: SLOT.h };
  }

  // Which slot (0/1) contains point (x,y)? -1 if none.
  function slotAt(x, y) {
    for (var i = 0; i < 2; i++) {
      var r = slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function select(state, i) {
    var item = state.inventory[i];
    if (!item) return false;
    if (state.selected === item) {
      state.selected = null;
    } else {
      state.selected = item;
      window.G.audio.sfx('select');
    }
    return true;
  }

  function drawItemIcon(ctx, itemId, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    if (itemId === 'oil') {
      // Oil can: red body, spout, handle.
      ctx.fillStyle = '#b8452a';
      ctx.beginPath();
      ctx.roundRect(-s * 0.32, -s * 0.18, s * 0.64, s * 0.42, s * 0.08);
      ctx.fill();
      ctx.fillStyle = '#8c2f1c';
      ctx.beginPath();
      ctx.moveTo(s * 0.28, -s * 0.1);
      ctx.lineTo(s * 0.52, -s * 0.34);
      ctx.lineTo(s * 0.56, -s * 0.22);
      ctx.lineTo(s * 0.34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5e1f10';
      ctx.lineWidth = Math.max(2, s * 0.05);
      ctx.beginPath();
      ctx.arc(-s * 0.02, -s * 0.18, s * 0.2, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(-s * 0.1, -s * 0.3, s * 0.2, s * 0.12);
    } else if (itemId === 'flint') {
      // Flint: grey faceted stone + spark star.
      ctx.fillStyle = '#7d8a96';
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, s * 0.1);
      ctx.lineTo(-s * 0.12, -s * 0.28);
      ctx.lineTo(s * 0.26, -s * 0.2);
      ctx.lineTo(s * 0.36, s * 0.14);
      ctx.lineTo(s * 0.05, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#aeb9c4';
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, -s * 0.28);
      ctx.lineTo(s * 0.26, -s * 0.2);
      ctx.lineTo(s * 0.05, s * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      star(ctx, s * 0.34, -s * 0.3, s * 0.16, 4);
    }
    ctx.restore();
  }

  function star(ctx, x, y, r, points) {
    ctx.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var rr = i % 2 === 0 ? r : r * 0.4;
      var a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      var px = x + Math.cos(a) * rr;
      var py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function draw(ctx, state) {
    ctx.save();
    // Strip background.
    ctx.fillStyle = '#0d1f28';
    ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 2);
    ctx.fillStyle = '#8fa8b0';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('POCKET', 24, STRIP.y + STRIP.h / 2);
    ctx.fillStyle = '#5f7a84';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click an item, then click the lamp  ·  M: sound', 1256, STRIP.y + STRIP.h / 2);

    for (var i = 0; i < 2; i++) {
      var r = slotRect(i);
      var item = state.inventory[i];
      var selected = item && state.selected === item;
      // Selected slot pulses gently so it reads at a glance.
      var pulse = selected ? 0.75 + Math.sin(state.time * 5) * 0.25 : 1;
      ctx.fillStyle = selected ? '#3a2c10' : '#162e3a';
      ctx.strokeStyle = selected ? 'rgba(255, 215, 106, ' + pulse + ')' : '#3d5a66';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.stroke();
      if (item) {
        drawItemIcon(ctx, item, r.x + 34, r.y + r.h / 2, 44);
        ctx.fillStyle = '#f3e6c8';
        ctx.font = 'bold 16px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(ITEMS[item].name, r.x + 64, r.y + r.h / 2 - 8);
        ctx.fillStyle = selected ? '#ffd76a' : '#8fa8b0';
        ctx.font = '12px Georgia, serif';
        ctx.fillText(selected ? 'selected — click the lamp' : 'press ' + (i + 1) + ' to select', r.x + 64, r.y + r.h / 2 + 12);
      } else {
        ctx.fillStyle = '#48626c';
        ctx.font = 'italic 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2);
      }
    }
    ctx.restore();
  }

  window.G.inventory = {
    ITEMS: ITEMS, STRIP: STRIP, slotAt: slotAt, select: select,
    draw: draw, drawItemIcon: drawItemIcon
  };
})();
