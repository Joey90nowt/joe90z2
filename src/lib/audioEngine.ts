/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let analyser: AnalyserNode | null = null;

// Synthesized tracker variables
let sequenceInterval: number | null = null;
let activeOscillators: { osc: OscillatorNode; gain: GainNode }[] = [];
let analyserDataArray: Uint8Array | null = null;

export function getAudioContext(): { ctx: AudioContext; master: GainNode; analyserNode: AnalyserNode } {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    analyser = audioCtx.createAnalyser();
    
    // Configure master limiter and gain
    masterGain.gain.setValueAtTime(0.4, audioCtx.currentTime); // Safe volume
    
    // Connect chain
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    analyserDataArray = new Uint8Array(bufferLength);
  }
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  return { ctx: audioCtx, master: masterGain!, analyserNode: analyser! };
}

export function getAnalyserData(): Uint8Array {
  if (analyser && analyserDataArray) {
    analyser.getByteFrequencyData(analyserDataArray);
    return analyserDataArray;
  }
  return new Uint8Array(128);
}

export function stopAllSynthesizedAudio() {
  if (sequenceInterval) {
    window.clearInterval(sequenceInterval);
    sequenceInterval = null;
  }
  
  activeOscillators.forEach(({ osc, gain }) => {
    try {
      osc.stop();
      osc.disconnect();
      gain.disconnect();
    } catch (e) {
      // Ignore
    }
  });
  activeOscillators = [];
}

/**
 * Play a professional programmatic step electronic sequence based on genre using Web Audio Web MIDI oscillators.
 */
