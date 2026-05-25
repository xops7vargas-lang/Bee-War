// === Bee War — Sistema de audio ROCK/METAL ===
// Síntesis procedural con Web Audio API — guitarras distorsionadas, batería potente, bajo pesado
// Estilos por escenario: Prado=rock clásico, Bosque=alternativo, Cueva=thrash metal, Cañón=hard rock, Jardín=power metal
// Desarrollado por XOPS7VARGAS - PROTOTIPO

var musicPlaying = false;
var audioCtx;

// ========== STAGE-SPECIFIC MUSICAL DATA ==========
// Frequencies for power chords (root + 5th)
function powerChord(rootFreq) {
  return [rootFreq, rootFreq * 1.498]; // Perfect 5th
}
function powerChordInv(rootFreq) {
  return [rootFreq * 0.667, rootFreq]; // 5th inversion
}

// Rock scales (pentatonic-based for authentic rock feel)
// Cada escenario tiene patrones A y B que se alternan cada 16 compases
// para dar variedad y estructura de canción a la música procedural
var STAGE_MUSIC = {
  meadow: {
    // Classic Rock — G major pentatonic
    scale: [196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25],
    powerChordRoots: [196.00, 220.00, 261.63, 293.66], // G, A, C, D
    chordProgression: [0, 2, 1, 3],  // G - C - A - D (classic rock changes)
    chordProgressionB: [1, 0, 3, 2], // C - G - D - A (variación)
    bassPattern: [0, 0, 2, 2, 1, 1, 3, 3],
    bassPatternB: [2, 2, 0, 0, 3, 3, 1, 1],
    leadPattern: [5, 7, 5, 4, 5, 4, 2, 4],
    leadPatternB: [7, 8, 7, 5, 8, 7, 5, 7],
    fillPattern: [7, 5, 4, 2, 7, 5, 4, 7],
    fillPatternB: [4, 5, 7, 9, 7, 5, 4, 5],
    harmonyPattern: [2, 4, 2, 0, 2, 0, -1, 0],
    bpm: 150,
    distortion: 8.0,
    palmMute: 0.35,
    reverbMix: 0.20,
    rideCymbal: false
  },
  forest: {
    // Alternative Rock — E minor pentatonic, darker
    scale: [164.81, 185.00, 196.00, 220.00, 246.94, 293.66, 329.63, 369.99],
    powerChordRoots: [164.81, 185.00, 196.00, 220.00],
    chordProgression: [0, 3, 1, 0],  // Em - Bm - Am - Em
    chordProgressionB: [2, 1, 3, 0], // Am - Bm - Em - Em
    bassPattern: [0, 0, 3, 3, 1, 1, 0, 0],
    bassPatternB: [1, 1, 0, 0, 3, 3, 2, 2],
    leadPattern: [5, 4, 2, 4, 5, 4, 2, 0],
    leadPatternB: [7, 5, 4, 2, 4, 5, 7, 8],
    fillPattern: [4, 5, 7, 5, 4, 2, 0, 2],
    fillPatternB: [7, 8, 7, 5, 4, 2, 4, 7],
    harmonyPattern: [2, 0, -1, 0, 2, 0, -2, 0],
    bpm: 145,
    distortion: 12.0,
    palmMute: 0.45,
    reverbMix: 0.35,
    rideCymbal: true
  },
  cave: {
    // Thrash Metal — D minor, aggressive
    scale: [146.83, 164.81, 185.00, 196.00, 220.00, 246.94, 293.66, 329.63],
    powerChordRoots: [146.83, 185.00, 196.00, 220.00],
    chordProgression: [0, 3, 1, 2],  // Dm - Bb - C - Dm (metal)
    chordProgressionB: [1, 3, 2, 0], // C - Dm - Bb - Dm
    bassPattern: [0, 0, 0, 0, 3, 3, 1, 2],
    bassPatternB: [3, 3, 1, 1, 2, 2, 0, 0],
    leadPattern: [0, 3, 5, 7, 5, 3, 0, 3],
    leadPatternB: [8, 7, 5, 3, 5, 7, 8, 7],
    fillPattern: [7, 8, 7, 5, 3, 5, 7, 8],
    fillPatternB: [5, 3, 0, 3, 5, 7, 8, 10],
    harmonyPattern: [3, 5, 3, 0, 3, 5, 3, 0],
    bpm: 175,
    distortion: 20.0,
    palmMute: 0.55,
    reverbMix: 0.30,
    rideCymbal: false
  },
  canyon: {
    // Hard Rock — E pentatonic, big stadium sound
    scale: [164.81, 196.00, 220.00, 246.94, 293.66, 329.63, 392.00, 440.00],
    powerChordRoots: [164.81, 196.00, 220.00, 246.94],
    chordProgression: [0, 2, 1, 3],  // E - A - G - D
    chordProgressionB: [3, 1, 2, 0], // D - G - A - E
    bassPattern: [0, 0, 2, 2, 1, 1, 3, 3],
    bassPatternB: [1, 1, 3, 3, 0, 0, 2, 2],
    leadPattern: [7, 5, 4, 5, 7, 5, 4, 2],
    leadPatternB: [5, 7, 8, 7, 5, 4, 5, 7],
    fillPattern: [7, 7, 8, 7, 5, 4, 5, 7],
    fillPatternB: [4, 5, 7, 9, 7, 5, 4, 2],
    harmonyPattern: [4, 2, 4, 5, 4, 2, 0, 2],
    bpm: 160,
    distortion: 15.0,
    palmMute: 0.40,
    reverbMix: 0.40,
    rideCymbal: true
  },
  garden: {
    // Power Metal — C major, triumphant, fast
    scale: [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25],
    powerChordRoots: [261.63, 293.66, 329.63, 392.00],
    chordProgression: [0, 2, 1, 3],  // C - F - G - Am? No C-F-G-C
    chordProgressionB: [2, 0, 3, 1], // G - C - F - G
    bassPattern: [0, 0, 2, 2, 1, 1, 0, 0],
    bassPatternB: [1, 1, 3, 3, 0, 0, 2, 2],
    leadPattern: [7, 8, 7, 5, 4, 5, 7, 8],
    leadPatternB: [8, 10, 8, 7, 8, 7, 5, 7],
    fillPattern: [8, 7, 5, 7, 8, 7, 5, 4],
    fillPatternB: [10, 8, 7, 5, 7, 8, 10, 12],
    harmonyPattern: [5, 7, 5, 4, 5, 4, 2, 4],
    bpm: 180,
    distortion: 18.0,
    palmMute: 0.30,
    reverbMix: 0.50,
    rideCymbal: true
  }
};

