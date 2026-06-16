/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowDown, Disc, Headphones, ChevronDown } from 'lucide-react';
import { HERO_IMAGE } from '../data';

interface HeroProps {
  onStartExploration: () => void;
}

export default function Hero({ onStartExploration }: HeroProps) {
  const scrollToNext = () => {
    const nextElem = document.getElementById('mixes');
    if (nextElem) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = nextElem.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-zinc-950 pt-16 select-none" id="hero-section">
      {/* Background Image with dramatic linear overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_IMAGE}
          alt="Joe90z Performance"
          className="w-full h-full object-cover object-center opacity-40 scale-105 filter saturate-50 brightness-75 animate-pulse"
          style={{ animationDuration: '8s' }}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/40" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-zinc-950/40 to-zinc-950" />
        
        {/* Subtle digital scanning lines */}
        <div 
          className="absolute inset-0 opacity-1 pointer-events-none mix-blend-overlay bg-repeat"
          style={{ 
            backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)', 
            backgroundSize: '100% 4px' 
          }} 
        />
      </div>

      {/* Hero content container */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Release tag */}
        <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-full mb-6 backdrop-blur-sm shadow-lg shadow-indigo-500/5 animate-fade-in">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          <span className="font-mono text-[10px] sm:text-xs font-semibold tracking-widest text-indigo-300 uppercase">
            NOW_VIRTUALISING: LONDON ELECTRONIC ENGINE
          </span>
        </div>

        {/* Master Name Header */}
        <h1 className="font-mono text-5xl sm:text-7xl md:text-9xl font-extrabold tracking-[0.2em] text-white uppercase relative">
          JOE<span className="text-zinc-400 tracking-[0.22em]">90</span><span className="text-indigo-500">Z</span>
          <div className="absolute -inset-1 blur-2xl opacity-10 bg-indigo-500 animate-pulse" />
        </h1>

        {/* Dynamic subtext */}
        <p className="mt-8 text-sm sm:text-base md:text-lg max-w-2xl text-zinc-400 font-medium tracking-wide">
          Elevating electronic sound systems. Specialist in heavy breakbeat arrangements, UK underground dynamics, and pristine, club-ready mixing & mastering.
        </p>

        {/* Stats bar */}
        <div className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-8 max-w-3xl w-full border-t border-b border-zinc-900/60 py-6 font-mono text-zinc-500 text-xs sm:text-sm">
          <div>
            <span className="block text-zinc-300 font-bold text-lg sm:text-xl">12+ YEARS</span>
            <span>EXPERIENCE</span>
          </div>
          <div>
            <span className="block text-indigo-400 font-bold text-lg sm:text-xl">PRECISION</span>
            <span>ANALOG & DSP GEAR</span>
          </div>
          <div className="col-span-2 sm:col-span-1 border-t border-zinc-900/40 sm:border-t-0 pt-4 sm:pt-0">
            <span className="block text-zinc-300 font-bold text-lg sm:text-xl">LONDON, UK</span>
            <span>STUDIO BASE</span>
          </div>
        </div>

        {/* Action Button layout */}
        <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          <button 
            onClick={scrollToNext}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-sm tracking-widest uppercase transition-all duration-300 shadow-xl shadow-indigo-600/10 cursor-pointer hover:-translate-y-0.5 rounded flex items-center justify-center space-x-2"
          >
            <Headphones className="w-4 h-4 mr-1 animate-pulse" />
            <span>CONNECT AUDIO LINK</span>
          </button>
          
          <button 
            onClick={() => {
              const bookingElement = document.getElementById('booking');
              if (bookingElement) {
                bookingElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="w-full sm:w-auto px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-mono text-sm tracking-widest uppercase border border-zinc-800 transition-all duration-300 cursor-pointer rounded flex items-center justify-center space-x-2"
          >
            <Disc className="w-4 h-4 mr-1 animate-spin" style={{ animationDuration: '4s' }} />
            <span>SUBMIT AUDIO STEMS</span>
          </button>
        </div>
      </div>

      {/* Down chevron indicator */}
      <div 
        onClick={scrollToNext} 
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer text-zinc-600 hover:text-indigo-400 transition-colors z-20 group"
      >
        <span className="font-mono text-[9px] uppercase tracking-widest mb-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
          SCROLL_TO_GRID
        </span>
        <ChevronDown className="w-5 h-5 animate-bounce" />
      </div>
    </section>
  );
}
