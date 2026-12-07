// debug.js — window.__game test API for automated play-testing.
// Harmless in production: state inspection + scripted clicks.
//   __game.state            — live game state
//   __game.clickAt(x, y)    — simulate a click at logical coords
//   __game.clickHotspot(id) — click a hotspot by id ('lamp','bram',...)
//   __game.selectSlot(i)    — select inventory slot 0/1
//   __game.shot(n)          — jump to deterministic screenshot state 1..4
//   __game.reset()          — back to the start state (shot 1)
(function () {
  function install(state, handlers) {
    window.__game = {
      state: state,
      clickAt: function (x, y) { handlers.click(x, y); },
      selectSlot: function (i) {
        window.G.inventory.select(state, i);
      },
      clickHotspot: function (id) {
        var h = window.G.hotspots.byId(id);
        if (h) handlers.click(h.glow.x, h.glow.y);
      },
      reset: function () { window.G.shots.apply(state, 1); },
      shot: function (n) { window.G.shots.apply(state, n); },
      version: '1.0.0'
    };
  }

  window.G.debug = { install: install };
})();