// ========== ROCK ARCADE MUSIC ENGINE ==========
var arcadeMusic = {
  bpm: 150, beat: 0, nextBeatTime: 0, schedulerTimer: null,
  masterGain: null, reverbSend: null, delaySend: null,
  guitarGain: null, bassGain: null, leadGain: null, drumGain: null, rideGain: null,
  reverbNode: null, delayNode: null,
  stageData: null, chordIndex: 0, phraseCounter: 0,
  compressor: null,

  init: function() {
    if (!audioCtx) return;
    var ctx = audioCtx;

    // Master compressor — punchy rock glue
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -20;
    this.compressor.knee.value = 6;
    this.compressor.ratio.value = 5;
    this.compressor.attack.value = 0.002;
    this.compressor.release.value = 0.12;
    this.compressor.connect(ctx.destination);

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.28;
    this.masterGain.connect(this.compressor);

    // ===== EFFECTS BUS =====
    // 1. REVERB — hall reverb for arena feel
    this.reverbNode = ctx.createConvolver();
    this._createReverbIR(ctx, 2.0, 0.5);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.30;
    this.reverbNode.connect(this.reverbSend);
    this.reverbSend.connect(this.masterGain);

    // 2. SLAPBACK DELAY (rockabilly/metal slap)
    this.delayNode = ctx.createDelay(0.5);
    this.delayNode.delayTime.value = 0.15;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.20;
    this.delaySend = ctx.createGain();
    this.delaySend.gain.value = 0.25;
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delaySend);
    this.delaySend.connect(this.masterGain);

    // ===== INSTRUMENT SUB-MIXES =====
    this.guitarGain = ctx.createGain(); this.guitarGain.gain.value = 0.55; this.guitarGain.connect(this.masterGain);
    this.bassGain = ctx.createGain(); this.bassGain.gain.value = 0.45; this.bassGain.connect(this.masterGain);
    this.leadGain = ctx.createGain(); this.leadGain.gain.value = 0.22; this.leadGain.connect(this.masterGain);
    this.drumGain = ctx.createGain(); this.drumGain.gain.value = 0.48; this.drumGain.connect(this.masterGain);
    this.rideGain = ctx.createGain(); this.rideGain.gain.value = 0.22; this.rideGain.connect(this.masterGain);

    // Reverb sends for each instrument
    this.guitarReverb = ctx.createGain(); this.guitarReverb.gain.value = 0.15; this.guitarReverb.connect(this.reverbNode);
    this.bassReverb = ctx.createGain(); this.bassReverb.gain.value = 0.08; this.bassReverb.connect(this.reverbNode);
    this.leadReverb = ctx.createGain(); this.leadReverb.gain.value = 0.35; this.leadReverb.connect(this.reverbNode);
    this.drumReverb = ctx.createGain(); this.drumReverb.gain.value = 0.12; this.drumReverb.connect(this.reverbNode);
    this.rideReverb = ctx.createGain(); this.rideReverb.gain.value = 0.20; this.rideReverb.connect(this.reverbNode);
  },

  _createReverbIR: function(ctx, decay, mix) {
    var sr = ctx.sampleRate;
    var len = sr * decay;
    var buf = ctx.createBuffer(2, len, sr);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        var env = Math.pow(1 - i / len, 1.2) * mix;
        data[i] = (Math.random() * 2 - 1) * env;
        if (i % Math.floor(sr * 0.012) < 4) data[i] *= 1.8;
      }
      // Warm low-pass
      var prev = data[0];
      for (var i = 1; i < len; i++) {
        prev = prev * 0.65 + data[i] * 0.35;
        data[i] = prev;
      }
    }
    this.reverbNode.buffer = buf;
  },

  getStageData: function() {
    if (!lv || !lv.bg) return STAGE_MUSIC.meadow;
    return STAGE_MUSIC[lv.bg] || STAGE_MUSIC.meadow;
  },

  // ====== DISTORTED POWER CHORD GUITAR ======
  playGuitarChord: function(time, dur, freq, distortion) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var dist = distortion || 8;
    var self = this;

    // Two oscillators: root + 5th (power chord)
    [freq, freq * 1.498].forEach(function(f) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, time);
      // Slight pitch bend for aggression
      o.frequency.linearRampToValueAtTime(f * 0.995, time + 0.03);

      // Envelope: palm-mute feel with quick decay
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(0.40, time + 0.005);
      g.gain.setValueAtTime(0.40, time + dur * 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.85);

      // === DISTORTION via wave-shaper ===
      var shaper = ctx.createWaveShaper();
      // Hard clipping for distortion
      function makeDistCurve(amount) {
        var n = 4096, curve = new Float32Array(n);
        for (var i = 0; i < n; i++) {
          var x = (i / n) * 2 - 1;
          curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
        }
        return curve;
      }
      shaper.curve = makeDistCurve(dist);

      // EQ: boost mids, cut lows for clarity
      var filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200;
      filter.Q.value = 0.7;

      o.connect(g);
      g.connect(shaper);
      shaper.connect(filter);
      filter.connect(self.guitarGain);
      filter.connect(self.guitarReverb);

      o.start(time); o.stop(time + dur);
    });
  },

  // ====== PALM-MUTED CHUGS (metal rhythm) ======
  playPalmMute: function(time, freq, palmAmount) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var amount = palmAmount || 0.4;
    var self = this;

    // Short, percussive power chord chunk
    [freq, freq * 1.498].forEach(function(f) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(f, time);
      o.frequency.linearRampToValueAtTime(f * 0.97, time + 0.04);

      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(0.30, time + 0.002);
      g.gain.exponentialRampToValueAtTime(0.001, time + amount);

      var shaper = ctx.createWaveShaper();
      (function() {
        var n = 4096, curve = new Float32Array(n);
        for (var i = 0; i < n; i++) {
          var x = (i / n) * 2 - 1;
          curve[i] = Math.tanh(x * 6) / Math.tanh(6);
        }
        shaper.curve = curve;
      })();

      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;
      filter.Q.value = 3;

      o.connect(g);
      g.connect(shaper);
      shaper.connect(filter);
      filter.connect(self.guitarGain);
      filter.connect(self.guitarReverb);

      o.start(time); o.stop(time + amount + 0.02);
    });
  },

  // ====== ROCK LEAD (distorted solo guitar) ======
  playLead: function(time, dur, freq) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;

    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, time);
    // Vibrato for expression
    o.frequency.linearRampToValueAtTime(freq * 1.008, time + dur * 0.3);
    o.frequency.linearRampToValueAtTime(freq * 0.992, time + dur * 0.7);

    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(0.30, time + 0.005);
    g.gain.setValueAtTime(0.28, time + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.88);

    // Distortion
    var shaper = ctx.createWaveShaper();
    (function() {
      var n = 4096, curve = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        var x = (i / n) * 2 - 1;
        curve[i] = Math.tanh(x * 10) / Math.tanh(10);
      }
      shaper.curve = curve;
    })();

    // Wah-style filter sweep
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);
    filter.frequency.linearRampToValueAtTime(3500, time + dur * 0.3);
    filter.frequency.linearRampToValueAtTime(1000, time + dur * 0.85);
    filter.Q.value = 4;

    o.connect(g);
    g.connect(shaper);
    shaper.connect(filter);
    filter.connect(self.leadGain);
    filter.connect(self.leadReverb);

    // Slapback delay send
    var dSend = ctx.createGain();
    dSend.gain.value = 0.15;
    filter.connect(dSend); dSend.connect(self.delayNode);

    o.start(time); o.stop(time + dur);

    // Sub-octave body
    var o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 0.5, time);
    g2.gain.setValueAtTime(0, time);
    g2.gain.linearRampToValueAtTime(0.08, time + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.5);
    o2.connect(g2); g2.connect(self.leadGain);
    o2.start(time); o2.stop(time + dur);
  },

  // ====== BASS (rock/metal finger-style or picked) ======
  playBass: function(time, dur, freq) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;

    // Layer 1: Picked bass attack (triangle with snap)
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, time);
    // Aggressive pick attack
    o.frequency.linearRampToValueAtTime(freq * 1.02, time + 0.015);
    o.frequency.linearRampToValueAtTime(freq * 0.98, time + 0.06);

    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(0.45, time + 0.003);
    g.gain.setValueAtTime(0.35, time + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.75);

    // Slight distortion for edge
    var shaper = ctx.createWaveShaper();
    (function() {
      var n = 4096, curve = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        var x = (i / n) * 2 - 1;
        curve[i] = Math.tanh(x * 3) / Math.tanh(3);
      }
      shaper.curve = curve;
    })();

    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    filter.Q.value = 1.5;

    o.connect(g);
    g.connect(shaper);
    shaper.connect(filter);
    filter.connect(self.bassGain);
    filter.connect(self.bassReverb);

    o.start(time); o.stop(time + dur);

    // Layer 2: Sub-octave sine for deep thump
    var o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 0.5, time);
    g2.gain.setValueAtTime(0, time);
    g2.gain.linearRampToValueAtTime(0.25, time + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.6);
    o2.connect(g2); g2.connect(self.bassGain);
    o2.start(time); o2.stop(time + dur);
  },

  // ====== DRUMS (Rock/Metal kit) ======

  playKick: function(time) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;

    // Kick drum: punchy with beater attack
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(200, time);
    o.frequency.exponentialRampToValueAtTime(40, time + 0.1);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(0.75, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    o.connect(g); g.connect(self.drumGain);
    g.connect(self.drumReverb);
    o.start(time); o.stop(time + 0.15);

    // Click transient (bass drum beater)
    var bufSize = ctx.sampleRate * 0.003;
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize) * 0.7;
    }
    var n = ctx.createBufferSource(), gg = ctx.createGain();
    n.buffer = buf;
    gg.gain.setValueAtTime(0.30, time);
    gg.gain.exponentialRampToValueAtTime(0.001, time + 0.008);
    n.connect(gg); gg.connect(self.drumGain);
    n.start(time);
  },

  playSnare: function(time) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;

    // Snare: tight crack with body
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(300, time);
    o.frequency.exponentialRampToValueAtTime(80, time + 0.03);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(0.55, time + 0.001);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    o.connect(g); g.connect(self.drumGain);
    if (self.drumReverb) g.connect(self.drumReverb);
    o.start(time); o.stop(time + 0.1);

    // Snare wire rattle (noise)
    var bufSize = ctx.sampleRate * 0.04;
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2) * 0.65;
    }
    var n = ctx.createBufferSource(), g2 = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = buf;
    f.type = 'highpass'; f.frequency.value = 1800;
    g2.gain.setValueAtTime(0.40, time);
    g2.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    n.connect(f); f.connect(g2); g2.connect(self.drumGain);
    n.start(time);
  },

  playHihat: function(time, open) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;
    var len = open ? 0.15 : 0.025;
    var bufSize = ctx.sampleRate * len;
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, open ? 1.5 : 4) * 0.35;
    }
    var n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = buf;
    f.type = 'highpass';
    f.frequency.value = open ? 4000 : 7500;
    f.Q.value = 1;
    g.gain.setValueAtTime(open ? 0.22 : 0.32, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + len);
    n.connect(f); f.connect(g); g.connect(self.drumGain);
    n.start(time);
  },

  playCrash: function(time) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;
    var len = 1.2;
    var bufSize = ctx.sampleRate * len;
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.8) * 0.35;
    }
    var n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = buf;
    f.type = 'highpass'; f.frequency.value = 1500;
    g.gain.setValueAtTime(0.40, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + len * 0.85);
    n.connect(f); f.connect(g); g.connect(self.drumGain);
    if (self.drumReverb) g.connect(self.drumReverb);
    n.start(time);
  },

  playRide: function(time) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;
    var len = 0.35;
    var bufSize = ctx.sampleRate * len;
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 3) * 0.25;
    }
    var n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    n.buffer = buf;
    f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 0.8;
    g.gain.setValueAtTime(0.25, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + len);
    n.connect(f); f.connect(g); g.connect(self.rideGain);
    if (self.rideReverb) g.connect(self.rideReverb);
    n.start(time);
  },

  playTom: function(time, freq) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;

    // Tom: deeper, resonant
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, time);
    o.frequency.exponentialRampToValueAtTime(freq * 0.45, time + 0.08);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(0.35, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    o.connect(g); g.connect(self.drumGain);
    g.connect(self.drumReverb);
    o.start(time); o.stop(time + 0.18);
  },

  playClap: function(time) {
    if (!audioCtx) return;
    var ctx = audioCtx;
    var self = this;
    for (var j = 0; j < 3; j++) {
      var bufSize = ctx.sampleRate * 0.02;
      var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 4) * 0.5;
      }
      var n = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      n.buffer = buf;
      f.type = 'lowpass'; f.frequency.value = 2500;
      g.gain.setValueAtTime(0.4, time + j * 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, time + j * 0.008 + 0.03);
      n.connect(f); f.connect(g); g.connect(self.drumGain);
      n.start(time + j * 0.008);
    }
  },

  // ====== SCHEDULING ======

  scheduleBeat: function(time, beatNum) {
    var sd = this.stageData;
    if (!sd) sd = this.getStageData();

    var sc = sd.scale;
    var beatDur = 60 / this.bpm;
    var bp = sd.bassPattern;
    var lp = sd.leadPattern;
    var fp = sd.fillPattern;
    var chords = sd.chordProgression;
    var roots = sd.powerChordRoots;

    // === ROCK DRUM PATTERN ===
    // Kick: driving rock pattern (1, 3, & of 2, 4)
    if (beatNum % 4 === 0) {
      // Beat 1 — strong kick
      this.playKick(time);
    }
    if (beatNum % 4 === 2) {
      // Beat 3 — kick
      this.playKick(time);
    }
    // Extra kick on "& of 2" and "& of 4" for drive
    if (beatNum % 4 === 1) {
      this.playKick(time + beatDur * 0.5);
    }
    if (beatNum % 4 === 3) {
      this.playKick(time + beatDur * 0.5);
    }

    // Snare: strong backbeat (beats 2 & 4)
    if (beatNum % 4 === 1 || beatNum % 4 === 3) {
      this.playSnare(time);
    }

    // Hi-hat: driving 8th notes
    this.playHihat(time, false);
    var swingAmt = (beatNum % 8 < 3) ? 0.52 : 0.48;
    this.playHihat(time + beatDur * swingAmt, false);

    // Open hi-hat accents
    if (beatNum % 4 === 3) {
      this.playHihat(time + beatDur * 0.75, true);
    }

    // Crash: every 8 beats (strong phrase markers)
    if (beatNum % 8 === 0) {
      this.playCrash(time);
    }

    // Ride cymbal: if stage has ride, play on upbeat of 4
    if (sd.rideCymbal && beatNum % 2 === 1) {
      this.playRide(time + beatDur * 0.65);
    }

    // Tom fills every 16 beats
    if (beatNum % 16 === 14) {
      this.playTom(time, 180);
      this.playTom(time + beatDur * 0.35, 220);
      this.playTom(time + beatDur * 0.7, 260);
      this.playTom(time + beatDur * 1.0, 300);
    }

    // Extra accent every 4 beats
    if (beatNum % 16 === 7) {
      this.playClap(time + beatDur * 0.1);
    }

    // === POWER CHORD RHYTHM GUITAR ===
    var chordIdx = chords[beatNum % chords.length];
    var rootFreq = roots[chordIdx];

    // Chords on strong beats
    if (beatNum % 4 === 0) {
      // Full power chord on beat 1
      this.playGuitarChord(time, beatDur * 2.5, rootFreq, sd.distortion);
    } else if (beatNum % 4 === 2) {
      // Short chord stab on beat 3
      this.playGuitarChord(time, beatDur * 0.6, rootFreq, sd.distortion);
    }

    // Palm-muted chugs on upbeats (metal feel)
    if (beatNum % 4 === 0 || beatNum % 4 === 2) {
      // Chug on the "&"
      this.playPalmMute(time + beatDur * 0.5, rootFreq * 2, sd.palmMute);
      this.playPalmMute(time + beatDur * 0.75, rootFreq * 2, sd.palmMute * 0.7);
    }

    // === BASS (follows guitar root) ===
    var bassIdx = bp[beatNum % bp.length];
    var bassFreq = roots[Math.abs(bassIdx) % roots.length];
    this.playBass(time, beatDur * 0.7, bassFreq);

    // === LEAD GUITAR (melodic fills) ===
    if (beatNum % 2 === 0) {
      var leadIdx = lp[beatNum % lp.length];
      var leadFreq = sc[Math.abs(leadIdx) % sc.length];
      this.playLead(time, beatDur * 0.65, leadFreq);
    }

    // Lead fill on phrase endings
    if (beatNum % 16 === 12) {
      var fillIdx = fp[beatNum % fp.length];
      var fillFreq = sc[Math.abs(fillIdx) % sc.length];
      this.playLead(time + beatDur * 0.05, beatDur * 0.4, fillFreq);
      this.playLead(time + beatDur * 0.5, beatDur * 0.6, fillFreq * 1.5);
    }

    // === PHRASE TRANSITION: gain duck for punch ===
    if (beatNum % 16 === 0 && beatNum > 0 && this.masterGain) {
      var currentGain = this.masterGain.gain.value;
      this.masterGain.gain.setValueAtTime(currentGain, time);
      this.masterGain.gain.linearRampToValueAtTime(currentGain * 0.5, time + 0.08);
      this.masterGain.gain.linearRampToValueAtTime(currentGain, time + 0.3);
    }
  },

  scheduler: function() {
    if (!musicPlaying || !audioCtx) return;
    var lookAhead = 0.15;
    while (this.nextBeatTime < audioCtx.currentTime + lookAhead) {
      this.scheduleBeat(this.nextBeatTime, this.beat);
      this.nextBeatTime += 60 / this.bpm;
      this.beat++;
    }
  },

  start: function() {
    if (!audioCtx || musicPlaying) return;
    if (!this.masterGain) this.init();
    musicPlaying = true;
    this.beat = 0;
    this.chordIndex = 0;
    this.stageData = this.getStageData();
    this.bpm = (this.stageData && this.stageData.bpm) || 150;
    this.nextBeatTime = audioCtx.currentTime + 0.1;

    var self = this;
    this.schedulerTimer = setInterval(function() { self.scheduler(); }, 50);

    // Fade in
    var ctx = audioCtx;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.5);
    }
  },

  stop: function() {
    musicPlaying = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.masterGain && audioCtx) {
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, audioCtx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
    }
  },

  updateStage: function() {
    this.stageData = this.getStageData();
    this.bpm = (this.stageData && this.stageData.bpm) || 150;
    if (this.stageData && this.reverbSend) {
      this.reverbSend.gain.value = this.stageData.reverbMix || 0.30;
    }
  }
};

