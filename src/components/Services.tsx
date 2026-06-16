/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sliders, Disc, Music, Check, Star, ShieldCheck } from 'lucide-react';
import { SERVICES, LABELS_RELEASES } from '../data';

export default function Services() {
  return (
    <section className="py-24 bg-zinc-950 border-t border-zinc-900 text-white relative" id="services">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/5 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-indigo-400 uppercase">// STUDIO SERVICES & COMMISSION AGENCY</span>
            <h2 className="text-3xl md:text-5xl font-mono font-bold tracking-tight mt-2 uppercase">
              LABELS & CREDENTIALS
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-zinc-500 font-mono text-sm max-w-sm md:text-right">
            Industry standard stem treatment, analog saturation molding, and bespoke electronic arrangement.
          </p>
        </div>

        {/* Labels & Residency Marquee Strip */}
        <div className="mb-20">
          <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-[0.2em] block mb-5 select-none">
            COMMERCIAL AFFILIATIONS & RADIO SHOWS
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {LABELS_RELEASES.map((label, idx) => (
              <div 
                key={idx}
                className="bg-zinc-900/20 border border-zinc-900 px-6 py-5 rounded-lg text-center backdrop-blur-sm hover:border-zinc-800 hover:bg-zinc-900/40 transition-all duration-350 select-none group"
              >
                <h4 className="font-mono text-sm sm:text-base font-bold text-zinc-200 group-hover:text-indigo-400 transition-colors">
                  {label.name}
                </h4>
                <p className="font-mono text-[10px] text-zinc-500 mt-1 uppercase tracking-wider">
                  {label.role}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Core Services Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="services-cards-grid">
          {SERVICES.map((serv) => {
            return (
              <div
                key={serv.id}
                className="bg-zinc-900/20 border border-zinc-800/60 hover:border-zinc-700/80 p-8 rounded-2xl flex flex-col justify-between transition-all duration-300 relative group overflow-hidden shadow-xl"
              >
                {/* Visual Glow Core behind */}
                <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-indigo-500/5 blur-xl group-hover:bg-indigo-500/10 transition-colors" />

                <div>
                  {/* Service Icon Matcher */}
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 flex items-center justify-center mb-6">
                    {serv.iconName === 'sliders' && <Sliders className="w-6 h-6" />}
                    {serv.iconName === 'disc' && <Disc className="w-6 h-6" />}
                    {serv.iconName === 'music' && <Music className="w-6 h-6" />}
                  </div>

                  {/* Title and tags */}
                  <h3 className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-white uppercase">
                    {serv.title}
                  </h3>
                  <p className="font-mono text-xs text-indigo-400 mt-1 uppercase font-semibold tracking-wider">
                    {serv.tagline}
                  </p>

                  <p className="mt-4 text-zinc-400 text-sm leading-relaxed">
                    {serv.description}
                  </p>

                  {/* Features Bullets */}
                  <div className="mt-6 border-t border-zinc-800/50 pt-6">
                    <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest block mb-3 font-semibold">
                      // DELIVERABLES
                    </span>
                    <ul className="space-y-2.5">
                      {serv.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start text-zinc-350 text-xs">
                          <Check className="w-3.5 h-3.5 text-indigo-400 mr-2 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Pricing panel */}
                <div className="mt-8 pt-6 border-t border-zinc-800/50 flex items-end justify-between">
                  <div>
                    <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-wide block">
                      INVESTMENT BASE RATE
                    </span>
                    <span className="font-mono text-2xl sm:text-3xl font-extrabold text-white">
                      £{serv.basePrice}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider ml-1">
                      {serv.priceSuffix}
                    </span>
                  </div>
                  
                  <button 
                    onClick={() => {
                      const formElement = document.getElementById('booking');
                      if (formElement) {
                        formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="font-mono text-xs text-indigo-400 hover:text-white border border-indigo-400/20 hover:border-indigo-400 px-3 py-1.5 rounded transition-all cursor-pointer bg-indigo-500/5 hover:bg-indigo-600 shadow"
                  >
                    CALCULATE QUOTE
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* Quality Guarantee Callout banner */}
        <div className="mt-16 bg-gradient-to-r from-zinc-900/60 to-zinc-950 border border-zinc-800/50 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-mono text-sm sm:text-base font-bold text-zinc-100 uppercase">
                100% SATISFACTION PRINT GUARANTEE
              </h4>
              <p className="text-zinc-500 text-xs sm:text-sm mt-0.5">
                We work on your mixes until they sound exactly as requested or you get a full print refund.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-1 font-mono text-xs text-zinc-400 bg-zinc-950 border border-zinc-850 px-3.5 py-1.5 rounded-lg select-none">
            <Star className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
            <span className="font-bold text-white">5.0</span>
            <span className="text-zinc-600">/5.0 Client rating across 250+ releases</span>
          </div>
        </div>

      </div>
    </section>
  );
}
