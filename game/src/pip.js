// pip.js — Pip, the young apprentice: drawing + walk animation.
// Small figure with a cap and satchel. Click anywhere (or a hotspot) and
// Pip walks there first; the action fires on arrival.
(function () {
  var SPEED = 260; // logical px per second
  var FLOOR_Y = 520;

  function draw(ctx, state) {
    var p = state.pip;
    var x = p.x, y = FLOOR_Y;
    var walking = p.walking;
    var t = state.time;
    var legSwing = walking ? Math.sin(t * 14) * 10 : 0;
    var bob = walking ? Math.abs(Math.sin(t * 14)) * 3 : Math.sin(t * 2) * 1;
    ctx.save();
    ctx.translate(x, y - bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, bob + 2, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    var dir = p.facing || 1;
    // Legs.
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -52);
    ctx.lineTo(-4 + legSwing * dir, 0);
    ctx.moveTo(4, -52);
    ctx.lineTo(4 - legSwing * dir, 0);
    ctx.stroke();
    // Body: teal jacket.
    ctx.fillStyle = '#2e6a6a';
    ctx.beginPath();
    ctx.moveTo(-16, -96);
    ctx.quadraticCurveTo(-20, -56, -16, -50);
    ctx.lineTo(16, -50);
    ctx.quadraticCurveTo(20, -56, 16, -96);
    ctx.closePath();
    ctx.fill();
    // Satchel strap.
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -94);
    ctx.lineTo(12, -56);
    ctx.stroke();
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.roundRect(-2, -72, 18, 14, 3);
    ctx.fill();
    // Arms swing with the walk.
    ctx.strokeStyle = '#2e6a6a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-14, -90);
    ctx.lineTo(-18 - legSwing * dir * 0.6, -58);
    ctx.moveTo(14, -90);
    ctx.lineTo(18 + legSwing * dir * 0.6, -58);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#f0c49a';
    ctx.beginPath();
    ctx.arc(0, -112, 16, 0, Math.PI * 2);
    ctx.fill();
    // Eyes (look toward facing direction).
    ctx.fillStyle = '#1a1206';
    ctx.beginPath();
    ctx.arc(3 * dir - 3, -114, 2, 0, Math.PI * 2);
    ctx.arc(3 * dir + 5, -114, 2, 0, Math.PI * 2);
    ctx.fill();
    // Cap: flat cap with brim.
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.arc(0, -120, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-16, -122, 32, 4);
    ctx.fillStyle = '#a8741f';
    ctx.fillRect(2 * dir, -122, 16, 4);
    // Carried item: the selected inventory item rides in Pip's hand.
    if (state.selected) {
      window.G.inventory.drawItemIcon(ctx, state.selected, 24 * dir, -66, 30);
    }
    ctx.restore();

    // "Walking" dust puffs.
    if (walking && Math.floor(t * 6) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(200, 180, 140, 0.35)';
      ctx.beginPath();
      ctx.arc(x - 14 * dir, FLOOR_Y - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function walkTo(state, x) {
    var p = state.pip;
    p.targetX = Math.max(60, Math.min(1220, x));
    p.walking = true;
    p.facing = p.targetX >= p.x ? 1 : -1;
  }

  function update(state, dt) {
    var p = state.pip;
    if (!p.walking) return;
    var dx = p.targetX - p.x;
    var step = SPEED * dt;
    // Soft footstep tick every ~40px of travel.
    if (Math.floor(p.x / 40) !== Math.floor((p.x + Math.sign(dx) * step) / 40)) {
      window.G.audio.sfx('walk');
    }
    if (Math.abs(dx) <= step) {
      p.x = p.targetX;
      p.walking = false;
      // Arrived — fire the pending action (if any).
      if (state.pendingAction) {
        var action = state.pendingAction;
        state.pendingAction = null;
        action();
      }
    } else {
      p.x += Math.sign(dx) * step;
      p.facing = Math.sign(dx);
    }
  }

  function isWalking(state) { return !!state.pip.walking; }

  window.G.pip = { draw: draw, walkTo: walkTo, update: update, isWalking: isWalking, FLOOR_Y: FLOOR_Y };
})();