export function startSynthesizedTrack(trackId: string, bpm: number, onStep: (step: number) => void) {
  stopAllSynthesizedAudio();
  
  const { ctx, master } = getAudioContext();
  const stepDuration = 60 / bpm / 4; // 16th notes
  let currentStep = 0;
  
  const oscRef: { osc: OscillatorNode; gain: GainNode }[] = [];
  
  const playKick = (time: number, isGarage: boolean = false, isHeavy: boolean = false) => {
    // A classic synthesis of a kick drum: linear sweep of frequency down from 150Hz to 40Hz with short decay.
    const kickOsc = ctx.createOscillator();
    const kickGain = ctx.createGain();
    
    kickOsc.connect(kickGain);
    kickGain.connect(master);
    
    kickOsc.frequency.setValueAtTime(isHeavy ? 180 : 150, time);
    kickOsc.frequency.exponentialRampToValueAtTime(0.01, time + 0.15);
    
    kickGain.gain.setValueAtTime(isHeavy ? 0.9 : 0.7, time);
    kickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    
    kickOsc.start(time);
    kickOsc.stop(time + 0.2);
  };
  
  const playSnareOrClap = (time: number, isReverb: boolean = false) => {
    // Noise-like white noise explosion
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1000;
    noiseFilter.Q.value = 1.0;
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    
    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    
    noiseNode.start(time);
  };
  
  const playHiHat = (time: number, isOpen: boolean = false) => {
    // Metal noise synthesizer
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(10000, time);
    
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    
    gain.gain.setValueAtTime(isOpen ? 0.08 : 0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + (isOpen ? 0.15 : 0.05));
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    
    osc.start(time);
    osc.stop(time + (isOpen ? 0.2 : 0.1));
  };
  
  const playSynthNote = (time: number, freq: number, duration: number, type: OscillatorType, gainVal: number = 0.15, filterFreq: number = 1200) => {
    const synOsc = ctx.createOscillator();
    const synGain = ctx.createGain();
    const synFilter = ctx.createBiquadFilter();
    
    synOsc.type = type;
    synOsc.frequency.setValueAtTime(freq, time);
    
    synFilter.type = 'lowpass';
    synFilter.frequency.setValueAtTime(filterFreq, time);
    synFilter.frequency.exponentialRampToValueAtTime(filterFreq / 4, time + duration);
    
    synGain.gain.setValueAtTime(gainVal, time);
    synGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    
    synOsc.connect(synFilter);
    synFilter.connect(synGain);
    synGain.connect(master);
    
    synOsc.start(time);
    synOsc.stop(time + duration);
    
    activeOscillators.push({ osc: synOsc, gain: synGain });
  };

  let scheduleAheadTime = 0.1;
  const scheduledTimeMap = new Map<number, boolean>();
  
  sequenceInterval = window.setInterval(() => {
    const ahead = ctx.currentTime + scheduleAheadTime;
    
    // Schedule ahead for the next four 16th notes
    for (let i = 0; i < 4; i++) {
      const stepIndex = currentStep + i;
      const stepTime = ctx.currentTime + (i * stepDuration);
      
      if (!scheduledTimeMap.has(stepIndex)) {
        scheduledTimeMap.set(stepIndex, true);
        
        // Trigger visual step indicator safely
        setTimeout(() => {
          onStep(stepIndex % 16);
        }, i * stepDuration * 1000);
        
        const mod16 = stepIndex % 16;
        
        // ---------------- DRUM & BASS sequence (174 BPM) ----------------
        if (trackId === 'helix') {
          // DnB classic 2-step breakbeat: Kick on 0, Snare on 4, Snare on 12, offbeat hi-hats
          if (mod16 === 0 || mod16 === 10) {
            playKick(stepTime, false, true);
          }
          if (mod16 === 4 || mod16 === 12) {
            playSnareOrClap(stepTime);
          }
          if (mod16 % 2 === 1) {
            playHiHat(stepTime, mod16 % 4 === 2);
          }
          
          // Re-trigger rolling fast hats
          if (mod16 === 3 || mod16 === 7 || mod16 === 11 || mod16 === 15) {
            playHiHat(stepTime, false);
          }
          
          // Rolling reese modulated sub baseline (Freq mapped to note F1, G1, C1)
          if (mod16 === 0) playSynthNote(stepTime, 43.65, stepDuration * 4 - 0.02, 'sawtooth', 0.22, 600); // F1
          if (mod16 === 6) playSynthNote(stepTime, 48.99, stepDuration * 2 - 0.02, 'sawtooth', 0.22, 600); // G1
          if (mod16 === 8) playSynthNote(stepTime, 65.41, stepDuration * 2 - 0.02, 'sawtooth', 0.22, 700); // C2
          if (mod16 === 12) playSynthNote(stepTime, 58.27, stepDuration * 3 - 0.02, 'sawtooth', 0.22, 500); // A#1
        }
        
        // ---------------- MELODIC TECHNO sequence (126 BPM) ----------------
        else if (trackId === 'neon-resonance') {
          // 4-on-the-floor kick
          if (mod16 === 0 || mod16 === 4 || mod16 === 8 || mod16 === 12) {
            playKick(stepTime, false, true);
          }
          
          // Snare on 4 and 12 (layered clap)
          if (mod16 === 4 || mod16 === 12) {
            playSnareOrClap(stepTime, true);
          }
          
          // Sharp offbeat open hats on 2, 6, 10, 14
          if (mod16 === 2 || mod16 === 6 || mod16 === 10 || mod16 === 14) {
            playHiHat(stepTime, true);
          }
          if (mod16 % 2 === 1) {
            playHiHat(stepTime, false);
          }
          
          // Driving 16th melodic 303 arpeggio notes (C3, D#3, G3, A#3 etc.)
          const technoScale = [130.81, 146.83, 155.56, 196.00, 233.08, 196.00, 155.56, 146.83];
          const noteFreq = technoScale[mod16 % technoScale.length];
          
          // Modulate filter on steps
          const filterCutoffVal = 600 + Math.sin(stepIndex * 0.3) * 400;
          playSynthNote(stepTime, noteFreq, stepDuration - 0.01, 'sawtooth', 0.14, filterCutoffVal);
        }
        
        // ---------------- UK GARAGE sequence (132 BPM) ----------------
        else if (trackId === 'velocity') {
          // UKG bouncy 2-step: Kick on 0, soft ghost kick, Snare clap on 4 and 12, skipping hats
          if (mod16 === 0 || mod16 === 10) {
            playKick(stepTime, true, false);
          }
          if (mod16 === 4 || mod16 === 12) {
            playSnareOrClap(stepTime);
          }
          // Bouncy ukg swing hi-hats
          if (mod16 === 2 || mod16 === 5 || mod16 === 8 || mod16 === 11 || mod16 === 14) {
            playHiHat(stepTime, mod16 === 5 || mod16 === 14);
          }
          
          // Organ chords bouncy chords (smooth sine / triangle layer)
          if (mod16 === 1) {
            // F minor chord (F3 + C4 + G#3)
            playSynthNote(stepTime + 0.02, 174.61, stepDuration * 2, 'triangle', 0.08, 1000);
            playSynthNote(stepTime + 0.02, 261.63, stepDuration * 2, 'sine', 0.08, 1000);
            playSynthNote(stepTime + 0.02, 207.65, stepDuration * 2, 'triangle', 0.05, 1000);
          }
          if (mod16 === 11) {
            // A# major chord
            playSynthNote(stepTime, 233.08, stepDuration * 3, 'triangle', 0.08, 1000);
            playSynthNote(stepTime, 293.66, stepDuration * 3, 'sine', 0.08, 1000);
            playSynthNote(stepTime, 349.23, stepDuration * 3, 'triangle', 0.05, 1000);
          }
          
          // Bouncy sub-bass envelope notes
          if (mod16 === 2) playSynthNote(stepTime, 55.00, stepDuration * 2, 'sine', 0.25, 400); // A1
          if (mod16 === 8) playSynthNote(stepTime, 65.41, stepDuration * 2, 'sine', 0.25, 400); // C2
          if (mod16 === 14) playSynthNote(stepTime, 73.42, stepDuration * 2, 'sine', 0.25, 400); // D2
        }
        
        // ---------------- DEEP HOUSE sequence (122 BPM) ----------------
        else {
          // Soft deep sub kick
          if (mod16 === 0 || mod16 === 4 || mod16 === 8 || mod16 === 12) {
            playKick(stepTime, false, false);
          }
          
          if (mod16 === 4 || mod16 === 12) {
            playSnareOrClap(stepTime);
          }
          
          // Warm open hat on 2, 6, 10, 14 (brushed sound)
          if (mod16 === 2 || mod16 === 6 || mod16 === 10 || mod16 === 14) {
            playHiHat(stepTime, true);
          }
          
          // Deep house mellow jazz chords (E minor 9, A major 7)
          if (mod16 === 0) {
            playSynthNote(stepTime, 164.81, stepDuration * 4, 'triangle', 0.07, 800); // E3
            playSynthNote(stepTime, 196.00, stepDuration * 4, 'sine', 0.07, 800); // G3
            playSynthNote(stepTime, 246.94, stepDuration * 4, 'sine', 0.07, 800); // B3
            playSynthNote(stepTime, 293.66, stepDuration * 4, 'triangle', 0.04, 800); // D4
          }
          if (mod16 === 8) {
            playSynthNote(stepTime, 220.00, stepDuration * 4, 'triangle', 0.07, 800); // A3
            playSynthNote(stepTime, 277.18, stepDuration * 4, 'sine', 0.07, 800); // C#4
            playSynthNote(stepTime, 329.63, stepDuration * 4, 'sine', 0.07, 800); // E4
            playSynthNote(stepTime, 392.00, stepDuration * 4, 'triangle', 0.04, 800); // G4
          }
          
          // Walking jazz bassline
          if (mod16 === 0) playSynthNote(stepTime, 82.41, stepDuration * 2, 'sine', 0.24, 300); // E2
          if (mod16 === 4) playSynthNote(stepTime, 110.00, stepDuration * 2, 'sine', 0.24, 300); // A2
          if (mod16 === 8) playSynthNote(stepTime, 73.42, stepDuration * 2, 'sine', 0.24, 300); // D2
          if (mod16 === 12) playSynthNote(stepTime, 98.00, stepDuration * 2, 'sine', 0.24, 300); // G2
        }
      }
    }
    
    // Prune scheduled memory cache periodically
    if (scheduledTimeMap.size > 100) {
      for (const k of scheduledTimeMap.keys()) {
        if (k < currentStep - 16) {
          scheduledTimeMap.delete(k);
        }
      }
    }
    
    currentStep += 4;
  }, 150); // Interleaved schedule tic
}

