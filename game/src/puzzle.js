// puzzle.js — puzzle state machine (steps 0–5) + use-item logic.
// Bram remembers progress: his line depends on the current step.
// Steps: 0 talk to Bram → 1 fetch oil → 2 fetch flint → 3 oil the lamp
//        → 4 strike the flint → 5 WIN.
(function () {
  var BRAM_LINES = {
    intro: "The lamp's gone dark, Pip. No oil, no spark — and the Meridian is coming in. Fetch the oil can, then the flint.",
    afterTalk: "The oil can is on the shelf, Pip. The flint's in the drawer by the door.",
    hasOil: "Good, you've got the oil. Now the flint — check the drawer.",
    hasFlint: "Oil and flint, both in hand. Pour the oil into the lamp first.",
    oiled: "Good. Now a spark — strike the flint on the lamp!",
    win: "There she burns! The Meridian will see us now. You did it, Pip — you kept the light.",
    wrongFlint: "Not yet, lad — a spark's no use in a dry lamp. Oil first, then flint.",
    wrongOil: "The lamp's already oiled, Pip. What it needs now is a spark.",
    lampEarly: "The lamp's dead, Pip. Talk to me first and I'll tell you what it needs.",
    lampNoItem: "The lamp needs oil and a spark, Pip. Fetch them, then use them here.",
    drawerEmpty: "Nothing left in the drawer but dust and old wicks.",
    shelfEmpty: "The shelf's bare now — you took the last can.",
    wrongTarget: "That won't help the lamp, Pip."
  };

  function bramLineFor(state) {
    switch (state.step) {
      case 0: return BRAM_LINES.intro;
      case 1: return BRAM_LINES.afterTalk;
      case 2: return BRAM_LINES.hasOil;
      case 3: return BRAM_LINES.hasFlint;
      case 4: return BRAM_LINES.oiled;
      case 5: return BRAM_LINES.win;
      default: return BRAM_LINES.intro;
    }
  }

  function say(state, speaker, text) {
    window.G.dialogue.set(state, speaker, text);
  }

  // Called when Pip ARRIVES at a hotspot (walk first, then act).
  function onHotspot(state, id) {
    var audio = window.G.audio;
    if (state.win) return;
    if (id === 'bram') {
      if (state.step === 0) {
        state.step = 1;
        say(state, 'Bram', BRAM_LINES.intro);
      } else {
        say(state, 'Bram', bramLineFor(state));
      }
      audio.sfx('click');
      return;
    }
    if (id === 'shelf') {
      if (state.step === 0) {
        say(state, 'Pip', "The oil can's up here... but Bram hasn't told me the plan yet. Better talk to him first.");
        audio.sfx('hint');
      } else if (state.inventory.indexOf('oil') === -1) {
        state.inventory.push('oil');
        if (state.step === 1) state.step = 2;
        say(state, 'Pip', "Got the oil can! Heavy — full to the brim.");
        audio.sfx('pickup');
      } else {
        say(state, 'Pip', BRAM_LINES.shelfEmpty);
        audio.sfx('hint');
      }
      return;
    }
    if (id === 'drawer') {
      if (state.step === 0) {
        say(state, 'Pip', "A drawer... I should ask Bram what we're looking for first.");
        audio.sfx('hint');
      } else if (state.inventory.indexOf('flint') === -1) {
        state.inventory.push('flint');
        if (state.step === 2) {
          state.step = 3;
          say(state, 'Pip', "There — the flint, wrapped in an old rag. Cold as the sea.");
        } else if (state.lampOiled) {
          say(state, 'Pip', "The flint! The lamp's already oiled — one strike and we're lit.");
        } else {
          // Flint found before the oil: allowed, Bram just grumbles.
          say(state, 'Pip', "The flint! Bram wanted the oil first, but this will do for now.");
        }
        audio.sfx('pickup');
      } else {
        say(state, 'Pip', BRAM_LINES.drawerEmpty);
        audio.sfx('hint');
      }
      return;
    }
    if (id === 'lamp') {
      if (state.step === 0) {
        say(state, 'Bram', BRAM_LINES.lampEarly);
      } else {
        say(state, 'Bram', BRAM_LINES.lampNoItem);
      }
      audio.sfx('hint');
      return;
    }
  }

  // Called when Pip arrives at a hotspot while an item is selected.
  function useItemOn(state, itemId, hotspotId) {
    var audio = window.G.audio;
    if (state.win) return;
    if (hotspotId !== 'lamp') {
      say(state, 'Bram', BRAM_LINES.wrongTarget);
      audio.sfx('hint');
      state.selected = null;
      return;
    }
    if (itemId === 'oil') {
      if (!state.lampOiled) {
        // Oil can be poured as soon as it is held (flint may come after).
        state.step = 4;
        state.lampOiled = true;
        state.inventory.splice(state.inventory.indexOf('oil'), 1);
        state.selected = null;
        if (state.inventory.indexOf('flint') === -1) {
          say(state, 'Pip', "Oil's in. The wick drinks it up... now I need the flint.");
        } else {
          say(state, 'Bram', BRAM_LINES.oiled);
        }
        audio.sfx('pour');
        return;
      }
      say(state, 'Bram', BRAM_LINES.wrongOil);
      audio.sfx('hint');
      state.selected = null;
      return;
    }
    if (itemId === 'flint') {
      if (!state.lampOiled) {
        say(state, 'Bram', BRAM_LINES.wrongFlint);
        audio.sfx('hint');
        state.selected = null;
        return;
      }
      // Strike! The lamp ignites — WIN.
      state.inventory.splice(state.inventory.indexOf('flint'), 1);
      state.selected = null;
      state.step = 5;
      state.lampLit = true;
      state.win = true;
      state.winTime = state.time;
      say(state, 'Bram', BRAM_LINES.win);
      audio.sfx('strike');
      audio.sfx('ignite');
      setTimeout(function () { window.G.audio.sfx('win'); }, 500);
      return;
    }
  }

  window.G.puzzle = {
    BRAM_LINES: BRAM_LINES,
    bramLineFor: bramLineFor,
    onHotspot: onHotspot,
    useItemOn: useItemOn,
    say: say
  };
})();
