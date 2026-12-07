// scene.js — painted background: dusk sky, stormy sea, rocks, ship,
// round windows, wooden floor, lamp room, the great lamp (dark / oiled /
// lit states) and the sweeping beam. All procedural — no assets.
(function () {
  var FLOOR_Y = 470;
  var LAMP = { x: 430, y: 250 };

  function draw(ctx, state) {
    drawSky(ctx, state);
    drawWindows(ctx, state);
    drawFloor(ctx, state);
    drawShelf(ctx, state);
    drawDrawer(ctx, state);
    drawLamp(ctx, state);
    if (state.lampLit) drawBeam(ctx, state);
  }

  function drawSky(ctx, state) {
    var g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    g.addColorStop(0, '#0b2a3a');
    g.addColorStop(0.6, '#123f4d');
    g.addColorStop(1, '#1d4a52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, FLOOR_Y);
    // Dusk sun glow low on the horizon, left.
    var sun = ctx.createRadialGradient(180, 330, 10, 180, 330, 260);
    sun.addColorStop(0, 'rgba(255, 170, 80, 0.55)');
    sun.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 1280, FLOOR_Y);
    // Drifting storm clouds.
    ctx.fillStyle = 'rgba(8, 24, 34, 0.55)';
    for (var i = 0; i < 5; i++) {
      var cx = ((i * 317 + state.time * 6) % 1500) - 110;
      var cy = 40 + i * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 150, 26, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 90, cy + 10, 110, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Slanting rain over the sea.
    ctx.strokeStyle = 'rgba(200, 220, 230, 0.28)';
    ctx.lineWidth = 1.5;
    for (var j = 0; j < 40; j++) {
      var rx = ((j * 173 + state.time * 320) % 1400) - 60;
      var ry = ((j * 97 + state.time * 520) % 470);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 22);
      ctx.stroke();
    }
  }

  // One round window view: sea, rocks, ship. Drawn clipped to a circle.
  function windowView(ctx, cx, cy, r, state, variant) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    // Sea.
    var sea = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sea.addColorStop(0, '#2a6a72');
    sea.addColorStop(1, '#0d2f3d');
    ctx.fillStyle = sea;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Horizon glow.
    ctx.fillStyle = 'rgba(255, 190, 100, 0.5)';
    ctx.fillRect(cx - r, cy + r * 0.05, r * 2, 6);
    // Waves.
    ctx.strokeStyle = 'rgba(220, 240, 240, 0.35)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 4; i++) {
      var wy = cy + r * 0.2 + i * r * 0.22;
      ctx.beginPath();
      for (var x = cx - r; x <= cx + r; x += 12) {
        var yy = wy + Math.sin((x + state.time * 40 + i * 60) * 0.05) * 4;
        if (x === cx - r) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    if (variant === 'ship') {
      // SS Meridian, small on the horizon.
      var sx = cx - 10 + Math.sin(state.time * 0.4) * 6;
      var sy = cy + r * 0.02;
      ctx.fillStyle = '#101c24';
      ctx.beginPath();
      ctx.moveTo(sx - 52, sy);
      ctx.lineTo(sx + 52, sy);
      ctx.lineTo(sx + 40, sy + 16);
      ctx.lineTo(sx - 40, sy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1c303c';
      ctx.fillRect(sx - 26, sy - 18, 52, 18);
      ctx.fillStyle = '#c98a2e';
      ctx.fillRect(sx - 6, sy - 34, 8, 16);
      ctx.fillStyle = '#ffd76a';
      for (var p = 0; p < 3; p++) ctx.fillRect(sx - 20 + p * 16, sy - 12, 6, 6);
    }
    // Rocks.
    ctx.fillStyle = '#0a1a22';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + r);
    ctx.lineTo(cx - r * 0.55, cy + r * 0.42);
    ctx.lineTo(cx - r * 0.2, cy + r * 0.72);
    ctx.lineTo(cx + r * 0.1, cy + r * 0.5);
    ctx.lineTo(cx + r * 0.55, cy + r * 0.8);
    ctx.lineTo(cx + r, cy + r * 0.55);
    ctx.lineTo(cx + r, cy + r);
    ctx.closePath();
    ctx.fill();
    // Foam at the rocks.
    ctx.strokeStyle = 'rgba(240, 250, 250, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.55, cy + r * 0.44);
    ctx.quadraticCurveTo(cx - r * 0.3, cy + r * 0.6, cx - r * 0.1, cy + r * 0.5);
    ctx.stroke();
    ctx.restore();
    // Brass ring + mullions.
    ctx.save();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#6d5323';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
    ctx.restore();
  }

  function drawWindows(ctx, state) {
    windowView(ctx, 175, 235, 105, state, 'ship');
    windowView(ctx, 1105, 235, 105, state, 'rocks');
    // Wall panels between windows.
    ctx.fillStyle = 'rgba(6, 18, 26, 0.25)';
    ctx.fillRect(300, 0, 40, FLOOR_Y);
    ctx.fillRect(940, 0, 40, FLOOR_Y);
  }

  function drawFloor(ctx, state) {
    var g = ctx.createLinearGradient(0, FLOOR_Y, 0, 720);
    g.addColorStop(0, '#5a3d24');
    g.addColorStop(1, '#33220f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FLOOR_Y, 1280, 250);
    // Planks.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 6; i++) {
      var y = FLOOR_Y + 14 + i * 16;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }
    // Warm pool of light under the lamp when lit.
    if (state.lampLit) {
      var pool = ctx.createRadialGradient(LAMP.x, 540, 10, LAMP.x, 540, 260);
      pool.addColorStop(0, 'rgba(255, 200, 90, 0.35)');
      pool.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(0, FLOOR_Y, 1280, 250);
    }
  }

  function drawShelf(ctx, state) {
    // Wooden shelf, right side.
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(930, 300, 220, 14);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(945, 314, 10, 40);
    ctx.fillRect(1125, 314, 10, 40);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(930, 168, 220, 12);
    // Books + jar on the top shelf.
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(950, 138, 16, 30);
    ctx.fillStyle = '#2e5a4a';
    ctx.fillRect(968, 132, 16, 36);
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(986, 142, 16, 26);
    ctx.fillStyle = '#c9b896';
    ctx.beginPath();
    ctx.arc(1115, 152, 14, 0, Math.PI * 2);
    ctx.fill();
    // Oil can on the shelf (hidden once picked up). Kept left of the
    // round window so it never overlaps the glass.
    if (state.inventory.indexOf('oil') === -1 && !state.lampOiled) {
      window.G.inventory.drawItemIcon(ctx, 'oil', 962, 268, 64);
    }
    // Small label plate.
    ctx.fillStyle = '#c98a2e';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('S H E L F', 1040, 368);
  }

  function drawDrawer(ctx, state) {
    // Drawer cabinet, left side.
    ctx.fillStyle = '#4a2f1a';
    ctx.beginPath();
    ctx.roundRect(110, 380, 200, 180, 8);
    ctx.fill();
    ctx.fillStyle = '#5d3d22';
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.roundRect(124, 394 + i * 54, 172, 44, 5);
      ctx.fill();
      ctx.fillStyle = '#c98a2e';
      ctx.beginPath();
      ctx.arc(210, 416 + i * 54, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d3d22';
    }
    ctx.fillStyle = '#c98a2e';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('D R A W E R S', 210, 372);
  }

  function drawLamp(ctx, state) {
    var x = LAMP.x, y = LAMP.y;
    // Pedestal.
    ctx.fillStyle = '#3a2c14';
    ctx.fillRect(x - 70, 400, 140, 26);
    ctx.fillStyle = '#54401c';
    ctx.fillRect(x - 46, 340, 92, 62);
    // Brass housing.
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath();
    ctx.moveTo(x - 95, 340);
    ctx.lineTo(x - 70, 190);
    ctx.lineTo(x + 70, 190);
    ctx.lineTo(x + 95, 340);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8843a';
    ctx.fillRect(x - 70, 190, 140, 12);
    ctx.fillRect(x - 95, 340, 190, 10);
    // Glass + light. lampGlow ramps 0→1 on ignition; in shot 3 it is
    // preset to 0.45 so the first glow is visible before the strike.
    var lit = state.lampLit;
    var glow = state.lampGlow || 0;
    var inner = ctx.createRadialGradient(x, y, 4, x, y, 90);
    if (lit) {
      inner.addColorStop(0, 'rgba(255, 240, 170, 1)');
      inner.addColorStop(0.5, 'rgba(255, 200, 90, 0.95)');
      inner.addColorStop(1, 'rgba(255, 160, 40, 0.25)');
    } else if (state.lampOiled) {
      // Oiled glass warms up with the preset first-glow amount.
      var warm = Math.round(120 + glow * 135);
      inner.addColorStop(0, 'rgba(' + warm + ', ' + Math.round(140 + glow * 60) + ', 60, ' + (0.5 + glow * 0.4) + ')');
      inner.addColorStop(1, 'rgba(40, 60, 60, 0.6)');
    } else {
      inner.addColorStop(0, 'rgba(90, 110, 105, 0.35)');
      inner.addColorStop(1, 'rgba(30, 45, 50, 0.55)');
    }
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.ellipse(x, y, 62, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    // Fresnel rings.
    ctx.strokeStyle = lit ? 'rgba(255, 230, 140, 0.7)' : 'rgba(200, 220, 210, 0.25)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x, y, 62 - i * 16, 78 - i * 18, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Halo when lit (flickers gently).
    if (lit) {
      var flick = 0.85 + Math.sin(state.time * 7) * 0.05 + Math.sin(state.time * 13) * 0.03;
      var halo = ctx.createRadialGradient(x, y, 20, x, y, 230 * flick);
      halo.addColorStop(0, 'rgba(255, 210, 110, 0.5)');
      halo.addColorStop(1, 'rgba(255, 210, 110, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, 230 * flick, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cap + finial.
    ctx.fillStyle = '#6d5323';
    ctx.beginPath();
    ctx.moveTo(x - 78, 192);
    ctx.lineTo(x + 78, 192);
    ctx.lineTo(x + 52, 150);
    ctx.lineTo(x - 52, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.arc(x, 142, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBeam(ctx, state) {
    // Sweeping beam out of the left window toward the sea, swaying slowly.
    var x = LAMP.x, y = LAMP.y;
    var base = Math.PI + Math.sin(state.time * 0.35) * 0.35;
    var spread = 0.22;
    var len = 900;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var grad = ctx.createLinearGradient(x, y, x + Math.cos(base) * len, y + Math.sin(base) * len);
    grad.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    grad.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(base - spread) * len, y + Math.sin(base - spread) * len);
    ctx.lineTo(x + Math.cos(base + spread) * len, y + Math.sin(base + spread) * len);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  window.G.scene = { draw: draw, FLOOR_Y: FLOOR_Y, LAMP: LAMP };
})();
