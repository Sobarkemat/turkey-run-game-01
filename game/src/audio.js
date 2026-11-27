// Tiny synthesized sound effects through WebAudio: no audio files, nothing over the network.
// The context is created lazily on the first player gesture (browsers block sound before one),
// every effect is a short oscillator blip, and M mutes everything.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = undefined;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context || null;
  }

  /** One oscillator note that slides from `from` Hz to `to` Hz over `seconds`. */
  function blip(from, to, seconds, type, volume, delay) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    const start = audio.currentTime + (delay || 0);
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    gain.gain.setValueAtTime(volume || 0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') muted = !muted;
  });

  return {
    /** Call from any player gesture so the browser allows sound afterwards. */
    unlock() {
      ensure();
    },
    isMuted() {
      return muted;
    },
    /** Flip the mute and report the new state (M does the same). */
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      blip(320, 640, 0.14, 'square', 0.07);
    },
    corn() {
      blip(880, 880, 0.08, 'sine', 0.1);
      blip(1320, 1320, 0.12, 'sine', 0.1, 0.07);
    },
    golden() {
      blip(660, 660, 0.09, 'triangle', 0.12);
      blip(880, 880, 0.09, 'triangle', 0.12, 0.08);
      blip(1320, 1320, 0.16, 'triangle', 0.12, 0.16);
    },
    hit() {
      blip(220, 70, 0.22, 'sawtooth', 0.16);
    },
    caught() {
      blip(392, 392, 0.16, 'triangle', 0.12);
      blip(311, 311, 0.16, 'triangle', 0.12, 0.16);
      blip(233, 150, 0.4, 'triangle', 0.12, 0.32);
    },
    win() {
      blip(523, 523, 0.12, 'triangle', 0.12);
      blip(659, 659, 0.12, 'triangle', 0.12, 0.12);
      blip(784, 784, 0.12, 'triangle', 0.12, 0.24);
      blip(1047, 1047, 0.3, 'triangle', 0.12, 0.36);
    },
    click() {
      blip(600, 500, 0.06, 'square', 0.06);
    },
  };
}
