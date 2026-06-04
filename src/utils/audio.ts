// Web Audio API helper for cute cartoon sound effects in the Electromagnet Lab

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playSwitchSound() {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.warn('Audio not supported', e);
  }
}

// A humming sound that can be sustained for the magnetic field
let humOscillator: OscillatorNode | null = null;
let humGain: GainNode | null = null;

export function startMagneticHum(intensity: number) {
  try {
    const ctx = getAudioContext();
    if (humOscillator) {
      stopMagneticHum();
    }
    
    humOscillator = ctx.createOscillator();
    humGain = ctx.createGain();
    
    // Deeper hum for high power
    humOscillator.type = 'sine';
    const baseFreq = 80 + intensity * 15; // frequency goes from 95Hz to 200Hz
    humOscillator.frequency.value = baseFreq;
    
    // Add a tiny bit of vibration (LFO)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 8; // 8Hz vibration
    lfoGain.gain.value = 5; // modulate frequency by 5Hz
    lfo.connect(lfoGain);
    lfoGain.connect(humOscillator.frequency);
    lfo.start();
    
    // Volume corresponds to intensity
    const volume = Math.min(0.2, (intensity / 40) * 0.15);
    humGain.gain.setValueAtTime(0.01, ctx.currentTime);
    humGain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.1);
    
    humOscillator.connect(humGain);
    humGain.connect(ctx.destination);
    humOscillator.start();
  } catch (e) {
    console.warn('Audio hum failed', e);
  }
}

export function updateMagneticHum(intensity: number) {
  try {
    if (humOscillator && humGain) {
      const ctx = getAudioContext();
      const baseFreq = 80 + intensity * 15;
      humOscillator.frequency.setTargetAtTime(baseFreq, ctx.currentTime, 0.1);
      const volume = Math.min(0.2, (intensity / 40) * 0.15);
      humGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.1);
    }
  } catch (e) {
    // Ignore
  }
}

export function stopMagneticHum() {
  try {
    if (humOscillator && humGain) {
      const ctx = getAudioContext();
      humGain.gain.setValueAtTime(humGain.gain.value, ctx.currentTime);
      humGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
      const currentOsc = humOscillator;
      setTimeout(() => {
        try {
          currentOsc.stop();
        } catch (err) {}
      }, 150);
      humOscillator = null;
      humGain = null;
    }
  } catch (e) {
    // Ignore
  }
}

export function playClipsAttractSound(count: number) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const delay = i * 0.03 + Math.random() * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      // Crisp metallic ding
      osc.frequency.setValueAtTime(1200 + Math.random() * 600, now + delay);
      osc.frequency.exponentialRampToValueAtTime(600, now + delay + 0.06);
      
      gain.gain.setValueAtTime(0.05, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.07);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.07);
    }
  } catch (e) {
    console.warn(e);
  }
}

export function playSuccessSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Happy scientific cute arpeggio
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + index * 0.1);
      
      gain.gain.setValueAtTime(0.1, now + index * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.1 + 0.25);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + index * 0.1);
      osc.stop(now + index * 0.1 + 0.25);
    });
  } catch (e) {
    console.warn(e);
  }
}
