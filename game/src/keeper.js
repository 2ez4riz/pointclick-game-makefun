// keeper.js — Bram, the old lighthouse keeper: drawing + dialogue memory.
// Tall, white beard, brass-buttoned coat, cap. He stands right of the lamp
// and his line changes with the puzzle step (see puzzle.bramLineFor).
(function () {
  var POS = { x: 685, y: 520 }; // feet position on the floor

  function draw(ctx, state) {
    var x = POS.x, y = POS.y;
    var bob = Math.sin(state.time * 1.4) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Coat: long navy, brass buttons.
    ctx.fillStyle = '#1d2f45';
    ctx.beginPath();
    ctx.moveTo(-34, -190);
    ctx.quadraticCurveTo(-40, -90, -46, 0);
    ctx.lineTo(46, 0);
    ctx.quadraticCurveTo(40, -90, 34, -190);
    ctx.closePath();
    ctx.fill();
    // Coat trim + buttons.
    ctx.strokeStyle = '#c98a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -188);
    ctx.lineTo(0, -6);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    for (var i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, -164 + i * 34, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Belt.
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-44, -72, 88, 12);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-8, -72, 16, 12);
    // Arms: one resting on a cane, one gesturing toward the lamp.
    // On the win, Bram throws both arms up in celebration.
    var win = !!state.win;
    ctx.strokeStyle = '#1d2f45';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -168);
    if (win) ctx.quadraticCurveTo(-70, -210, -78, -252);
    else ctx.quadraticCurveTo(-52, -120, -46, -70);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, -168);
    if (win) ctx.quadraticCurveTo(70, -210, 78, -252);
    else ctx.quadraticCurveTo(56, -140, 62, -104);
    ctx.stroke();
    // Cane (hidden on the win — both hands are in the air).
    if (!state.win) {
      ctx.strokeStyle = '#6b4423';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-46, -96);
      ctx.lineTo(-52, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-46, -96, 8, Math.PI, 0);
      ctx.stroke();
    }
    // Head.
    ctx.fillStyle = '#e8b48c';
    ctx.beginPath();
    ctx.arc(0, -214, 26, 0, Math.PI * 2);
    ctx.fill();
    // White beard.
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(-24, -206);
    ctx.quadraticCurveTo(-26, -168, -8, -156);
    ctx.quadraticCurveTo(0, -148, 8, -156);
    ctx.quadraticCurveTo(26, -168, 24, -206);
    ctx.quadraticCurveTo(0, -192, -24, -206);
    ctx.closePath();
    ctx.fill();
    // Moustache + eyes + brows.
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.ellipse(-8, -206, 9, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -206, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1206';
    ctx.beginPath();
    ctx.arc(-9, -220, 2.5, 0, Math.PI * 2);
    ctx.arc(9, -220, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8e4da';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15, -230);
    ctx.lineTo(-3, -228);
    ctx.moveTo(3, -228);
    ctx.lineTo(15, -230);
    ctx.stroke();
    // Keeper's cap.
    ctx.fillStyle = '#1d2f45';
    ctx.beginPath();
    ctx.arc(0, -232, 27, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-27, -234, 54, 6);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-27, -234, 54, 3);
    ctx.restore();

    // Name tag when hovered.
    if (state.hover && state.hover.id === 'bram') {
      ctx.save();
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText('BRAM', x, y - 268);
      ctx.restore();
    }
  }

  window.G.keeper = { draw: draw, POS: POS };
})();
