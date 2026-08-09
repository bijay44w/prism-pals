class AudioFX {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
    }
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            
            // Master Gain and Dynamics Compressor to eliminate popping/clipping
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
            
            const compressor = this.ctx.createDynamicsCompressor();
            compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
            compressor.knee.setValueAtTime(30, this.ctx.currentTime);
            compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
            compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
            compressor.release.setValueAtTime(0.15, this.ctx.currentTime);
            
            this.masterGain.connect(compressor);
            compressor.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
    playSwap() {
        if (!Params.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.09);
    }
    playMatch(comboCount = 1) {
        if (!Params.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
        const baseIndex = Math.min(comboCount - 1, 5) * 2;
        const notes = [
            pentatonic[baseIndex % pentatonic.length],
            pentatonic[(baseIndex + 2) % pentatonic.length],
            pentatonic[(baseIndex + 4) % pentatonic.length]
        ];

        const rootFreq = 329.63; // E4 base

        notes.forEach((semitones, idx) => {
            const osc = this.ctx.createOscillator();
            const oscSub = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            const freq = rootFreq * Math.pow(2, semitones / 12);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.04);

            oscSub.type = 'sine';
            oscSub.frequency.setValueAtTime(freq * 0.5, now + idx * 0.04);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2200, now + idx * 0.04);
            filter.frequency.exponentialRampToValueAtTime(600, now + idx * 0.04 + 0.32);

            const noteStart = now + idx * 0.04;
            gain.gain.setValueAtTime(0.001, noteStart);
            gain.gain.linearRampToValueAtTime(0.2, noteStart + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.32);

            osc.connect(filter);
            oscSub.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);

            osc.start(noteStart);
            oscSub.start(noteStart);
            osc.stop(noteStart + 0.32);
            oscSub.stop(noteStart + 0.32);
        });
    }
    playInvalid() {
        if (!Params.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.15);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.16);
    }
    playNom() {
        if (!Params.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        const startFreq = 360 + Math.random() * 80;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 1.8, now + 0.04);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 0.9, now + 0.09);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 0.1);
    }
    playWin() {
        if (!Params.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.08);
            const startTime = now + idx * 0.08;
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.25, startTime + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.38);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(startTime);
            osc.stop(startTime + 0.38);
        });
    }
    playLose() {
        if (!Params.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [440, 392, 349.23, 293.66];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.1);
            const startTime = now + idx * 0.1;
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.2, startTime + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(startTime);
            osc.stop(startTime + 0.28);
        });
    }
}

const audio = new AudioFX();
