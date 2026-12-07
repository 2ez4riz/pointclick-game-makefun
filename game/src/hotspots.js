// hotspots.js — hotspot definitions, hit-testing, hover glow + labels.
// Four hotspots: the lamp, Bram, the oil-can shelf, the drawer cabinet.
(function () {
  var LIST = [
    {
      id: 'lamp',
      label: 'The Great Lamp',
      // Walk-to point on the floor beneath the lamp.
      walkX: 430,
      rect: { x: 330, y: 110, w: 200, h: 320 },
      glow: { x: 430, y: 270, r: 130 }
    },
    {
      id: 'bram',
      label: 'Bram, the Keeper',
      walkX: 640,
      rect: { x: 610, y: 170, w: 150, h: 380 },
      glow: { x: 685, y: 360, r: 110 }
    },
    {
      id: 'shelf',
      label: 'Shelf — Oil Can',
      walkX: 1010,
      rect: { x: 930, y: 170, w: 220, h: 160 },
      glow: { x: 1040, y: 250, r: 105 }
    },
    {
      id: 'drawer',
      label: 'Drawer Cabinet',
      walkX: 210,
      rect: { x: 110, y: 380, w: 200, h: 170 },
      glow: { x: 210, y: 465, r: 100 }
    }
  ];

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return LIST[i];
    }
    return null;
  }

  // Topmost hotspot containing point (x,y), or null.
  function at(x, y) {
    for (var i = LIST.length - 1; i >= 0; i--) {
      var r = LIST[i].rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return LIST[i];
    }
    return null;
  }

  function draw(ctx, state) {
    var hover = state.hover;
    for (var i = 0; i < LIST.length; i++) {
      var h = LIST[i];
      var isHover = hover && hover.id === h.id;
      var g = h.glow;
      if (!isHover) {
        // Faint idle shimmer so hotspots read as usable even before hover.
        if (state.win) continue;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 215, 106, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      // Warm glow ring around the hovered hotspot.
      ctx.save();
      var g = h.glow;
      var grad = ctx.createRadialGradient(g.x, g.y, 10, g.x, g.y, g.r);
      grad.addColorStop(0, 'rgba(255, 215, 106, 0.35)');
      grad.addColorStop(1, 'rgba(255, 215, 106, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Tooltip label near the mouse for the hovered hotspot.
  function drawTooltip(ctx, state) {
    var hover = state.hover;
    if (!hover || !state.mouse || state.win) return;
    var label = hover.label;
    if (state.selected) {
      var itemName = window.G.inventory.ITEMS[state.selected].name;
      label = 'Use ' + itemName + ' on ' + hover.label;
    }
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    var w = ctx.measureText(label).width + 24;
    var x = Math.min(Math.max(state.mouse.x + 16, 8), 1280 - w - 8);
    var y = Math.max(state.mouse.y - 34, 8);
    ctx.fillStyle = 'rgba(10, 26, 34, 0.95)';
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 28, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12, y + 15);
    ctx.restore();
  }

  window.G.hotspots = { LIST: LIST, byId: byId, at: at, draw: draw, drawTooltip: drawTooltip };
})();
