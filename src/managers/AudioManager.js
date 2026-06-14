export default class AudioManager {
  constructor(game) {
    this.game = game;
    this.scene = null;
    this.sounds = {};
    this.enabled = true;
  }

  init(scene) {
    this.scene = scene;
    this.enabled = this.game.gameData.soundEnabled;
    if (!this.audioCtx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioCtx = new AudioCtx();
        }
      } catch (e) {
        this.audioCtx = null;
      }
    }
    if (Object.keys(this.sounds).length === 0) {
      this.generateProceduralAudio(scene);
    }
  }

  generateProceduralAudio() {
    const createBuffer = (freq, duration, type = 'sine', vol = 0.3) => {
      if (!this.audioCtx) return null;
      const sampleRate = this.audioCtx.sampleRate;
      const frames = Math.floor(sampleRate * duration);
      const buffer = this.audioCtx.createBuffer(1, frames, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i++) {
        const t = i / sampleRate;
        const envelope = Math.exp(-4 * t / duration);
        let sample;
        switch (type) {
          case 'square':
            sample = Math.sin(2 * Math.PI * freq * t) >= 0 ? 1 : -1;
            break;
          case 'sawtooth':
            sample = 2 * (t * freq - Math.floor(0.5 + t * freq));
            break;
          case 'triangle':
            sample = 2 * Math.abs(2 * (t * freq - Math.floor(t * freq + 0.5))) - 1;
            break;
          default:
            sample = Math.sin(2 * Math.PI * freq * t);
        }
        data[i] = sample * envelope * vol;
      }
      return buffer;
    };

    this.sounds.flip = createBuffer(600, 0.08, 'sine', 0.22);
    this.sounds.match = createBuffer(880, 0.16, 'sine', 0.3);
    this.sounds.error = createBuffer(180, 0.28, 'sawtooth', 0.28);
    this.sounds.combo = createBuffer(1200, 0.22, 'triangle', 0.38);
    this.sounds.win = createBuffer(660, 0.55, 'sine', 0.42);
    this.sounds.lose = createBuffer(150, 0.65, 'sawtooth', 0.35);
    this.sounds.click = createBuffer(800, 0.06, 'square', 0.18);
  }

  play(name) {
    if (!this.enabled || !this.audioCtx || !this.sounds[name]) return;
    try {
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const source = this.audioCtx.createBufferSource();
      source.buffer = this.sounds[name];
      const gain = this.audioCtx.createGain();
      gain.gain.value = 1;
      source.connect(gain);
      gain.connect(this.audioCtx.destination);
      source.start(0);
    } catch (e) {}
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    this.game.gameData.soundEnabled = enabled;
    this.game.saveData();
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }
}
