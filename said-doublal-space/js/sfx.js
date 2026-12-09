/**
 * SAID — Web Audio API sci-fi SFX (hover blips, warp drive, bot speak chirp)
 * Generated procedurally — zero audio files needed.
 */
(function () {
  let ctx = null;
  let enabled = true;
  let warpOsc = null;
  let warpGain = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // Unlock audio on first user gesture
  const unlock = () => ensureCtx();
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });

  function play(type) {
    if (!enabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;

    const blip = (freq, endFreq, dur, vol, type) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    };

    switch (type) {
      case "hover":
        blip(880, 1320, 0.12, 0.05, "sine");
        break;
      case "click":
        blip(520, 160, 0.18, 0.09, "square");
        blip(1560, 780, 0.10, 0.04, "sine");
        break;
      case "open":
        blip(320, 960, 0.28, 0.08, "triangle");
        break;
      case "close":
        blip(760, 220, 0.22, 0.07, "triangle");
        break;
      case "speak":
        blip(660, 990, 0.16, 0.06, "sine");
        break;
    }
  }

  function setWarp(on) {
    if (on) {
      const ac = ensureCtx();
      if (!ac || warpOsc) return;
      warpOsc = ac.createOscillator();
      warpGain = ac.createGain();
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      warpOsc.type = "sawtooth";
      warpOsc.frequency.value = 42;
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = 14;
      lfo.connect(lfoGain).connect(warpOsc.frequency);
      warpGain.gain.setValueAtTime(0.0001, ac.currentTime);
      warpGain.gain.exponentialRampToValueAtTime(0.035, ac.currentTime + 0.8);
      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;
      warpOsc.connect(filter).connect(warpGain).connect(ac.destination);
      warpOsc.start();
      lfo.start();
      warpOsc._lfo = lfo;
    } else if (warpOsc) {
      try {
        warpGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
        const osc = warpOsc, lfo = warpOsc._lfo;
        setTimeout(() => { try { osc.stop(); lfo.stop(); } catch (e) {} }, 600);
      } catch (e) {}
      warpOsc = null;
      warpGain = null;
    }
  }

  window.SAID_SFX = {
    play,
    setWarp,
    toggle() {
      enabled = !enabled;
      if (!enabled) setWarp(false);
      return enabled;
    },
    isEnabled() { return enabled; }
  };
})();
