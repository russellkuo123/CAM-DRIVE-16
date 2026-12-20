/**
 * 復古 Web Audio 合成音效引擎（無需外部音效檔）
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.muted = false;
    this.lobbyMusicMuted = false;
    this.lobbyTimer = null;
    this.lobbyStep = 0;
    this.sprintTimer = null;
    this.sprintStep = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    // 持續引擎聲
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 65;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);
    this.engineOsc.start();
  }

  updateEngine(speedKmh, isRacing, isBoosting) {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    if (!isRacing || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      return;
    }
    const norm = Math.max(0, Math.min(1, (speedKmh - 120) / 420));
    const freq = 58 + norm * 115 + (isBoosting ? 35 : 0);
    this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(isBoosting ? 0.09 : 0.055, this.ctx.currentTime, 0.06);
  }

  playTone(freq, duration = 0.14, type = 'square', volume = 0.12) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playCountdown(isGo = false) {
    this.playTone(isGo ? 880 : 440, isGo ? 0.28 : 0.12, 'square', 0.12);
  }

  playBoostStart() {
    if (!this.ctx || this.muted) return;
    [330, 440, 660, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.1, 'sawtooth', 0.1), idx * 45);
    });
  }

  playCrash() {
    if (!this.ctx || this.muted) return;
    const bufferSize = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.24;
    noise.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  playWin() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, 'square', 0.12), idx * 110);
    });
  }

  playHeal() {
    [523, 659, 784, 988].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.11, 'triangle', 0.14), idx * 55);
    });
  }

  playStar() {
    [880, 1174, 1568].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.09, 'triangle', 0.13), idx * 45);
    });
  }

  playPoliceSirenStep(isHigh) {
    if (!this.ctx || this.muted) return;
    this.playTone(isHigh ? 880 : 620, 0.22, 'square', 0.085);
  }

  playBusted() {
    if (!this.ctx || this.muted) return;
    [420, 330, 240, 160].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, 'sawtooth', 0.16), idx * 120);
    });
  }

  stopEngine() {
    if (!this.ctx || !this.engineGain) return;
    this.engineGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
  }

  toggleLobbyMusic() {
    this.lobbyMusicMuted = !this.lobbyMusicMuted;
    if (this.lobbyMusicMuted) {
      this.stopLobbyMusic();
    } else {
      this.startLobbyMusic();
    }
    return !this.lobbyMusicMuted;
  }

  startLobbyMusic() {
    if (!this.ctx || this.muted || this.lobbyMusicMuted || this.lobbyTimer) return;
    this.stopFinalSprintMusic();
    const bassNotes = [110, 110, 130.8, 146.8, 164.8, 146.8, 130.8, 98];
    const leadNotes = [440, 0, 523.2, 587.3, 659.2, 0, 587.3, 523.2];
    this.lobbyTimer = setInterval(() => {
      if (!this.ctx || this.muted) return;
      const i = this.lobbyStep % bassNotes.length;
      this.playTone(bassNotes[i], 0.16, 'sawtooth', 0.045);
      if (leadNotes[i] > 0) {
        this.playTone(leadNotes[i], 0.14, 'square', 0.035);
      }
      this.lobbyStep++;
    }, 185);
  }

  stopLobbyMusic() {
    if (this.lobbyTimer) {
      clearInterval(this.lobbyTimer);
      this.lobbyTimer = null;
    }
  }

  startFinalSprintMusic() {
    if (!this.ctx || this.muted || this.sprintTimer) return;
    this.stopLobbyMusic();
    const notes = [523.2, 659.2, 783.9, 1046.5, 783.9, 659.2, 880, 1046.5];
    this.sprintTimer = setInterval(() => {
      if (!this.ctx || this.muted) return;
      const i = this.sprintStep % notes.length;
      this.playTone(notes[i], 0.12, 'sawtooth', 0.075);
      this.playTone(notes[i] / 2, 0.12, 'square', 0.05);
      this.sprintStep++;
    }, 130);
  }

  stopFinalSprintMusic() {
    if (this.sprintTimer) {
      clearInterval(this.sprintTimer);
      this.sprintTimer = null;
    }
  }
}
