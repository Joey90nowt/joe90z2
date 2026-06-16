/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Play, ToggleLeft, ToggleRight, Radio, HelpCircle, Power, Settings } from 'lucide-react';
import { playSynthNoteKey, getAudioContext } from '../lib/audioEngine';

interface SynthNote {
  note: string;
  freq: number;
  isBlack: boolean;
  keyChar: string;
}

const NOTES_DATA: SynthNote[] = [
  { note: 'C4', freq: 261.63, isBlack: false, keyChar: 'A' },
  { note: 'C#4', freq: 277.18, isBlack: true, keyChar: 'W' },
  { note: 'D4', freq: 293.66, isBlack: false, keyChar: 'S' },
  { note: 'D#4', freq: 311.13, isBlack: true, keyChar: 'E' },
  { note: 'E4', freq: 329.63, isBlack: false, keyChar: 'D' },
  { note: 'F4', freq: 349.23, isBlack: false, keyChar: 'F' },
  { note: 'F#4', freq: 369.99, isBlack: true, keyChar: 'T' },
  { note: 'G4', freq: 392.00, isBlack: false, keyChar: 'G' },
  { note: 'G#4', freq: 415.30, isBlack: true, keyChar: 'Y' },
  { note: 'A4', freq: 440.00, isBlack: false, keyChar: 'H' },
  { note: 'A#4', freq: 466.16, isBlack: true, keyChar: 'U' },
  { note: 'B4', freq: 493.88, isBlack: false, keyChar: 'J' },
  { note: 'C5', freq: 523.25, isBlack: false, keyChar: 'K' }
];

interface SynthesizerProps {
  onSynthPlay: () => void;
}

