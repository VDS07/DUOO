let ctx = null;
let muted = false;

try {
  muted = localStorage.getItem('duocode_muted') === '1';
} catch {
  muted = false;
}

export function isMuted() {
  return muted;
}

export function setMuted(val) {
  muted = Boolean(val);
  try {
    localStorage.setItem('duocode_muted', muted ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  return muted;
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq, duration = 0.08, type = 'square', volume = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function playSfx(name) {
  switch (name) {
    case 'click':
      tone(520, 0.045, 'triangle', 0.07, 740);
      break;
    case 'place':
      tone(340, 0.07, 'square', 0.055, 520);
      break;
    case 'drop':
      tone(420, 0.12, 'triangle', 0.09, 180);
      break;
    case 'flip':
      tone(290, 0.06, 'sine', 0.07, 460);
      break;
    case 'score':
      tone(523.25, 0.09, 'triangle', 0.09, null, 0);
      tone(659.25, 0.11, 'triangle', 0.09, null, 0.06);
      tone(783.99, 0.16, 'triangle', 0.1, null, 0.12);
      break;
    case 'win':
      tone(523.25, 0.1, 'triangle', 0.1, null, 0);
      tone(659.25, 0.1, 'triangle', 0.1, null, 0.08);
      tone(783.99, 0.1, 'triangle', 0.1, null, 0.16);
      tone(1046.5, 0.28, 'triangle', 0.11, null, 0.24);
      break;
    case 'go':
      tone(880, 0.14, 'square', 0.08, 1175);
      break;
    case 'join':
      tone(440, 0.08, 'triangle', 0.08, null, 0);
      tone(659.25, 0.12, 'triangle', 0.09, null, 0.07);
      break;
    case 'error':
      tone(180, 0.14, 'sawtooth', 0.07, 110);
      break;
    default:
      break;
  }
}
