(function (root) {
  'use strict';

  var XQ = root.XQ = root.XQ || {};

  var SoundFX = {
    ctx: null,
    muted: false,

    _ensureCtx: function () {
      if (this.muted) return null;
      if (typeof window === 'undefined') return null;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        try {
          this.ctx.resume();
        } catch (e2) {}
      }
      return this.ctx;
    },

    _tone: function (freq, duration, type, gainVal, delay) {
      var ctx = this._ensureCtx();
      if (!ctx) return;
      var t = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(gainVal || 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    },

    playSelect: function () {
      this._tone(520, 0.045, 'sine', 0.06, 0);
    },

    playMove: function () {
      // Crisp wooden clack
      this._tone(210, 0.06, 'triangle', 0.16, 0);
      this._tone(130, 0.08, 'sine', 0.12, 0.01);
    },

    playCapture: function () {
      this._tone(320, 0.08, 'square', 0.11, 0);
      this._tone(160, 0.11, 'triangle', 0.18, 0.015);
    },

    playCheck: function () {
      this._tone(660, 0.14, 'triangle', 0.14, 0);
      this._tone(880, 0.22, 'sine', 0.12, 0.08);
    },

    playVictory: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        this._tone(notes[i], 0.24, 'triangle', 0.13, i * 0.09);
      }
    },

    playError: function () {
      this._tone(170, 0.09, 'sawtooth', 0.08, 0);
      this._tone(140, 0.11, 'sawtooth', 0.07, 0.07);
    }
  };

  XQ.SoundFX = SoundFX;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SoundFX;
  }
})(typeof window !== 'undefined' ? window : globalThis);