// ========== SOUND EFFECTS (rock/metal style) ==========
function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function sfx(t, vol) {
  if (!audioCtx) return;
  try {
    var v = vol || 1;
    var now = audioCtx.currentTime;

    function makeOsc(type, freq, dur, attack, volPeak, decay) {
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type;
      o.frequency.value = freq + (Math.random() - 0.5) * freq * 0.06;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(volPeak * v, now + attack);
      g.gain.exponentialRampToValueAtTime(0.001, now + decay);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + decay);
    }

    function makeNoise(dur, volPeak, highpassFreq) {
      var bufSize = audioCtx.sampleRate * dur;
      var buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 3) * volPeak * v;
      }
      var n = audioCtx.createBufferSource(), g = audioCtx.createGain();
      n.buffer = buf;
      g.gain.setValueAtTime(volPeak * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      if (highpassFreq) {
        var f = audioCtx.createBiquadFilter();
        f.type = 'highpass'; f.frequency.value = highpassFreq;
        n.connect(f); f.connect(g);
      } else {
        n.connect(g);
      }
      g.connect(audioCtx.destination);
      n.start(now);
    }

    // Distortion shaper for rock SFX
    function makeDistortion(amount) {
      var n = 2048, curve = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        var x = (i / n) * 2 - 1;
        curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
      }
      return curve;
    }

    if (t === 'sht') {
      // Guitar-like sting
      makeOsc('square', 1200, 0.01, 0.001, 0.08, 0.01);
      makeOsc('sawtooth', 800, 0.02, 0.001, 0.06, 0.02);
      makeNoise(0.008, 0.05, 5000);
    } else if (t === 'hit') {
      // Impact hit
      makeOsc('sawtooth', 250, 0.04, 0.002, 0.10, 0.04);
      makeOsc('square', 100, 0.05, 0.002, 0.06, 0.05);
      makeNoise(0.03, 0.06, 2000);
    } else if (t === 'hurt') {
      // Pain — distorted low growl
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(80, now);
      o.frequency.exponentialRampToValueAtTime(30, now + 0.08);
      g.gain.setValueAtTime(0.12 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      var shaper = audioCtx.createWaveShaper();
      shaper.curve = makeDistortion(8);
      o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.08);
      makeNoise(0.04, 0.08, 800);
    } else if (t === 'pol') {
      // Bright chime for pollen
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1000, now);
      o.frequency.exponentialRampToValueAtTime(1600, now + 0.05);
      g.gain.setValueAtTime(0.06 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.08);
    } else if (t === 'deliver') {
      // Triumphant power chord sequence
      [330, 440, 550, 660, 880].forEach(function(f, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.08 * v, now + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
        var shaper = audioCtx.createWaveShaper();
        shaper.curve = makeDistortion(5);
        o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.25);
      });
    } else if (t === 'hand') {
      // Menacing low rumble + screech
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 55;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.15 * v, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      var shaper = audioCtx.createWaveShaper();
      shaper.curve = makeDistortion(10);
      o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.5);
      // Screeching metallic overlay
      var o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
      o2.type = 'square';
      o2.frequency.setValueAtTime(200, now);
      o2.frequency.exponentialRampToValueAtTime(40, now + 0.45);
      g2.gain.setValueAtTime(0.08 * v, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      o2.connect(g2); g2.connect(audioCtx.destination);
      o2.start(now); o2.stop(now + 0.45);
    } else if (t === 'levelup') {
      // Ascending power riff
      var notes = [440, 554, 659, 880];
      notes.forEach(function(f, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.08 * v, now + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.18);
        var shaper = audioCtx.createWaveShaper();
        shaper.curve = makeDistortion(6);
        o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.18);
      });
    } else if (t === 'wave') {
      // Aggressive down-stroke
      makeOsc('sawtooth', 500, 0.1, 0.002, 0.10, 0.1);
      makeOsc('square', 800, 0.08, 0.005, 0.06, 0.08);
      makeNoise(0.06, 0.06, 3000);
    } else if (t === 'laser') {
      // Sci-fi laser with distortion edge
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(1500, now);
      o.frequency.linearRampToValueAtTime(600, now + 0.08);
      g.gain.setValueAtTime(0.05 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      var shaper = audioCtx.createWaveShaper();
      shaper.curve = makeDistortion(4);
      o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.08);
    } else if (t === 'missile') {
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(400, now);
      o.frequency.linearRampToValueAtTime(800, now + 0.06);
      g.gain.setValueAtTime(0.06 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.1);
    } else if (t === 'shield') {
      // Protective ring mod
      makeOsc('sine', 550, 0.15, 0.01, 0.05 * v, 0.15);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(900, now);
      o.frequency.linearRampToValueAtTime(1400, now + 0.1);
      g.gain.setValueAtTime(0.04 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.12);
    } else if (t === 'explode') {
      // Huge distorted blast
      makeOsc('sawtooth', 100, 0.25, 0.002, 0.12 * v, 0.25);
      makeOsc('square', 60, 0.2, 0.002, 0.08 * v, 0.2);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(60, now);
      o.frequency.exponentialRampToValueAtTime(15, now + 0.3);
      g.gain.setValueAtTime(0.08 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      var shaper = audioCtx.createWaveShaper();
      shaper.curve = makeDistortion(15);
      o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.3);
      makeNoise(0.18, 0.12 * v, 800);
    } else if (t === 'chime') {
      // Correct puzzle step — bright ascending bell
      makeOsc('sine', 880, 0.15, 0.005, 0.06 * v, 0.15);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(1320, now);
      o.frequency.linearRampToValueAtTime(1760, now + 0.08);
      g.gain.setValueAtTime(0.04 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.12);
      makeOsc('triangle', 1760, 0.12, 0.01, 0.03 * v, 0.12);
    } else if (t === 'wrong') {
      // Wrong puzzle step — descending buzz
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(300, now);
      o.frequency.exponentialRampToValueAtTime(80, now + 0.2);
      g.gain.setValueAtTime(0.08 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      var shaper = audioCtx.createWaveShaper();
      shaper.curve = makeDistortion(5);
      o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.2);
      makeNoise(0.08, 0.06 * v, 2000);
    } else if (t === 'puzzle') {
      // Puzzle solved — triumphant fanfare
      var fanfare = [523, 659, 784, 1047];
      fanfare.forEach(function(f, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.1);
        g.gain.linearRampToValueAtTime(0.10 * v, now + i * 0.1 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);
        var shaper = audioCtx.createWaveShaper();
        shaper.curve = makeDistortion(4);
        o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.1); o.stop(now + i * 0.1 + 0.25);
      });
    } else if (t === 'energy') {
      // Energy low warning — pulsing alarm
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(440, now);
      o.frequency.setValueAtTime(550, now + 0.1);
      o.frequency.setValueAtTime(440, now + 0.2);
      g.gain.setValueAtTime(0.06 * v, now);
      g.gain.setValueAtTime(0.12 * v, now + 0.1);
      g.gain.setValueAtTime(0.06 * v, now + 0.2);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + 0.35);
    } else if (t === 'intro') {
      // Epic rock intro riff
      var introNotes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      introNotes.forEach(function(f, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.10 * v, now + i * 0.08 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
        var shaper = audioCtx.createWaveShaper();
        shaper.curve = makeDistortion(5);
        o.connect(shaper); shaper.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.35);
      });
    }
  } catch (e) { /* audio sfx error */ }
}
