// Wake Up, Pip! — original score, instruments and Foley. No samples to fetch.
// Everything runs on the audio clock. Only unlock() needs a user gesture.
function createPipAudio(doorReturnAt) {
  let ac, master, musicBus, fxBus, accompaniment, lead, accents, duck;
  let timer, paused = false, muted = false, music = .75, effects = .85;
  let level = 1, mode = 'title', score, origin, cursor, pass;
  let teeth = 0, drums = 0, drops = 0, breaths = 0, cueName, answeringUntil = 0;
  let seed = 0x7eaa9371;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const vary = spread => 1 + spread * (2 * random() - 1);
  const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  const samples = new Map(), waves = new Map(), playing = new Set(), last = new Map();
  const wakes = new Set(['tickle', 'light', 'scent', 'breeze', 'cold']);
  const quietTime = { roll: .12, fan: .36, water: .095, snore: .42, puff: .24,
    gear: .09, click: .056, pick: .055, turn: .065, cuckoo: .44, opening: 1, ending: 1 };

  function bus(target, value = 1) {
    const node = ac.createGain();
    node.gain.value = value;
    node.connect(target);
    return node;
  }
  function ease(node, value, seconds = .018) {
    const param = node.gain;
    param.cancelAndHoldAtTime(ac.currentTime);
    param.setTargetAtTime(value, ac.currentTime, seconds);
  }
  function unlock() {
    if (!ac) {
      if (!globalThis.AudioContext) return;
      try { ac = new AudioContext({ latencyHint: 'interactive' }); } catch { return; }
      // Short, dark early reflections inside the wooden case. No feedback loop.
      const ceiling = ac.createWaveShaper();
      ceiling.curve = Float32Array.from({ length: 2049 }, (_, i) =>
        .91 * Math.tanh(1.86 * (i / 1024 - 1)));
      ceiling.connect(ac.destination);
      master = bus(ceiling, muted ? 0 : 1);
      const dry = bus(master);
      const felt = ac.createBiquadFilter();
      felt.frequency.value = 3200;
      dry.connect(felt);
      for (const [seconds, volume, pan] of [[.031, .105, -.6], [.054, .081, .65], [.116, .042, -.1]]) {
        const delay = ac.createDelay(.15), stereo = ac.createStereoPanner();
        delay.delayTime.value = seconds;
        stereo.pan.value = pan;
        felt.connect(delay).connect(stereo).connect(bus(master, volume));
      }
      fxBus = bus(dry, effects);
      musicBus = bus(dry, music);
      accents = bus(musicBus);
      duck = bus(musicBus);
      accompaniment = bus(duck);
      lead = bus(duck);
      arrange();
      startScore();
    }
    if (!paused && ac.state !== 'running') ac.resume().catch(() => {});
    if (!paused && timer == null) timer = setInterval(schedule, 55);
  }

  // A voice owns its envelope, so an interrupted flourish can fade without
  // cutting off the next machine or changing the phase of a held chord.
  function release(voice, now) {
    if (!playing.delete(voice)) return;
    if (voice.at > now) {
      voice.src.stop(now);
    } else {
      voice.gain.cancelAndHoldAtTime(now);
      voice.gain.linearRampToValueAtTime(0, now + .014);
      voice.src.stop(now + .016);
    }
  }
  function play(out, src, at, duration, volume, pan, attack, tail, filter, contour) {
    const now = ac.currentTime;
    if (at + duration <= now || volume <= 0) return;
    const musicNote = out === lead || out === accompaniment;
    // Keep an errant contact storm from silencing a voice or a whole bar.
    if (playing.size >= 96) {
      const oldest = [...playing].find(v => !v.musicNote && v.at <= now);
      if (oldest) release(oldest, now);
      else if (!musicNote) return;
    }
    const env = ac.createGain(), stereo = ac.createStereoPanner(), gain = env.gain;
    stereo.pan.value = clamp(pan, -.93, .93);
    (filter ? src.connect(filter) : src).connect(env).connect(stereo).connect(out);
    if (contour) {
      gain.setValueCurveAtTime(contour, at, duration);
    } else {
      gain.setValueAtTime(0, at);
      gain.linearRampToValueAtTime(volume, at + duration * attack);
      gain.setValueAtTime(volume, at + duration * (1 - tail));
      gain.linearRampToValueAtTime(0, at + duration);
    }
    const voice = { src, gain, at, musicNote, cue: musicNote ? null : cueName };
    playing.add(voice);
    src.onended = () => playing.delete(voice);
    src.start(at);
    src.stop(at + duration);
  }

  // Modal strikes. Each partial has its own ratio, weight and decay in seconds.
  // Bake one small mono kernel per material. Play it faster for smaller objects.
  const bodies = {
    oak: [350, .38, [1, 1, .077], [2.78, .43, .033], [4.93, .26, .019], [6.13, .12, .011]],
    peg: [700, .19, [1, 1, .032], [2.31, .55, .013], [4.52, .23, .008]],
    china: [865, 1.1, [1, 1, .21], [1.009, .44, .145], [2.69, .26, .063], [4.26, .12, .041]],
    brass: [540, 1.32, [1, 1, .29], [1.47, .21, .22], [2.08, .37, .1], [3.71, .15, .076]],
    gut: [440, 1.48, [1, .88, .29], [1.004, .41, .32], [2, .38, .16], [3.008, .17, .11], [4, .078, .067]],
    bass: [110, 1.8, [1, .95, .4], [2, .68, .21], [3, .32, .14], [4, .18, .082], [6, .06, .05]],
    felt: [330, 1.76, [1, 1, .35], [2.002, .32, .28], [3.01, .13, .19], [5.06, .056, .085]],
    // Undercut wooden bars. The bright mallet contact fades before the warm pipe below it.
    marimba: [493.88, 1.3, [1, 1, .245], [1.006, .19, .145], [3.99, .32, .048],
      [9.18, .083, .016], [2.01, .105, .078]],
  };
  function sample(name) {
    if (samples.has(name)) return samples.get(name);
    const rate = 32000, [root, length, ...partials] = bodies[name] || [1, 1.8];
    const buffer = ac.createBuffer(1, Math.ceil(length * rate), rate);
    const data = buffer.getChannelData(0);
    if (name === 'air') {
      for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    } else {
      // Damped sinusoid by recurrence, with a short rounded attack.
      for (const [ratio, weight, decay] of partials) {
        const phase = 2 * Math.PI * root * ratio / rate, r = Math.exp(-1 / (rate * decay));
        const a = 2 * r * Math.cos(phase), b = -r * r;
        let x = 0, y = -weight * Math.sin(phase) / r;
        for (let i = 0; i < data.length; i++) {
          data[i] += x;
          const next = a * x + b * y;
          y = x;
          x = next;
        }
      }
      for (let i = 0; i < 80; i++) data[i] *= 1 - Math.exp(-i / 19);
    }
    samples.set(name, buffer);
    return buffer;
  }
  function strike(out, at, name, f, volume, pan, maxLength = 3) {
    const src = ac.createBufferSource();
    src.buffer = sample(name);
    const rate = f / bodies[name][0];
    src.playbackRate.value = rate;
    play(out, src, at, Math.min(maxLength, src.buffer.duration / rate), volume, pan, .001, .24);
  }
  function air(out, at, d, f, end, volume, pan, attack = .4, q = 1.15) {
    const src = ac.createBufferSource(), filter = ac.createBiquadFilter();
    src.buffer = sample('air');
    src.playbackRate.value = vary(.09);
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(f, at);
    filter.frequency.exponentialRampToValueAtTime(end, at + d);
    // Keep a low rasp and a high breath comparable at the same strength.
    play(out, src, at, d, volume * Math.sqrt(32000 * q / Math.sqrt(f * end)),
      pan, attack, .99 - attack, filter);
  }
  const colors = {
    ocarina: [1, .068, .031, .009],
    clarinet: [1, .052, .33, .028, .092, .01, .027],
    reed: [1, .18, .29, .065, .077, .03, .014],
    bellows: [1, .38, .17, .08, .04],
    koo: [1, .115, .043],
    squeal: [1, .42, .37, .15, .088, .031],
    ah: [.83, .55, .74, .26, .12, .092, .041],
    oo: [1, .56, .19, .056, .04],
    nose: [.64, .77, .44, .12, .33, .23, .078, .057],
    skin: [1, .19, .057],
  };
  // Pitch and amplitude curves in normalized time, including glottal flutter.
  function sing(out, at, d, color, frequency, volume, pan, shape) {
    if (!waves.has(color)) {
      const imaginary = Float32Array.from([0, ...colors[color]]);
      waves.set(color, ac.createPeriodicWave(new Float32Array(imaginary.length), imaginary));
    }
    const src = ac.createOscillator(), n = Math.ceil(240 * d) + 12;
    src.setPeriodicWave(waves.get(color));
    const pitch = new Float32Array(n), contour = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      pitch[i] = frequency(u, u * d);
      contour[i] = volume * (shape ? shape(u, u * d) : Math.sin(Math.PI * u) ** 1.25);
    }
    contour[0] = contour[n - 1] = 0;
    src.frequency.setValueCurveAtTime(pitch, at, d);
    play(out, src, at, d, volume, pan, 0, 0, null, contour);
  }

  // "Pip, Pip, Up!" Each line holds bass, close voicing and pairs of pulse
  // and MIDI key. The falling third, repeated note and skip back up are
  // stretched into a waltz in the tower and swung in C in the kitchen.
  const workshop = [
    [43, 59, 62, 67, 0, 71, 1, 67, 2, 67, 3, 74, 5, 71],
    [38, 57, 62, 66, 0, 69, 2, 66, 3, 62],
    [40, 59, 64, 67, 0, 71, 1, 67, 2, 67, 3, 76, 5, 74],
    [36, 55, 60, 64, 0, 72, 2, 71, 3, 67],
    [45, 60, 64, 67, 0, 69, 2, 64, 3, 69, 4, 71, 5, 72],
    [38, 60, 62, 66, 0, 74, 2, 72, 3, 69],
    [43, 59, 62, 67, 0, 71, 1, 67, 2, 67, 3, 74, 4, 71, 5, 69],
    [43, 55, 59, 62, 0, 67],
    [40, 55, 59, 64, 0, 67, 3, 71, 4.5, 74],
    [35, 54, 59, 62, 1, 78, 3, 74],
    [36, 55, 60, 64, 0, 76, 2, 74, 3, 72, 5, 71],
    [43, 55, 59, 62, 0, 69, 1, 71, 3, 67],
    [45, 55, 60, 64, 0, 72, 1, 69, 2, 69, 3, 76, 5, 72],
    [38, 57, 60, 66, 0, 74, 2, 72, 3, 69, 5, 66],
    [43, 55, 59, 62, 0, 67, 1, 69, 2, 71, 3, 74, 5, 71],
    [43, 55, 59, 64, 0, 67],
  ];
  const kitchen = [
    [36, 55, 60, 64, 0, 76, 2, 72, 3, 72, 6, 79, 8, 76, 9, 72],
    [45, 55, 61, 64, 0, 73, 2, 69, 3, 69, 6, 76],
    [38, 57, 60, 65, 0, 77, 2, 74, 3, 74, 6, 69, 8, 72, 9, 74],
    [43, 53, 59, 62, 0, 71, 2, 69, 3, 67],
    [40, 55, 59, 64, 2, 71, 3, 74, 6, 79, 9, 76],
    [45, 55, 60, 64, 0, 72, 5, 71, 6, 69],
    [38, 53, 57, 60, 2, 65, 3, 69, 5, 72, 8, 74],
    [43, 53, 59, 62, 0, 71, 3, 67, 11, 68],
    [41, 57, 60, 64, 0, 69, 5, 72, 6, 76, 9, 77],
    [42, 57, 60, 63, 2, 75, 3, 72, 8, 69],
    [43, 55, 59, 64, 0, 67, 3, 72, 6, 76, 8, 74],
    [45, 55, 61, 64, 0, 73, 6, 69],
    [38, 53, 57, 60, 0, 65, 2, 69, 5, 72, 6, 77],
    [43, 53, 59, 62, 0, 74, 3, 71, 6, 67, 11, 71],
    [36, 55, 60, 64, 0, 72, 5, 76, 6, 72],
    [43, 57, 60, 62, 8, 67, 9, 69, 11, 71],
  ];
  const tower = [
    [43, 55, 59, 62, 0, 71, 2, 67, 3, 67, 4, 74],
    [42, 54, 57, 62, 0, 69, 2, 66, 4, 62],
    [40, 55, 59, 64, 0, 71, 2, 67, 3, 67, 4, 76],
    [36, 55, 60, 64, 0, 72, 2, 71, 4, 67],
    [45, 57, 60, 64, 0, 69, 4, 71],
    [38, 54, 60, 62, 0, 72, 3, 69],
    [43, 55, 59, 62, 0, 67],
    [35, 54, 59, 62, 4, 66],
    [36, 55, 60, 64, 0, 67, 2, 72, 4, 76],
    [38, 54, 57, 62, 0, 74, 4, 69],
    [35, 54, 59, 62, 0, 71, 3, 74],
    [40, 55, 59, 64, 0, 79, 3, 76],
    [45, 55, 60, 64, 1, 72, 3, 69, 5, 67],
    [38, 54, 60, 62, 0, 66, 2, 69, 4, 72],
    [43, 55, 59, 62, 0, 71, 3, 67],
    [43, 55, 59, 64],
  ];
  function room() {
    return ['title', 'dial', 'ending'].includes(mode) ? mode : ['workshop', 'kitchen', 'tower'][Math.floor((level - 1) / 4)];
  }
  function arrange() {
    const running = mode === 'run', won = mode === 'won';
    ease(accompaniment, running ? .57 : won ? .7 : 1, .085);
    ease(lead, running ? .23 : won ? .64 : 1, .092);
  }
  function hush(depth, seconds) {
    ease(duck, depth, .024);
    duck.gain.setTargetAtTime(1, ac.currentTime + seconds, .19);
  }
  function startScore() {
    for (const voice of playing) if (voice.musicNote) release(voice, ac.currentTime);
    const key = room(), cooking = key === 'kitchen', high = key === 'tower';
    const rows = cooking ? kitchen : high ? tower : workshop;
    const pulses = cooking ? 12 : 6;
    const pulse = { workshop: .234, kitchen: .18, tower: .30, title: .245, dial: .221, ending: .26 }[key];
    const events = [];
    rows.forEach(([root, a, b, c, ...tune], bar) => {
      const add = (beat, instrument, note, volume, pan, length = 2, front = false, variation = 0) => {
        events.push({ time: (bar * pulses + beat) * pulse, instrument, note, volume, pan, length, front, variation, bar });
      };
      const lastBar = bar % 8 === 7;
      add(0, 'bass', root, cooking ? .095 : .072, -.1, cooking ? .53 : 1.45);
      if (cooking) {
        // The spoon skips the downbeat. Bass leads into the next root from below.
        add(3.13, 'felt', b, .049, -.32, .23);
        add(3.18, 'gut', c, .033, -.15, .24);
        add(5.96, 'bass', root + (bar === 9 ? 6 : 7), .071, .09, .54);
        if (!lastBar) {
          add(8.15, 'felt', a, .043, -.42, .29);
          add(8.21, 'gut', c, .033, -.17, .24);
          add(11, 'bass', rows[(bar + 1) % rows.length][0] - 1, .051, -.12, .23, false, 1);
          add(2.53, 'brush', 0, .009, .4, .31);
          add(8.47, 'brush', 0, .006, .29, .33);
        }
        if (bar % 4 === 1) add(9, 'china', c + 12, .022, .48, .34, true);
        if (bar === 3 || bar === 11) {
          add(8, 'marimba', b, .053, -.34, .27, true);
          add(9, 'marimba', c, .064, -.29, .41, true);
        }
      } else if (high) {
        add(0, 'bellows', a - 12, .039, -.38, pulse * 6.36);
        add(.31, 'bellows', b, .029, .37, pulse * 6.14);
        if (!lastBar) {
          add(2.05, 'felt', c, .043, -.24);
          add(4.10, 'gut', a, .041, .22, .39);
        }
        add(4.09, 'gut', b + 12, .03, .44, .99, true, 1);
        if (bar % 4 === 0) add(.03, 'brass', c, .026, .18, 1.28);
      } else {
        const dial = key === 'dial';
        add(.92, 'gut', a, .041, -.4);
        add(2.03, dial ? 'china' : 'gut', b, dial ? .021 : .034, .33);
        if (!lastBar) {
          add(3.06, 'bass', root + 12, .048, -.16, .29);
          add(4.07, 'gut', c, .037, -.35);
          if (!dial && bar % 2 === 0) add(5.1, 'peg', b + 12, .018, .41, .062);
        }
        if (key === 'ending' || key === 'title') add(.05, 'bellows', a, .043, .22, pulse * 5.94);
        if (key === 'ending') add(3.1, 'china', c + 12, .036, .49, .49);
        if (bar === 1 || bar === 3 || bar === 5 || lastBar) {
          // A little two-note reply in the space left by the tune.
          add(lastBar ? 3 : 4.12, 'marimba', c, .057, .32, .32, true);
          add(5.04, 'marimba', a, .047, .3, .26, true);
        }
      }
      for (let i = 0; i < tune.length; i += 2) {
        const beat = tune[i], note = tune[i + 1], span = (tune[i + 2] ?? pulses) - beat;
        const answer = bar % 4 === 1 || bar % 4 === 3;
        const voice = key === 'ending' ? 'felt' : key === 'dial' ? 'marimba'
          : high ? (answer ? 'reed' : 'ocarina')
          : cooking ? (answer ? 'clarinet' : 'marimba')
          : (answer ? 'marimba' : 'ocarina');
        const volume = (i === 0 ? .085 : beat % 3 === 0 ? .078 : .065);
        const duration = Math.min(1.16, pulse * (span > 3 ? 3.45 : span * .9));
        add(beat + .04, voice, note, volume, answer ? .18 : -.12, duration, true);
        if (i === 0 && !answer) add(.08 + beat, 'gut', note - 12, .039, .15, .55, true, 2);
      }
    });
    score = { events: events.sort((a, b) => a.time - b.time), length: pulse * pulses * rows.length };
    origin = ac.currentTime + (key === 'ending' ? 2.85 : .012);
    cursor = pass = 0;
    schedule();
  }
  function schedule() {
    if (paused) return;
    const now = ac.currentTime;
    // Skip stale events after throttling. Never replay a queue of missed bars.
    if (now - origin >= score.length) {
      const skip = Math.floor((now - origin) / score.length);
      pass += skip;
      origin += skip * score.length;
      cursor = 0;
    }
    while (origin + score.events[cursor].time < now + .23) {
      const event = score.events[cursor++], at = origin + event.time;
      const { front, bar, instrument, note, volume, pan, length, variation } = event;
      const verse = (pass + (level - 1) % 4) % 4;
      const rest = front && verse === 2 && bar >= 8 && bar <= 9;
      if (at >= now - .024 && !rest && (!variation || (variation === 1 ? verse % 2 : verse >= 2))) {
        const out = front ? lead : accompaniment, f = hz(note);
        const t = Math.max(now, at), v = volume * (bar % 8 === 7 ? .79 : 1);
        // Trade the melody between players on repeat listens. The second
        // half of the third pass leaves two bars for just the backing band.
        const patch = verse === 1 && instrument === 'ocarina' ? 'clarinet'
          : verse === 2 && instrument === 'marimba' ? 'felt'
          : verse === 3 && instrument === 'ocarina' ? 'gut'
          : verse === 3 && instrument === 'marimba' ? 'ocarina' : instrument;
        if (patch === 'brush') air(out, t, length, 2100, 850, v, pan);
        else if (patch === 'ocarina' || patch === 'clarinet') {
          const flute = patch === 'ocarina';
          // Tongue each note, then let the pitch settle. Vibrato only on held notes.
          sing(out, t, length, patch, (u, s) => f * (1 - (flute ? .024 : .012) * Math.exp(-s * 39)
            + .0038 * Math.sin(s * 32) * clamp((s - .18) * 4)),
            v * (flute ? .76 : .82), pan,
            (u, s) => (1 - Math.exp(-s * 74)) * (1 - u ** 4) * (.79 + .21 * Math.exp(-s * 12)));
          if (flute) air(out, t, Math.min(.13, length * .5), 1700, 1000, .003, pan, .21);
        } else if (patch === 'reed' || patch === 'bellows') {
          sing(out, t, length, patch, (u, s) => f * (1 - .014 * Math.exp(-s * 24)
            + .0036 * Math.sin(s * 31 + note) * u), v * (front ? .73 : 1), pan, u => Math.sin(Math.PI * u ** .8) ** .68);
          if (front) air(out, t, length * .64, 1600, 850, .004, pan, .18);
        } else {
          strike(out, t, patch, f, v, pan, length);
        }
      }
      if (cursor === score.events.length) {
        origin += score.length;
        cursor = 0;
        pass++;
      }
    }
  }

  function cue(name, pan = 0, strength = 1) {
    if (!ac || paused) return;
    const now = ac.currentTime;
    // End the hinge at contact even if speed or mute changed during travel.
    if (name === 'doorLand' || name === 'doorEnd' || wakes.has(name)) {
      for (const voice of playing) if (voice.cue === 'doorSlide') release(voice, now);
    }
    if (name === 'doorEnd' || muted || strength <= 0) return;
    if (name === 'cuckoo' && now < answeringUntil) return;
    if (now - (last.get(name) ?? -Infinity) < (quietTime[name] ?? .033)) return;
    cueName = name;
    last.set(name, now);
    const t = now + .004, p = .76 * clamp(pan, -1, 1);
    const force = clamp(strength, .05, 1.65), gain = Math.sqrt(force);
    const brightness = vary(.043) * (.8 + .2 * force);
    const kitchenRoom = level >= 5 && level <= 8;

    function hit(s, material, f, v, length = .45, x = p) {
      strike(fxBus, t + s, material, f * brightness, v * gain, x, length);
    }
    function wind(s, d, f, end, v, x = p, rise = .37, q = 1.18) {
      air(fxBus, t + s, d, f, end, v * gain, x, rise, q);
    }
    function vowel(s, d, color, curve, v, x = p, envelope) {
      sing(fxBus, t + s, d, color, curve, v * gain, x, envelope);
    }
    function bend(s, d, from, to, v, x = p, color = 'skin') {
      vowel(s, d, color, u => to + (from - to) * Math.exp(-5.3 * u), v, x,
        u => (1 - Math.exp(-128 * u)) * Math.exp(-4.75 * u));
    }
    function note(s, key, v, length = .87, patch = 'gut', x = p * .3) {
      strike(accents, t + s, patch, hz(key), v * gain, x, length);
    }
    function glow(s, keys, spacing = .103, duration = .96) {
      keys.forEach((key, i) => {
        const f = hz(key);
        sing(accents, t + s + i * spacing, duration, 'bellows',
          (u, a) => f * (1 + .003 * Math.sin(25 * a + i)), .059 * gain, -.3 + .2 * i);
        note(s + i * spacing, key, .046, duration, 'felt', -.32 + .22 * i);
      });
    }
    function tap(s, f = 550, v = .13, x = p) {
      hit(s, 'peg', f, v, .107, x);
      wind(s, .043, 2800, 1300, .13 * v, x, .065);
    }
    function cloth(s, d, v = .027, x = p) {
      wind(s, d, 415, 1360, v, x, .66);
      wind(s + .05 * d, d * .95, 2350, 950, v * .55, x, .38);
    }
    function creak(s, d, from, to, x = p) {
      vowel(s, d, 'squeal', (u, a) => (from + (to - from) * u ** .64) * (1 + .036 * Math.sin(a * 103)),
        .072, x, (u, a) => Math.sin(Math.PI * u) * (.7 + .28 * Math.sin(a * 159)));
      wind(s, d, 750, 470, .013, x);
    }
    function plip(s, f, v = .13, x = p) {
      bend(s, .134, f * .43, f * 1.09, v, x);
      bend(s + .014, .093, f * .77, f * 1.74, v * .45, x);
      wind(s, .064, 2100, 1150, .16 * v, x, .08);
    }
    function flick(s, f) {
      wind(s, .088, 1250, 2950, .024, p, .26);
      bend(s + .013, .108, f * .72, f, .076);
    }
    function sniff(s, d) {
      wind(s, d, 680, 2140, .044, p, .76);
      wind(s + d * .17, d * .81, 3370, 1470, .023, p, .73);
      vowel(s, d, 'nose', u => 198 + 124 * u, .059);
    }
    function bird(s, x, soft = false, v = .127) {
      [83, 79].forEach((key, i) => {
        const start = s + .297 * i, d = i ? .342 : .226, f = hz(key) * (soft ? .5 : 1);
        vowel(start, d, soft ? 'oo' : 'koo', (u, a) =>
          f * (1 - .108 * Math.exp(-66 * a) - .038 * u ** 5 + .0038 * Math.sin(35 * a)),
          soft ? .106 : v, x, u => Math.sin(Math.PI * u ** .67) ** .79);
        wind(start, d, 1870, 1180, soft ? .005 : .012, x, .23);
      });
    }
    function snore(s, x, scale, d, v) {
      const rate = vary(.08) * 21;
      vowel(s, d, 'nose', (u, a) =>
        scale * (1 - .096 * Math.exp(-28 * a) + .077 * Math.sin(3.43 * u) - .043 * u ** 4)
          + 3.2 * Math.sin(rate * 6.28 * a), v, x,
        (u, a) => Math.sin(Math.PI * u) ** 1.4 * (.68 + .32 * Math.sin(rate * 6.28 * a)));
      wind(s, d, 438, 758, .16 * v, x, .51);
      wind(s + d * .5, d * .5, 1476, 625, .082 * v, x, .21);
    }
    function flutter(s, x, count) {
      for (let i = 0; i < count; i++) {
        const beat = s + i * .039 + i * i * .0035, v = 1 - .8 * i / count;
        hit(beat, 'oak', 392 + 56 * (i % 4), .068 * v, .055, x);
        wind(beat, .063, 1230, 2240, .012 * v, x);
      }
    }
    function snap(s, x) {
      cloth(s, .21, .021, x);
      tap(s + .13, 747, .069, x);
    }
    if (wakes.has(name)) {
      hush(.018, 1.98);
      answeringUntil = t + 2.4;
      if (level !== 4 && level !== 11) bird(1.67, .5, false, .09);
    }
    // At double speed the next hit can arrive before a roll has died away.
    // Keep that hit, and clear the sleep voice the instant Pip wakes.
    if (wakes.has(name) || ['drum', 'catch', 'lever', 'toast', 'drop'].includes(name)) {
      for (const voice of playing) {
        if (voice.cue === 'roll' || (wakes.has(name) && ['snore', 'puff'].includes(voice.cue))) release(voice, now);
      }
    }
    switch (name) {
      case 'pick':
        hit(0, 'oak', 452, .113, .143);
        bend(.018, .096, 437, 734, .076);
        break;
      case 'place':
        hit(0, 'oak', 284, .166, .194);
        tap(.006, 851 * vary(.056), .117);
        hit(.039, 'oak', 573 * vary(.043), .096, .13);
        break;
      case 'turn':
        tap(0, 518, .078);
        creak(.003, .099, 352, 494);
        tap(.088, 815, .11);
        break;
      case 'undo':
        tap(0, 773, .091);
        hit(.052, 'oak', 389, .128, .15);
        break;
      case 'run':
        hit(0, 'oak', 381, .135);
        tap(.066, 583, .119);
        wind(.035, .186, 1240, 630, .016);
        break;
      case 'drop':
        if (force < .6) {
          hit(0, 'oak', 197, .186);
          hit(.1, 'oak', 244, .079);
          break;
        }
        tap(0, 631, .071);
        wind(.008, .238, 1290, 565, .018);
        bend(.018, .27, 562, 302, .053);
        break;
      case 'roll': {
        if (level === 7 || (level === 8 && force < .55)) {
          const f = p < -.29 ? 840 : 1150;
          wind(0, .36, f, f * 1.62, .019);
          for (let j = 0; j < 5; j++) plip(.003 + .067 * j, f * vary(.11), .034);
          break;
        }
        const orange = level === 8, d = clamp(1.18 / gain, .72, 1.44);
        const f = orange ? 169 : 212 * vary(.094);
        hit(0, 'oak', f * 1.65, orange ? .126 : .168, .18);
        wind(.003, d, f * 1.85, f * 3.18, orange ? .022 : .017);
        for (let j = 0; j < 18; j++) {
          const u = Math.sqrt((j + .28) / 18);
          hit(u * d, 'oak', f * (1 + .27 * u) * vary(.078), (.025 + .016 * u) * vary(.21), .073, p + .23 * u);
        }
        break;
      }
      case 'drum': {
        const ratio = level === 4 && ++drums % 2 === 0 ? 1.5 : 1;
        bend(0, .545, 263 * ratio, 91 * ratio, .31);
        bend(.004, .269, 371 * ratio, 198 * ratio, .096);
        hit(.009, 'oak', 289 * ratio, .112, .205);
        wind(0, .121, 2530, 1440, .038, p, .042);
        vowel(.051, .349, 'koo', u => 329 + u * 346, .034);
        break;
      }
      case 'catch':
        hit(0, 'oak', 219, .207);
        wind(0, .153, 1600, 713, .037, p, .15);
        creak(.016, .21, 336, 252);
        vowel(.026, .69, 'oo', (_, a) => 247 + 98 * Math.exp(-4.46 * a) * Math.cos(15 * a),
          .143, p, (_, a) => (1 - Math.exp(-161 * a)) * Math.exp(-5.37 * a));
        if (level === 1) hush(.25, .6);
        break;
      case 'click':
        tap(0, 812, .126);
        hit(.023, 'oak', 413, .062, .103);
        break;
      case 'puff':
        wind(0, .474, 614, 1220, .027, p, .24);
        vowel(.029, .445, 'koo', u => 624 - 91 * u, .033);
        break;
      case 'snore': {
        const i = breaths++ % 3;
        if (level === 2) hush(.23, .62);
        snore(0, p, [121, 111, 130][i] * vary(.031), [.671, .595, .719][i], .188);
        break;
      }
      case 'gear':
        tap(0, 961, .099);
        hit(.028, 'oak', [392, 494, 587][teeth++ % 3] / brightness, .149, .19);
        flutter(.069, p, 3);
        break;
      case 'lever':
        hit(0, 'oak', force < .85 ? 407 : 211, .206);
        if (force < .85) hit(.024, 'oak', 728, .099);
        creak(.021, .24, 368, force < .85 ? 289 : 172);
        break;
      case 'cap':
        cloth(0, .31);
        wind(.076, .274, 516, 284, .018);
        break;
      case 'lid':
        if (kitchenRoom) {
          hit(0, 'brass', 592, .077, .557);
          wind(.047, .499, 572, 1630, .021);
        } else {
          wind(0, .329, 328, 572, .024);
          creak(0, .254, 117, 184);
          hit(.24, 'oak', 264, .107);
        }
        break;
      case 'fan':
        wind(0, .816, 351, 583, .02);
        for (let i = 0; i < 6; i++) wind(i * .119, .151, 1100, 675, .009);
        break;
      case 'toast':
        tap(0, 523, .095);
        tap(.062, 662, .076);
        tap(.095, 782, .054);
        bend(.144, .182, 183, 516, .153);
        wind(.127, .221, 735, 2170, .039, p, .215);
        break;
      case 'drip':
        if (force < .6) {
          plip(0, 718, .105);
          hit(.014, 'china', 836, .069, .331);
        } else if (level === 7 && ++drops < 3) {
          plip(0, drops === 1 ? 644 : 784, .109);
          bend(.026, .067, 381, 188, .092);
        } else plip(0, 1196 * vary(.05), .157);
        break;
      case 'water':
        if (level === 8) {
          plip(0, 299, .157);
          plip(.131, 446, .129);
          wind(0, .303, 563, 1160, .021);
        } else {
          plip(0, 608 * vary(.097));
          bend(.043, .095, 317, 214, .059);
        }
        break;
      case 'mirror':
        tap(0, 871, .08);
        hit(.009, 'china', 1175, .052, .33);
        break;
      case 'cloud':
        cloth(0, .476, .019);
        wind(.086, .358, 365, 186, .018);
        hit(.404, 'oak', 247, .063, .121);
        break;
      case 'doorSlide':
        // Sustain for the longest possible descent (half speed). The contact
        // tick releases the voice, including when playback changes mid-swing.
        vowel(0, 1.02, 'squeal', (_, a) => (236 + 230 * Math.exp(-4 * a)) * (1 + .03 * Math.sin(103 * a)),
          .069, p, (u, a) => (1 - Math.exp(-110 * a)) * (1 - u ** 6) * (.72 + .24 * Math.sin(159 * a)));
        wind(0, .36, 750, 470, .013, p, .14);
        break;
      case 'doorLand':
        hit(0, 'oak', 262, .127, .15);
        tap(.022, 631, .063);
        break;
      case 'doorReturn':
        creak(0, .351, 313, 888);
        break;
      case 'rope':
        wind(0, .146, 815, 1604, .024);
        bend(.038, .184, 187, 354, .111);
        creak(.085, .162, 497, 548);
        break;
      case 'tickle':
        if (level === 4) {
          // Curl toes, kick, blanket lands on the bird.
          cloth(0, .246, .023);
          for (let i = 0; i < 3; i++) flick(.16 + i * .131, 346 + 78 * i);
          vowel(.59, .31, 'ah', u => 336 + 170 * Math.sin(u * 3.04), .145);
          bend(.836, .268, 315, 132, .161);
          cloth(.802, .655, .052, -.13);
          wind(1.09, .493, 840, 220, .038, -.47);
          bird(1.536, .51, true);
          note(1.794, 55, .094, .535, 'bass');
        } else {
          // A breath catches twice, then the paper wheel coasts to a stop.
          wind(0, .243, 930, 2060, .022);
          for (const [s, d, f] of [[.135, .245, 246], [.471, .465, 284]]) {
            const start = f * vary(.041);
            vowel(s, d, 'ah', (u, a) => start + 101 * u + 7 * Math.sin(24 * a), .164);
            wind(s, d, 868, 1543, .029, p, .64);
          }
          wind(1.006, .195, 3320, 2570, .072, p, .19);
          wind(1.047, .378, 1680, 890, .048, p, .22);
          vowel(1.094, .472, 'oo', (_, a) => 191 + 272 * Math.exp(-8 * a) + 6 * Math.sin(42 * a),
            .239, p, u => Math.sin(Math.PI * u ** .63) ** 1.41);
          wind(1.128, .563, 704, 432, .038, -.21, .29);
          flutter(1.319, -.44, 12);
          [67, 71, 74, 79].forEach((key, i) => note(1.57 + .095 * i, key, .069, .49));
        }
        break;
      case 'light':
        // The chord opens from the same three pitches as the ratchet.
        wind(0, .67, 474, 1640, .023);
        glow(.025, level === 12 ? [55, 62, 71, 76] : [55, 59, 62, 67], .114, 1.48);
        flick(.453, 470);
        flick(.749, 594);
        vowel(.828, .552, 'oo', u => 212 + 126 * Math.sin(u * 2.67), .139);
        if (level === 2) {
          cloth(1.182, .23, .017);
          note(1.518, 83, .052, .55);
          note(1.805, 79, .062, .54);
        } else if (level === 10) {
          for (let i = 0; i < 4; i++) tap(1.32 + .11 * i, 742 - 82 * i, .073, -.38);
          snap(1.718, -.38);
        } else if (level === 12) {
          cloth(1.368, .473, .026);
          note(1.662, 67, .079, .671, 'felt');
        } else {
          wind(1.17, .57, 1100, 427, .02);
          note(1.437, 74, .068, .785, 'brass');
        }
        break;
      case 'scent':
        sniff(.037, .182);
        sniff(.33, .244);
        sing(accents, t + .584, .685, 'reed', u => 329.63 * 2 ** (u * .583), .073 * gain, -.21);
        vowel(.698, .665, 'nose', u => 194 + 114 * Math.sin(u * 2.479), .132);
        note(1.083, level === 12 ? 43 : 36, .12, 1.27, 'bass');
        if (level === 8) {
          note(1.322, 40, .094, .836, 'bass');
          note(1.569, 43, .087, .729, 'bass');
          snap(1.913, -.39);
        } else {
          cloth(1.212, .435, .021);
          glow(1.37, level === 12 ? [55, 62, 71] : [60, 64, 67], .114, .741);
        }
        break;
      case 'breeze':
        wind(0, .68, 476, 1351, .035);
        wind(.178, .574, 1040, 360, .024);
        flick(.293, 593);
        flick(.586, 772);
        vowel(.729, .463, 'ah', u => 219 + 165 * Math.sin(Math.PI * u ** .74), .143);
        if (level === 11) {
          creak(doorReturnAt, .351, 313, 888, .32);
          bird(1.506, .37);
        } else if (level === 6) {
          hit(1.221, 'china', 781, .123, .842, -.37);
          for (let i = 0; i < 6; i++) tap(1.227 + i * i * .013, 1084 * vary(.23), .059 - i * .006, -.37);
          note(1.655, 72, .071, .706);
        } else {
          cloth(1.126, .298);
          flick(1.483, 734);
          flick(1.664, 897);
          note(1.718, 67, .076, .625);
        }
        break;
      case 'cold':
        // The event stream can contain drip and cold on the very same frame.
        if (now - (last.get('drip') ?? -1) > .052) plip(0, 1241, .151);
        wind(.212, .275, 877, 2690, .051, p, .68);
        vowel(.233, .308, 'ah', u => 248 + 204 * u ** .62, .173);
        vowel(.613, .291, 'oo', u => 319 + 24 * Math.sin(34 * u) - 108 * u, .124);
        if (level === 8) {
          flick(.923, 938);
          snap(1.862, -.39);
        } else {
          bend(1.055, .271, 439, 178, .089);
          wind(1.074, .402, 375, 775, .021);
        }
        note(1.268, 76, .073, .493, 'felt');
        note(1.542, 72, .084, .775, 'felt');
        break;
      case 'miss':
        // A brief quizzical response. Never a buzzer.
        if (level === 4) {
          cloth(0, .264, .034, -.33);
          bend(.054, .29, 221, 78, .104, -.33);
        } else if (level === 6) {
          wind(0, .168, 663, 246, .034, -.31, .18);
          bend(0, .157, 253, 123, .109, -.31);
        } else if (level === 7) hit(0, 'china', 776, .067, .453);
        else if (level === 8) snap(.297, -.34);
        else if (level === 9) creak(.082, .132, 818, 605, -.31);
        else if (level === 3 || level === 11) cloth(0, .241, .019);
        else if (level === 2 || level === 10) flutter(0, p, 2);
        else wind(0, .275, 938, 427, .013);
        vowel(.169, .224, 'koo', u => 598 - 93 * Math.sin(4.53 * u), .083, .46);
        break;
      case 'stamp':
        wind(0, .194, 1103, 2246, .021);
        wind(.097, .156, 1557, 567, .027);
        hit(.148, 'oak', 234, .111);
        note(.226, 71, .073);
        note(.381, 67, .087);
        break;
      case 'cuckoo':
        bird(0, p);
        break;
      case 'opening':
        hush(.12, 2.657);
        snap(.064, p);
        bird(.467, .5);
        snore(1.492, .38, hz(47), .401, .192);
        snore(1.986, .38, hz(43), .611, .194);
        break;
      case 'ending':
        hush(0, 2.42);
        cloth(.034, .469, .024, -.28);
        snore(.58, .34, hz(59), .377, .174);
        snore(1.028, .34, hz(55), .572, .182);
        wind(1.755, .323, 1460, 2407, .011, -.32);
        // The accompaniment comes back on the full clock after a silent hold.
        break;
    }
  }

  function scene(nextLevel, nextMode) {
    nextLevel = clamp(nextLevel | 0, 1, 12);
    const previous = room(), change = level !== nextLevel;
    if (!change && nextMode === mode) return;
    level = nextLevel;
    if (change || (nextMode === 'run' && mode !== 'run')) stop();
    mode = nextMode;
    if (!ac) return;
    if (previous !== room()) startScore();
    arrange();
  }
  function stop() {
    teeth = drums = drops = breaths = answeringUntil = 0;
    last.clear();
    if (!ac) return;
    for (const voice of playing) if (!voice.musicNote) release(voice, ac.currentTime);
    ease(duck, 1, .073);
  }
  function mix(musicLevel, effectsLevel, silent) {
    music = clamp(musicLevel);
    effects = clamp(effectsLevel);
    muted = !!silent;
    if (!ac) return;
    ease(musicBus, music);
    ease(fxBus, effects);
    ease(master, muted ? 0 : 1, .008);
  }
  function pause(value) {
    paused = !!value;
    if (!ac) return;
    if (paused) {
      clearInterval(timer);
      timer = null;
      ac.suspend().catch(() => {});
    } else {
      ac.resume().catch(() => {});
      schedule();
      if (timer == null) timer = setInterval(schedule, 55);
    }
  }
  return { unlock, scene, cue, mix, pause, stop };
}
