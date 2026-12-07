// dialogue.js — dialogue box rendering + current line state.
// The box sits at the bottom of the scene, above the inventory strip.
(function () {
  var BOX = { x: 40, y: 566, w: 1200, h: 72 };

  function setLine(state, speaker, text) {
    state.dialogue = { speaker: speaker, text: text };
  }

  function wrapText(ctx, text, maxWidth) {
    var words = String(text).split(' ');
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function draw(ctx, state) {
    var d = state.dialogue;
    // Box: dark parchment panel with amber border.
    ctx.save();
    ctx.fillStyle = 'rgba(10, 26, 34, 0.92)';
    ctx.strokeStyle = '#c98a2e';
    ctx.lineWidth = 2;
    roundRect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, 10);
    ctx.fill();
    ctx.stroke();
    // Speaker tab — amber for Bram, teal for Pip.
    if (d && d.speaker) {
      var tabColor = d.speaker === 'Pip' ? '#4fa8a0' : '#c98a2e';
      ctx.fillStyle = tabColor;
      roundRect(ctx, BOX.x + 14, BOX.y - 14, 110, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#1a1206';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.speaker.toUpperCase(), BOX.x + 69, BOX.y);
    }
    if (d && d.text) {
      ctx.fillStyle = '#f3e6c8';
      // Long lines shrink so the box never overflows (max 2 lines).
      var lines = wrapText(ctx, d.text, BOX.w - 48);
      var fontSize = lines.length > 2 ? 16 : 19;
      ctx.font = fontSize + 'px Georgia, serif';
      lines = wrapText(ctx, d.text, BOX.w - 48);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      for (var i = 0; i < Math.min(lines.length, 2); i++) {
        ctx.fillText(lines[i], BOX.x + 24, BOX.y + 14 + i * 24);
      }
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  window.G.dialogue = { set: setLine, draw: draw, BOX: BOX };
})();
