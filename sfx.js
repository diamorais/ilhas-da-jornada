'use strict';
/* Efeitos sonoros aconchegantes estilo Animal Crossing / Hello Kitty Island Adventure (100% Web Audio) */
const SFX = (() => {
  let ctx = null;
  const ac = () => {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  function tone(freq, dur = 0.14, delay = 0, type = 'sine', vol = 0.16, slideTo = null) {
    if (!S || !S.sound) return;
    try {
      const c = ac(), t = c.currentTime + delay;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (e) {}
  }

  // Voz fofa estilo "Animalese" quando um personagem fala
  function speak(len = 6) {
    if (!S || !S.sound) return;
    const base = 420 + Math.random() * 140;
    for (let i = 0; i < len; i++) {
      const f = base * (0.85 + Math.random() * 0.45);
      tone(f, 0.065, i * 0.055, 'triangle', 0.1, f * (0.9 + Math.random() * 0.2));
    }
  }

  function play(kind) {
    if (!S || !S.sound) return;
    switch (kind) {
      case 'tap':
        tone(680, 0.05, 0, 'sine', 0.09, 820);
        break;
      case 'open':
        tone(523.25, 0.09, 0, 'sine', 0.11, 659.25);
        tone(783.99, 0.12, 0.05, 'triangle', 0.1);
        break;
      case 'close':
        tone(659.25, 0.08, 0, 'sine', 0.09, 440);
        break;
      case 'add': // Criar / adicionar missão nova (som alegre de marimba)
        tone(523.25, 0.13, 0, 'triangle', 0.16);
        tone(659.25, 0.13, 0.07, 'triangle', 0.16);
        tone(783.99, 0.18, 0.14, 'sine', 0.18);
        tone(1046.5, 0.24, 0.21, 'sine', 0.14);
        break;
      case 'done': // Completar missão (fanfarra fofa estilo Animal Crossing)
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, 0.22, i * 0.065, i % 2 ? 'sine' : 'triangle', 0.17);
        });
        break;
      case 'undo':
        tone(523.25, 0.1, 0, 'sine', 0.12);
        tone(392.0, 0.16, 0.08, 'sine', 0.12);
        break;
      case 'skip':
        tone(587.33, 0.1, 0, 'sine', 0.12);
        tone(783.99, 0.14, 0.07, 'sine', 0.11);
        break;
      case 'coin': // Conchinha / estrela
        tone(987.77, 0.08, 0, 'sine', 0.15);
        tone(1318.5, 0.22, 0.07, 'sine', 0.16);
        break;
      case 'box': // Abrir caixa-presente
        [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
          tone(f, 0.18, i * 0.06, 'triangle', 0.15);
        });
        break;
      case 'level': // Subir de nível / evento / personagem novo
        [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, 0.24, i * 0.085, 'triangle', 0.18);
        });
        break;
      case 'fly': // Voar para outra ilha
        tone(330, 0.18, 0, 'sine', 0.12, 660);
        tone(660, 0.22, 0.12, 'triangle', 0.12, 990);
        break;
      case 'step': // Passinho na grama
        tone(220 + Math.random() * 40, 0.04, 0, 'triangle', 0.05, 140);
        break;
      case 'pop':
      default:
        tone(740, 0.08, 0, 'sine', 0.12, 920);
        break;
    }
  }

  return { play, speak };
})();
