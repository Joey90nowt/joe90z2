/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, Clock, Activity, Disc3 } from 'lucide-react';
import { INITIAL_TRACKS, TRACK_COVER_PLACEHOLDER } from '../data';
import { Track } from '../types';
import { 
  getAudioContext, 
  getAnalyserData, 
  startSynthesizedTrack, 
  stopAllSynthesizedAudio 
} from '../lib/audioEngine';

interface AudioPlayerProps {
  onStudioStateChange: (isPlaying: boolean) => void;
}

export default function AudioPlayer({ onStudioStateChange }: AudioPlayerProps) {
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 120 (seconds)
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [trackProgressInterval, setTrackProgressInterval] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentTrack = tracks[currentTrackIndex];
  const animationFrameRef = useRef<number | null>(null);

  // Initialize and handle play/pause
  useEffect(() => {
    if (isPlaying) {
      onStudioStateChange(true);
      // Trigger Web Audio API synthesis
      try {
        startSynthesizedTrack(currentTrack.id, currentTrack.bpm, (step) => {
          setActiveStep(step);
        });
      } catch (err) {
        console.error("Audio synthesiser initialization failed:", err);
      }

      // Simulate timeline progress based on BPM/Track duration
      const totalSeconds = parseDurationToSeconds(currentTrack.duration);
      const interval = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= totalSeconds) {
            handleNext(); // Loop to next track on completion
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
      setTrackProgressInterval(interval);

    } else {
      stopAllSynthesizedAudio();
      onStudioStateChange(false);
      if (trackProgressInterval) {
        clearInterval(trackProgressInterval);
        setTrackProgressInterval(null);
      }
    }

    return () => {
      stopAllSynthesizedAudio();
      if (trackProgressInterval) clearInterval(trackProgressInterval);
    };
  }, [isPlaying, currentTrackIndex]);

  // Adjust volume
  useEffect(() => {
    try {
      const { master } = getAudioContext();
      if (master) {
        const v = isMuted ? 0 : volume / 100;
        master.gain.setValueAtTime(v * 0.45, getAudioContext().ctx.currentTime); // keep max scaling safe
      }
    } catch (e) {
      // safe bypass
    }
  }, [volume, isMuted]);

  // Waveform visualization animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sizing canvas properly
    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 600;
      canvas.height = 120;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const drawVisualizer = () => {
      animationFrameRef.current = requestAnimationFrame(drawVisualizer);
      const width = canvas.width;
      const height = canvas.height;

      // Clean background with dark glass fade
      ctx.fillStyle = 'rgba(9, 9, 11, 0.2)';
      ctx.fillRect(0, 0, width, height);

      // Fetch audio spectrum data
      const data = getAnalyserData();
      const hasAudioData = isPlaying && data.reduce((a, b) => a + b, 0) > 0;

      // Waveform center line
      ctx.beginPath();
      ctx.lineWidth = 2.5;

      if (hasAudioData) {
        // Draw real-time reactive sound frequency bars (glowing lines)
        const barWidth = (width / data.length) * 1.5;
        let x = 0;

        for (let i = 0; i < data.length; i++) {
          const percent = data[i] / 255;
          const barHeight = percent * height * 0.95;

          // Vibrant color gradient selection based on index (purple to cyan core)
          const grad = ctx.createLinearGradient(0, height / 2 - barHeight / 2, 0, height / 2 + barHeight / 2);
          grad.addColorStop(0, '#818cf8'); // Indigo
          grad.addColorStop(0.5, '#4f46e5'); // Purple
          grad.addColorStop(1, '#06b6d4'); // Cyan

          ctx.fillStyle = grad;
          ctx.fillRect(x, height / 2 - barHeight / 2, barWidth - 1, barHeight);
          
          x += barWidth;
        }

        // Add a running center glow laser line
        ctx.strokeStyle = '#6366f1';
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();

      } else {
        // Idling smooth futuristic wave using math
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
        const timeFactor = Date.now() * 0.0035;
        
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          // Multiphase sine waves overlapping for organic visual flow
          const y = height / 2 + 
            Math.sin(x * 0.008 + timeFactor) * 15 + 
            Math.cos(x * 0.02 - timeFactor * 0.5) * 6;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          const y = height / 2 + 
            Math.sin(x * 0.015 - timeFactor * 0.8) * 10 + 
            Math.cos(x * 0.005 + timeFactor * 1.2) * 4;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
    };

    drawVisualizer();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying]);

  const parseDurationToSeconds = (dur: string): number => {
    const parts = dur.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  };

  const formatTime = (secs: number): string => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    // Initiate audio context context on first click interaction safely
    getAudioContext();
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setProgress(0);
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setActiveStep(0);
  };

  const handlePrev = () => {
    setProgress(0);
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setActiveStep(0);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProgress(parseInt(e.target.value, 10));
  };

  return (
    <section className="py-24 bg-zinc-950 text-white relative border-t border-zinc-900" id="mixes">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/15 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-indigo-400 uppercase">// APPARATUS: MIXES & WORKFLOWS</span>
            <h2 className="text-3xl md:text-5xl font-mono font-bold tracking-tight mt-2 uppercase">
              STUDIO PLAYBACK
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-zinc-500 font-mono text-sm max-w-sm md:text-right">
            Programmatic DSP synthesis engine configured to broadcast 16-step patterns in real-time.
          </p>
        </div>

        {/* Master Audio Rig Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Current Track Details & Waveform Visualizer */}
          <div className="lg:col-span-7 bg-zinc-900/40 border border-zinc-800/80 p-6 sm:p-8 rounded-xl backdrop-blur-sm shadow-2xl relative overflow-hidden" id="player-rig-box">
            
            {/* Gloss grid detail */}
            <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-zinc-600 uppercase tracking-widest select-none">
              HW: VIRTUAL_PATCH_R1
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center space-y-6 sm:space-y-0 sm:space-x-6">
              {/* Rotating Cover Art */}
              <div className="relative group w-32 h-32 sm:w-36 sm:h-36 mx-auto sm:mx-0 flex-shrink-0">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className={`w-full h-full object-cover rounded-md border border-zinc-800 shadow-xl transition-transform duration-[4000ms] ease-linear ${isPlaying ? 'rotate-360' : ''}`}
                  style={{ animationIterationCount: 'infinite' }}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                  <Activity className="w-10 h-10 text-indigo-400 animate-pulse" />
                </div>
              </div>

              {/* Text Meta */}
              <div className="text-center sm:text-left flex-grow">
                <div className="inline-block px-2.5 py-0.5 bg-indigo-500/10 border border-indigo-500/25 rounded text-[10px] font-mono font-semibold text-indigo-400 uppercase tracking-widest mb-2 shadow shadow-indigo-500/5">
                  {currentTrack.genre}
                </div>
                <h3 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-white uppercase flex items-center justify-center sm:justify-start">
                  {currentTrack.title}
                  {isPlaying && <Disc3 className="w-5 h-5 text-indigo-500 animate-spin ml-2 inline" />}
                </h3>
                <p className="mt-1 text-zinc-500 text-xs sm:text-sm font-mono tracking-widest">
                  BPM: <span className="text-zinc-300 font-bold">{currentTrack.bpm}</span> // DURATION: <span className="text-zinc-300 font-bold">{currentTrack.duration}</span>
                </p>
                <p className="mt-3 text-zinc-400 text-xs leading-relaxed max-w-md sm:mx-0 mx-auto">
                  {currentTrack.description}
                </p>
              </div>
            </div>

            {/* Waveform Canvas Element */}
            <div className="mt-8 bg-zinc-950/80 border border-zinc-900 rounded-lg p-3 relative overflow-hidden" id="visualizer-container">
              <canvas ref={canvasRef} className="w-full h-[120px] rounded block bg-zinc-950" />
              <div className="absolute bottom-2 left-4 flex items-center space-x-1.5 pointer-events-none">
                <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">
                  DSP_FREQ_OUT (FFT_256)
                </span>
              </div>
            </div>

            {/* 16-Step Pattern Sequencer Visual Track Indicator */}
            <div className="mt-6 border-t border-zinc-800/60 pt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest flex items-center">
                  <Clock className="w-3.5 h-3.5 text-indigo-400 mr-1.5 animate-spin" style={{ animationDuration: '6s' }} />
                  Pattern Step Tracer [16-Step grid]
                </span>
                <span className="font-mono text-[10px] text-indigo-300 tracking-wider">
                  STEP: {(activeStep + 1).toString().padStart(2, '0')}/16
                </span>
              </div>
              <div className="grid grid-cols-8 sm:grid-cols-16 gap-2" id="sequencer-steps-grid">
                {Array.from({ length: 16 }).map((_, stepIdx) => (
                  <div
                    key={stepIdx}
                    className={`h-4 border rounded transition-all duration-100 flex items-center justify-center font-mono text-[8px] select-none ${
                      activeStep === stepIdx && isPlaying
                        ? 'bg-gradient-to-t from-indigo-600 to-indigo-400 border-indigo-400 text-white scale-102 font-bold shadow-lg shadow-indigo-500/20'
                        : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-600'
                    }`}
                  >
                    {(stepIdx + 1).toString().padStart(2, '0')}
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline Progress Bar */}
            <div className="mt-6">
              <input
                type="range"
                min="0"
                max={parseDurationToSeconds(currentTrack.duration)}
                value={progress}
                onChange={handleProgressChange}
                disabled={!isPlaying}
                className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-colors disabled:opacity-40"
              />
              <div className="flex justify-between font-mono text-xs text-zinc-500 mt-2">
                <span>{formatTime(progress)}</span>
                <span>{currentTrack.duration}</span>
              </div>
            </div>

            {/* Controls Bar */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950/40 p-4 border border-zinc-800/40 rounded-lg">
              
              {/* Media buttons */}
              <div className="flex items-center space-x-4">
                <button 
                  onClick={handlePrev} 
                  className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer rounded hover:bg-zinc-900"
                  title="Previous Track"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                <button
                  onClick={handlePlayPause}
                  className="p-3.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-full transition-all duration-300 shadow-md shadow-indigo-600/10 hover:scale-105 cursor-pointer flex items-center justify-center"
                  title={isPlaying ? "Pause Synth Grid" : "Play Synth Grid"}
                >
                  {isPlaying ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white translate-x-0.5" />}
                </button>
                <button 
                  onClick={handleNext} 
                  className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer rounded hover:bg-zinc-900"
                  title="Next Track"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Volume sliders */}
              <div className="flex items-center space-x-3 w-full sm:w-auto mt-2 sm:mt-0 justify-end">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-zinc-400 hover:text-white transition-colors p-1.5 hover:bg-zinc-900 rounded"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => {
                    setVolume(parseInt(e.target.value, 10));
                    setIsMuted(false);
                  }}
                  className="w-24 sm:w-28 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-colors"
                />
                <span className="font-mono text-xs text-zinc-400 w-8 text-right select-none">
                  {isMuted ? 'MUTE' : `${volume}%`}
                </span>
              </div>

            </div>

          </div>

          {/* RIGHT: High-fidelity Tracklist selection */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-mono text-xs font-semibold tracking-widest text-zinc-400 uppercase">// AVAILABLE_PATCH_BANKS</h3>
            
            <div className="space-y-3" id="player-tracklist">
              {tracks.map((track, idx) => {
                const isActive = idx === currentTrackIndex;
                const isThisPlaying = isActive && isPlaying;
                
                return (
                  <div
                    key={track.id}
                    onClick={() => {
                      if (idx !== currentTrackIndex) {
                        setCurrentTrackIndex(idx);
                        setIsPlaying(true);
                      } else {
                        handlePlayPause();
                      }
                    }}
                    className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer flex items-center justify-between group select-none ${
                      isActive 
                        ? 'bg-indigo-500/5' + (isThisPlaying ? ' border-indigo-500/65 shadow-lg shadow-indigo-500/5' : ' border-zinc-700')
                        : 'bg-zinc-900/30 hover:bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700/60'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      {/* Left icon marker */}
                      <div className={`w-10 h-10 rounded-md border flex items-center justify-center transition-all ${
                        isActive 
                          ? 'bg-indigo-500/10 border-indigo-400/30 text-indigo-400' 
                          : 'bg-zinc-950 border-zinc-800 text-zinc-500 group-hover:text-zinc-300 group-hover:border-zinc-700'
                      }`}>
                        {isThisPlaying ? (
                          <Activity className="w-5 h-5 animate-pulse" />
                        ) : (
                          <Music className="w-5 h-5" />
                        )}
                      </div>

                      {/* Info core */}
                      <div>
                        <h4 className={`font-mono text-sm font-bold tracking-tight transition-colors ${isActive ? 'text-indigo-400' : 'text-zinc-200 group-hover:text-white'}`}>
                          {track.title}
                        </h4>
                        <p className="font-mono text-[10px] text-zinc-500 mt-0.5 uppercase tracking-wide">
                          {track.genre} // BPM: {track.bpm}
                        </p>
                      </div>
                    </div>

                    {/* Right timing details */}
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-xs text-zinc-500">
                        {track.duration}
                      </span>
                      <div className={`w-2.5 h-2.5 rounded-full transition-all ${isThisPlaying ? 'bg-indigo-500 shadow shadow-indigo-500 animate-ping' : 'bg-transparent border border-zinc-800'}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
