// Sunny Acres — audio.js: tiny WebAudio bleeps, generated, no sound files.
// Every sound is an oscillator, so the game loads nothing over the network.
let ctx = null;

function audioCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      ctx = null;
    }
  }
  return ctx;
}

export function playTone(freq, seconds, type, volume) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch (e) {
    // Sound is decoration; a failure must never break the game.
  }
}

export const SOUNDS = {
  till() { playTone(140, 0.12, 'triangle', 0.1); },
  plant() { playTone(520, 0.1, 'sine', 0.08); playTone(780, 0.12, 'sine', 0.06); },
  water() { playTone(900, 0.18, 'sine', 0.05); },
  harvest() { playTone(660, 0.1, 'triangle', 0.1); playTone(880, 0.16, 'triangle', 0.1); },
  coin() { playTone(990, 0.09, 'square', 0.05); playTone(1320, 0.14, 'square', 0.05); },
  cluck() { playTone(300, 0.08, 'sawtooth', 0.04); },
  sleep() { playTone(392, 0.25, 'sine', 0.07); playTone(330, 0.3, 'sine', 0.07); },
};
