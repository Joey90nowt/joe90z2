/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Disc, Menu, X, Radio, Sliders } from 'lucide-react';

interface NavbarProps {
  isStudioActive: boolean;
  onAdminToggle: () => void;
  showAdminLink: boolean;
}

export default function Navbar({ isStudioActive, onAdminToggle, showAdminLink }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-zinc-950/75 backdrop-blur-md border-b border-zinc-900/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
          className="flex items-center space-x-3 cursor-pointer group select-none"
          id="nav-logo"
        >
          <div className="relative">
            <Disc className={`w-8 h-8 text-indigo-500 transition-transform duration-1000 ${isStudioActive ? 'animate-spin' : 'group-hover:rotate-180'}`} />
            <div className={`absolute inset-0 bg-indigo-500/20 blur-md rounded-full transition-opacity duration-300 ${isStudioActive ? 'opacity-100' : 'opacity-0'}`} />
          </div>
          <span className="font-mono text-xl font-bold tracking-widest text-zinc-100 uppercase sm:block">
            JOE<span className="text-indigo-400">90Z</span>
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8" id="desktop-nav">
          <button onClick={() => scrollToSection('mixes')} className="text-zinc-400 hover:text-indigo-400 font-mono text-sm tracking-wider transition-colors cursor-pointer">
            // MIXESTATIONS
          </button>
          <button onClick={() => scrollToSection('synth')} className="text-zinc-400 hover:text-indigo-400 font-mono text-sm tracking-wider transition-colors cursor-pointer">
            // VIRTUAL_SYNTH
          </button>
          <button onClick={() => scrollToSection('services')} className="text-zinc-400 hover:text-indigo-400 font-mono text-sm tracking-wider transition-colors cursor-pointer text-left">
            // LABELS_SERVICES
          </button>
          <button onClick={() => scrollToSection('booking')} className="text-zinc-400 hover:text-indigo-400 font-mono text-sm tracking-wider transition-colors cursor-pointer">
            // SUBMIT_STEMS
          </button>
          
          {showAdminLink && (
            <button 
              onClick={onAdminToggle} 
              className="text-amber-400 hover:text-amber-300 font-mono text-sm tracking-wider transition-colors flex items-center space-x-1 border border-amber-500/30 px-2 py-0.5 rounded bg-amber-500/5 cursor-pointer"
            >
              <Sliders className="w-3 h-3" />
              <span>[ADMIN]</span>
            </button>
          )}
        </nav>

        {/* Live Studio Indicator */}
        <div className="hidden lg:flex items-center space-x-3 bg-zinc-900/60 px-4 py-2 border border-zinc-800/80 rounded-full select-none" id="live-indicator-container">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isStudioActive ? 'animate-ping bg-emerald-400' : 'bg-rose-500'}`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isStudioActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
          </span>
          <span className="font-mono text-xs text-zinc-300 uppercase tracking-widest">
            {isStudioActive ? (
              <span className="text-emerald-400 flex items-center space-x-1">
                <Radio className="w-3.5 h-3.5 animate-pulse inline mr-1" /> STUDIO_LIVE: 1 LSNR
              </span>
            ) : (
              'STUDIO_STANDBY'
            )}
          </span>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center space-x-4">
          {showAdminLink && (
            <button 
              onClick={onAdminToggle} 
              className="text-amber-500 hover:text-amber-400 font-mono text-xs tracking-wider border border-amber-500/30 px-2 py-1 rounded bg-amber-500/5"
            >
              [ADM]
            </button>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-zinc-400 hover:text-zinc-200 focus:outline-none focus:text-zinc-200"
            id="mobile-menu-btn"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div 
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-zinc-950 border-b border-zinc-900 ${isOpen ? 'max-h-72 border-t border-zinc-900' : 'max-h-0'}`}
        id="mobile-nav"
      >
        <div className="px-4 pt-2 pb-6 space-y-4">
          <button
            onClick={() => scrollToSection('mixes')}
            className="block w-full text-left font-mono text-sm tracking-wider text-zinc-300 hover:text-indigo-400 border-b border-zinc-900/55 pb-2"
          >
            // MIXESTATIONS
          </button>
          <button
            onClick={() => scrollToSection('synth')}
            className="block w-full text-left font-mono text-sm tracking-wider text-zinc-300 hover:text-indigo-400 border-b border-zinc-900/55 pb-2"
          >
            // VIRTUAL_SYNTH
          </button>
          <button
            onClick={() => scrollToSection('services')}
            className="block w-full text-left font-mono text-sm tracking-wider text-zinc-300 hover:text-indigo-400 border-b border-zinc-900/55 pb-2"
          >
            // LABELS_SERVICES
          </button>
          <button
            onClick={() => scrollToSection('booking')}
            className="block w-full text-left font-mono text-sm tracking-wider text-zinc-300 hover:text-indigo-400"
          >
            // SUBMIT_STEMS
          </button>
        </div>
      </div>
    </header>
  );
}