export default function Synthesizer({ onSynthPlay }: SynthesizerProps) {
  const [oscType, setOscType] = useState<OscillatorType>('sawtooth');
  const [cutoff, setCutoff] = useState(2200);
  const [resonance, setResonance] = useState(3.0);
  const [delayEnabled, setDelayEnabled] = useState(true);
  const [currentPlayedNote, setCurrentPlayedNote] = useState<string | null>(null);
  const [currentFrequency, setCurrentFrequency] = useState<number | null>(null);
  const [activeKeys, setActiveKeys] = useState<{ [key: string]: boolean }>({});
  const [keyReleases, setKeyReleases] = useState<{ [note: string]: () => void }>({});

  const handleNoteDown = (freq: number, note: string) => {
    getAudioContext(); // Warm up context
    setCurrentPlayedNote(note);
    setCurrentFrequency(freq);
    onSynthPlay();

    // Trigger audio & store the release action callback
    const releaseCallback = playSynthNoteKey(
      freq,
      oscType,
      cutoff,
      delayEnabled,
      resonance
    );
    
    setKeyReleases(prev => {
      // Release prior key instance if active to prevent hung notes
      if (prev[note]) {
        prev[note]();
      }
      return { ...prev, [note]: releaseCallback };
    });
  };

  const handleNoteUp = (note: string) => {
    setKeyReleases(prev => {
      if (prev[note]) {
        prev[note]();
        const copy = { ...prev };
        delete copy[note];
        return copy;
      }
      return prev;
    });

    if (currentPlayedNote === note) {
      setCurrentPlayedNote(null);
      setCurrentFrequency(null);
    }
  };

  // Keyboard Event Bindings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events if typing in form fields
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      const keyUpper = e.key.toUpperCase();
      const matchedNote = NOTES_DATA.find(n => n.keyChar === keyUpper);
      
      if (matchedNote && !activeKeys[matchedNote.note]) {
        setActiveKeys(prev => ({ ...prev, [matchedNote.note]: true }));
        handleNoteDown(matchedNote.freq, matchedNote.note);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keyUpper = e.key.toUpperCase();
      const matchedNote = NOTES_DATA.find(n => n.keyChar === keyUpper);
      
      if (matchedNote) {
        setActiveKeys(prev => ({ ...prev, [matchedNote.note]: false }));
        handleNoteUp(matchedNote.note);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [oscType, cutoff, resonance, delayEnabled, activeKeys, keyReleases]);

  return (
    <section className="py-24 bg-zinc-950 border-t border-zinc-900 text-white relative select-none" id="synth">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-indigo-950/10 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title Grid */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-indigo-400 uppercase">// HARDBOARD PATCH: ANALOGUE SIMULATION</span>
            <h2 className="text-3xl md:text-5xl font-mono font-bold tracking-tight mt-2 uppercase">
              HELIX-90 MONOSYNTH
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-zinc-500 font-mono text-sm max-w-sm md:text-right">
            Trigger frequencies live in browser. Use computer keys <span className="text-zinc-300 font-bold bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded leading-none">[A]</span> to <span className="text-zinc-300 font-bold bg-neutral-900 border border-neutral-800 px-1.5 py-0.5 rounded leading-none">[K]</span> as musical notes!
          </p>
        </div>

        {/* Master Synthesizer Rack Shell */}
        <div className="bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800/80 rounded-2xl p-6 sm:p-10 shadow-2xl relative overflow-hidden" id="synth-chassis">
          
          {/* Aesthetic Rack Brackets */}
          <div className="absolute top-0 bottom-0 left-0 w-3 bg-zinc-900 flex flex-col justify-between py-6 border-r border-zinc-800 pointer-events-none sm:block hidden">
            <div className="w-2 h-2 rounded-full bg-zinc-700/80 mx-auto border border-black" />
            <div className="w-2 h-2 rounded-full bg-zinc-700/80 mx-auto border border-black" />
          </div>
          <div className="absolute top-0 bottom-0 right-0 w-3 bg-zinc-900 flex flex-col justify-between py-6 border-l border-zinc-800 pointer-events-none sm:block hidden">
            <div className="w-2 h-2 rounded-full bg-zinc-700/80 mx-auto border border-black" />
            <div className="w-2 h-2 rounded-full bg-zinc-700/80 mx-auto border border-black" />
          </div>

          <div className="sm:px-4">
            
            {/* Top Row: Brand & Status display Screen */}
            <div className="flex flex-col md:flex-row justify-between mb-10 gap-6">
              <div>
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-[0.25em] block">
                  JOE90Z LABORATORY INSTRUMENTATION
                </span>
                <span className="font-mono text-lg font-bold tracking-widest text-indigo-400 uppercase">
                  HELIX-90 // MONOPHONIC OSCILLATOR
                </span>
              </div>

              {/* Futuristic Retro LCD Panel */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-5 flex items-center space-x-6 shrink-0 shadow-inner h-14 min-w-[280px]">
                <div className="flex-1">
                  <span className="block font-mono text-[8px] text-zinc-500 uppercase tracking-widest">OSC_FREQUENCY_OUT</span>
                  <span className="block font-mono text-base font-bold text-indigo-400 tracking-wider">
                    {currentFrequency ? `${currentFrequency.toFixed(2)}Hz` : 'STANDBY_'}
                  </span>
                </div>
                <div className="border-l border-zinc-800 h-8" />
                <div className="w-20">
                  <span className="block font-mono text-[8px] text-zinc-500 uppercase tracking-widest">ACTIVE_NOTE</span>
                  <span className="block font-mono text-base font-bold text-cyan-400 text-center tracking-wider">
                    {currentPlayedNote ? currentPlayedNote : '--'}
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Row: Synthesizer Knobs/Controls Parameters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 mb-8 border-b border-zinc-800/60" id="synth-parameters-grid">
              
              {/* Parameter Block 1: OSC Type Selection */}
              <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-lg">
                <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider block mb-3 font-semibold flex items-center">
                  <Power className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> OSCILLATOR SOURCE
                </span>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  {(['sawtooth', 'square', 'sine', 'triangle'] as OscillatorType[]).map((wave) => (
                    <button
                      key={wave}
                      onClick={() => setOscType(wave)}
                      className={`py-2 px-1 rounded uppercase tracking-wider transition-colors font-semibold border cursor-pointer text-center ${
                        oscType === wave
                          ? 'bg-indigo-600 border-indigo-400 text-white shadow shadow-indigo-500/10'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {wave === 'sawtooth' ? 'SAW' : wave === 'square' ? 'SQR' : wave === 'sine' ? 'SIN' : 'TRI'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Parameter Block 2: CUTOFF FILTER */}
              <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                    LOWPASS CUTOFF
                  </span>
                  <span className="font-mono text-[10px] text-indigo-400 font-bold">
                    {cutoff}Hz
                  </span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="4500"
                  step="50"
                  value={cutoff}
                  onChange={(e) => setCutoff(parseInt(e.target.value, 10))}
                  className="w-full h-1 bg-zinc-850 rounded appearance-none cursor-pointer accent-indigo-500 mt-4"
                />
                <div className="flex justify-between font-mono text-[8px] text-zinc-500 mt-1 select-none">
                  <span>200Hz</span>
                  <span>MED</span>
                  <span>4.5kHz</span>
                </div>
              </div>

              {/* Parameter Block 3: Q RESONANCE */}
              <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                    FILTER RESONANCE (Q)
                  </span>
                  <span className="font-mono text-[10px] text-indigo-400 font-bold">
                    x{resonance.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="12.0"
                  step="0.5"
                  value={resonance}
                  onChange={(e) => setResonance(parseFloat(e.target.value))}
                  className="w-full h-1 bg-zinc-850 rounded appearance-none cursor-pointer accent-indigo-500 mt-4"
                />
                <div className="flex justify-between font-mono text-[8px] text-zinc-500 mt-1 select-none">
                  <span>0.5s</span>
                  <span>MID</span>
                  <span>12.0s</span>
                </div>
              </div>

              {/* Parameter Block 4: EFFECTS TOGGLE */}
              <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-lg flex flex-col justify-between">
                <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider font-semibold block mb-2 flex items-center">
                  <Settings className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> DELAY_TAP FEEDBACK
                </span>
                
                <div 
                  onClick={() => setDelayEnabled(!delayEnabled)}
                  className="flex items-center justify-between p-2 bg-zinc-900 hover:bg-zinc-850/80 duration-150 border border-zinc-850 rounded-md cursor pointer cursor-pointer mt-1"
                >
                  <span className="font-mono text-xs text-zinc-400 select-none">
                    350ms FEEDBACK ECHO
                  </span>
                  <div>
                    {delayEnabled ? (
                      <ToggleRight className="w-7 h-7 text-indigo-400" />
                    ) : (
                      <ToggleLeft className="w-7 h-7 text-zinc-600" />
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Row: Piano keys layout */}
            <div className="relative" id="synth-keyboard">
              <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block mb-4 select-none">
                MANUAL KEYBOARD INTERFACE // INTERACTIVE PIANO KEYS
              </span>

              {/* Pure CSS/JSX Piano layout */}
              <div className="relative flex h-52 bg-zinc-950 p-2 rounded-xl border border-zinc-800 shadow-inner select-none overflow-x-auto select-none no-scrollbar">
                
                {/* Render White Keys first */}
                <div className="flex flex-1 min-w-[500px]">
                  {NOTES_DATA.map((noteItem, idx) => {
                    const isKeyActive = activeKeys[noteItem.note] || currentPlayedNote === noteItem.note;
                    
                    return (
                      <div
                        key={noteItem.note}
                        onMouseDown={() => handleNoteDown(noteItem.freq, noteItem.note)}
                        onMouseUp={() => handleNoteUp(noteItem.note)}
                        onMouseLeave={() => handleNoteUp(noteItem.note)}
                        onTouchStart={(e) => {
                          e.preventDefault();
                          handleNoteDown(noteItem.freq, noteItem.note);
                        }}
                        onTouchEnd={() => handleNoteUp(noteItem.note)}
                        className={`relative flex-1 group transition-all duration-75 flex flex-col justify-end items-center pb-4 cursor-pointer select-none rounded ${
                          noteItem.isBlack 
                            ? 'hidden' // Skip indexing black keys inside raw white flex flow
                            : isKeyActive
                              ? 'bg-gradient-to-t from-indigo-500 via-indigo-600 to-indigo-700 border-indigo-400 border shadow shadow-indigo-500/20 text-white zinc-clamp'
                              : 'bg-gradient-to-b from-zinc-100 to-zinc-250 border-r border-zinc-300 hover:from-white hover:to-zinc-200 text-zinc-600'
                        }`}
                        style={{ height: '100%', margin: '0 1px' }}
                      >
                        {/* Note Label */}
                        <div className="font-mono font-bold text-[10px] uppercase select-none">
                          {noteItem.note}
                        </div>
                        {/* Keyboard computer key letter */}
                        <div className={`font-mono text-[8px] opacity-60 font-semibold select-none mt-1`}>
                          [{noteItem.keyChar}]
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Render overlay Black keys on absolute layers */}
                <div className="absolute inset-0 flex pointer-events-none min-w-[500px] px-2 select-none">
                  {/* We map notes and place black keys precisely depending on index padding offset! */}
                  {NOTES_DATA.map((noteItem, idx) => {
                    if (!noteItem.isBlack) return null;
                    
                    // Custom calculation mapping to place absolute keys between corresponding white siblings
                    // White layout count is 8. Black keys occur at index 1, 3, 6, 8, 10
                    // We can position them absolutely relative to width percentage.
                    let leftPercent = 0;
                    if (noteItem.note === 'C#4') leftPercent = 9.8;
                    else if (noteItem.note === 'D#4') leftPercent = 22.3;
                    else if (noteItem.note === 'F#4') leftPercent = 47.3;
                    else if (noteItem.note === 'G#4') leftPercent = 59.8;
                    else if (noteItem.note === 'A#4') leftPercent = 72.3;

                    const isKeyActive = activeKeys[noteItem.note] || currentPlayedNote === noteItem.note;

                    return (
                      <div
                        key={noteItem.note}
                        onMouseDown={() => handleNoteDown(noteItem.freq, noteItem.note)}
                        onMouseUp={() => handleNoteUp(noteItem.note)}
                        onMouseLeave={() => handleNoteUp(noteItem.note)}
                        onTouchStart={(e) => {
                          e.preventDefault();
                          handleNoteDown(noteItem.freq, noteItem.note);
                        }}
                        onTouchEnd={() => handleNoteUp(noteItem.note)}
                        className={`absolute h-32 w-8 sm:w-10 z-20 cursor-pointer pointer-events-auto border rounded-b flex flex-col justify-end items-center pb-2 select-none ${
                          isKeyActive
                            ? 'bg-gradient-to-t from-indigo-500 via-indigo-600 to-indigo-700 border-indigo-400'
                            : 'bg-gradient-to-b from-zinc-800 to-zinc-950 border-zinc-950 border'
                        }`}
                        style={{ left: `${leftPercent}%` }}
                      >
                        <span className={`font-mono font-bold text-[8px] select-none ${isKeyActive ? 'text-white' : 'text-zinc-500'}`}>
                          {noteItem.note}
                        </span>
                        <span className={`font-mono text-[7px] select-none mt-0.5 ${isKeyActive ? 'text-white opacity-60' : 'text-zinc-600'}`}>
                          [{noteItem.keyChar}]
                        </span>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
