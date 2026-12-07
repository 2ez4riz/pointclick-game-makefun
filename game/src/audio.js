// audio.js — WebAudio synth SFX. No sound files, no network.
// Every effect is built from oscillators / filtered noise at runtime.
(function () {
  var ctx = null;
  var muted = false;

  function ac() {
    if (!ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) { ctx = null; }
    }
    // Autoplay policy: resume() may reject before any user gesture —
    // never let that break the game.
    if (ctx && ctx.state === 'suspended') {
      try {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (muted) return;
    var c = ac();
    if (!c) return;
    try {
      var t0 = c.currentTime + (when || 0);
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    } catch (e) { /* audio must never break the game */ }
  }

  function noise(dur, vol, freq, when) {
    if (muted) return;
    var c = ac();
    if (!c) return;
    try {
      var t0 = c.currentTime + (when || 0);
      var len = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource();
      src.buffer = buf;
      var f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq || 1200;
      f.Q.value = 0.8;
      var g = c.createGain();
      g.gain.value = vol || 0.2;
      src.connect(f).connect(g).connect(c.destination);
      src.start(t0);
    } catch (e) {}
  }

  var SFX = {
    click: function () { tone(660, 0.07, 'triangle', 0.12); },
    select: function () {
      tone(740, 0.06, 'triangle', 0.12);
      tone(990, 0.09, 'triangle', 0.12, 0.06);
    },
    pickup: function () {
      tone(520, 0.09, 'triangle', 0.14);
      tone(780, 0.12, 'triangle', 0.14, 0.08);
    },
    pour: function () {
      noise(0.5, 0.12, 500);
      tone(300, 0.5, 'sine', 0.05, 0, 180);
    },
    strike: function () {
      noise(0.08, 0.3, 3500);
      noise(0.06, 0.2, 2500, 0.09);
    },
    ignite: function () {
      noise(0.7, 0.18, 900);
      tone(180, 0.7, 'sawtooth', 0.06, 0, 420);
      tone(880, 0.5, 'sine', 0.1, 0.15, 1320);
    },
    win: function () {
      var notes = [523, 659, 784, 1047, 1319];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], 0.35, 'triangle', 0.16, i * 0.13);
      }
      tone(1047, 0.9, 'sine', 0.08, 0.65);
    },
    hint: function () { tone(330, 0.12, 'sine', 0.1); tone(262, 0.18, 'sine', 0.1, 0.12); },
    walk: function () { noise(0.05, 0.05, 300); }
  };

  window.G.audio = {
    init: ac,
    sfx: function (name) { if (SFX[name]) SFX[name](); },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; }
  };
})();
