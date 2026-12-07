// shots.js — deterministic ?shot=N states for screenshots.
// 1 = start (intro line, empty inventory), 2 = mid (Pip walking, both
// items held, Bram mid-line), 3 = lighting (oil done, lamp first glow),
// 4 = win (beam sweeping, win banner).
(function () {
  function resetPip(state, x, walking, targetX) {
    state.pip.x = x;
    state.pip.walking = !!walking;
    state.pip.targetX = targetX || x;
    state.pip.facing = (state.pip.targetX >= x) ? 1 : -1;
    state.pendingAction = null;
    // NOTE: selected is cleared by apply() at the top; do NOT clear it
    // here — shot 3 needs Flint selected after resetPip runs.
  }

  function apply(state, n) {
    var P = window.G.puzzle;
    var D = window.G.dialogue;
    state.win = false;
    state.lampLit = false;
    state.lampOiled = false;
    state.lampGlow = 0;
    state.inventory = [];
    state.mouse = null;
    state.hover = null;
    if (n === 1) {
      state.step = 0;
      resetPip(state, 820, false);
      D.set(state, 'Bram', P.BRAM_LINES.intro);
    } else if (n === 2) {
      state.step = 3;
      state.inventory = ['oil', 'flint'];
      resetPip(state, 560, true, 430);
      // Hover the lamp so the tooltip + glow show in the screenshot.
      state.mouse = { x: 430, y: 270 };
      state.hover = window.G.hotspots.byId('lamp');
      D.set(state, 'Bram', P.BRAM_LINES.hasFlint);
    } else if (n === 3) {
      state.step = 4;
      state.lampOiled = true;
      state.inventory = ['flint'];
      state.selected = 'flint';
      resetPip(state, 480, false);
      state.lampGlow = 0.45;
      state.mouse = { x: 430, y: 270 };
      state.hover = window.G.hotspots.byId('lamp');
      D.set(state, 'Bram', P.BRAM_LINES.oiled);
    } else if (n === 4) {
      state.step = 5;
      state.lampLit = true;
      state.lampOiled = true;
      state.lampGlow = 1;
      state.win = true;
      // winTime in the past so the banner is fully faded in on load.
      state.winTime = state.time - 1;
      resetPip(state, 470, false);
      state.pip.facing = 1;
      D.set(state, 'Bram', P.BRAM_LINES.win);
    } else {
      return false;
    }
    return true;
  }

  function fromUrl(state) {
    var m = /[?&]shot=([1-4])/.exec(window.location.search || '');
    if (m) apply(state, parseInt(m[1], 10));
  }

  window.G.shots = { apply: apply, fromUrl: fromUrl };
})();