/**
 * Play a single note from the interactive synthesizer.
 */
export function playSynthNoteKey(
  frequency: number,
  oscType: OscillatorType = 'sawtooth',
  filterCutoff: number = 2000,
  delayEnabled: boolean = true,
  resonance: number = 1.0
): () => void {
  const { ctx, master } = getAudioContext();
  
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  
  osc.type = oscType;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterCutoff, ctx.currentTime);
  filter.Q.setValueAtTime(resonance, ctx.currentTime);
  
  // Custom envelope
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  
  let outputNode = master;
  
  // Simulated delay effect chain (comb filter design feedback)
  if (delayEnabled) {
    const delay = ctx.createDelay();
    const delayGain = ctx.createGain();
    const delayFeedback = ctx.createGain();
    
    delay.delayTime.value = 0.35; // 350ms delay
    delayGain.gain.value = 0.25;  // delay tap volume
    delayFeedback.gain.value = 0.45; // loop feedback volume
    
    // Connect original to master
    gain.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay); // delay loop
    
    delay.connect(delayGain);
    delayGain.connect(master);
  }
  
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(outputNode);
  
  osc.start();
  
  // Return release trigger
  return () => {
    try {
      const releaseTime = ctx.currentTime + 0.15;
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseTime);
      osc.stop(releaseTime + 0.1);
      setTimeout(() => {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      }, 300);
    } catch (e) {
      // Ignore
    }
  };
}
