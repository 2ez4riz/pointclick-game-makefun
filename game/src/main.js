// main.js — boot, game loop, input wiring, state glue.
// One scene, one state object; every other module draws or mutates it.
(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var state = {
    time: 0,
    step: 0,               // puzzle step 0..5 (see puzzle.js)
    inventory: [],         // 'oil' | 'flint', at most 2
    selected: null,        // currently selected inventory item id
    dialogue: null,        // { speaker, text }
    pip: { x: 820, targetX: 820, walking: false, facing: -1 },
    pendingAction: null,   // fired when Pip arrives at a walk target
    lampOiled: false,
    lampLit: false,
    lampGlow: 0,
    win: false,
    winTime: 0,
    hover: null,
    mouse: null,
    muted: false
  };

  // Opening line: Bram's intro, before the player clicks anything.
  window.G.dialogue.set(state, 'Bram', window.G.puzzle.BRAM_LINES.intro);

  // Deterministic screenshot states (?shot=1..4) override the opening.
  window.G.shots.fromUrl(state);

  // ---- input -------------------------------------------------------------
  function toLogical(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (1280 / r.width),
      y: (e.clientY - r.top) * (720 / r.height)
    };
  }

  function handleClick(x, y) {
    if (state.win) {
      // Win screen: any click on the Play Again button restarts.
      if (x >= 490 && x <= 790 && y >= 470 && y <= 530) resetGame();
      return;
    }
    window.G.audio.init();
    // Inventory strip first.
    var slot = window.G.inventory.slotAt(x, y);
    if (slot >= 0) {
      window.G.inventory.select(state, slot);
      return;
    }
    var hot = window.G.hotspots.at(x, y);
    if (hot) {
      var item = state.selected;
      window.G.pip.walkTo(state, hot.walkX);
      if (item) {
        state.pendingAction = function () {
          window.G.puzzle.useItemOn(state, item, hot.id);
        };
      } else {
        state.pendingAction = function () {
          window.G.puzzle.onHotspot(state, hot.id);
        };
      }
      window.G.audio.sfx('click');
      return;
    }
    // Click on empty floor: Pip just walks there.
    if (y < 566) {
      window.G.pip.walkTo(state, x);
      state.pendingAction = null;
      window.G.audio.sfx('click');
    }
  }

  canvas.addEventListener('click', function (e) {
    var p = toLogical(e);
    handleClick(p.x, p.y);
  });

  // Touch: tap = click (same logical mapping as the mouse).
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    var t = e.changedTouches[0];
    var p = toLogical(t);
    handleClick(p.x, p.y);
  }, { passive: false });

  canvas.addEventListener('mousemove', function (e) {
    var p = toLogical(e);
    state.mouse = p;
    state.hover = window.G.hotspots.at(p.x, p.y);
    window.G.cursor.update(canvas, state);
  });

  canvas.addEventListener('mouseleave', function () {
    state.mouse = null;
    state.hover = null;
    window.G.cursor.update(canvas, state);
  });

  canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    state.selected = null;
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === '1') window.G.inventory.select(state, 0);
    else if (e.key === '2') window.G.inventory.select(state, 1);
    else if (e.key === 'Escape') state.selected = null;
    else if (e.key === 'r' || e.key === 'R') {
      if (state.win) resetGame();
    }
    else if (e.key === 'm' || e.key === 'M') {
      state.muted = window.G.audio.toggleMute();
      window.G.dialogue.set(state, 'Pip', state.muted ? '(sound off)' : '(sound on)');
    }
  });

  function resetGame() {
    state.step = 0;
    state.inventory = [];
    state.selected = null;
    state.lampOiled = false;
    state.lampLit = false;
    state.lampGlow = 0;
    state.win = false;
    state.pendingAction = null;
    state.pip.x = 820;
    state.pip.targetX = 820;
    state.pip.walking = false;
    window.G.dialogue.set(state, 'Bram', window.G.puzzle.BRAM_LINES.intro);
    window.G.audio.sfx('click');
  }

  // ---- win banner --------------------------------------------------------
  function drawWinBanner(ctx, state) {
    var t = Math.min(1, (state.time - state.winTime) * 1.5);
    if (t <= 0) return;
    ctx.save();
    ctx.globalAlpha = t;
    // Dim the scene slightly.
    ctx.fillStyle = 'rgba(4, 14, 20, 0.45)';
    ctx.fillRect(0, 0, 1280, 566);
    // Banner panel, top-right: the lamp (left) and beam stay visible.
    var bw = 520, bh = 170;
    var bx = 700, by = 90;
    var bcx = bx + bw / 2;
    ctx.fillStyle = 'rgba(10, 26, 34, 0.95)';
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THE LIGHT IS BACK!', bcx, by + 52);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('The Meridian sees the beam — the ship is safe.', bcx, by + 102);
    ctx.fillStyle = '#8fa8b0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Bram: "You kept the light, Pip."', bcx, by + 134);
    // Play Again button.
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.roundRect(490, 470, 300, 60, 10);
    ctx.fill();
    ctx.fillStyle = '#1a1206';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('PLAY AGAIN', 640, 501);
    ctx.restore();
  }

  // ---- main loop ---------------------------------------------------------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time += dt;

    window.G.pip.update(state, dt);

    // Lamp glow ramps up after ignition.
    if (state.lampLit && state.lampGlow < 1) {
      state.lampGlow = Math.min(1, state.lampGlow + dt * 1.2);
    }

    ctx.clearRect(0, 0, 1280, 720);
    window.G.scene.draw(ctx, state);
    window.G.hotspots.draw(ctx, state);
    window.G.keeper.draw(ctx, state);
    window.G.pip.draw(ctx, state);
    window.G.dialogue.draw(ctx, state);
    window.G.inventory.draw(ctx, state);
    window.G.hotspots.drawTooltip(ctx, state);
    window.G.cursor.drawSelected(ctx, state);
    if (state.win) drawWinBanner(ctx, state);

    requestAnimationFrame(frame);
  }

  window.G.debug.install(state, { click: handleClick });
  window.G.state = state;
  requestAnimationFrame(frame);
})();
