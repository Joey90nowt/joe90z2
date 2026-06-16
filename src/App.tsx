/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AudioPlayer from './components/AudioPlayer';
import Synthesizer from './components/Synthesizer';
import Services from './components/Services';
import BookingForm from './components/BookingForm';
import AdminPanel from './components/AdminPanel';
import { BookingSubmission } from './types';
import { 
  Sliders, 
  Disc, 
  ShieldAlert, 
  Linkedin, 
  Github, 
  Instagram, 
  ArrowUp,
  SlidersHorizontal
} from 'lucide-react';

export default function App() {
  const [isStudioActive, setIsStudioActive] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [submissions, setSubmissions] = useState<BookingSubmission[]>([]);
  const [isScrollToTopVisible, setIsScrollToTopVisible] = useState(false);

  // Hook into localStorage submissions database
  useEffect(() => {
    const cachedBookings = localStorage.getItem('joe90z_bookings');
    if (cachedBookings) {
      try {
        setSubmissions(JSON.parse(cachedBookings));
      } catch (e) {
        console.error("Failed to parse cached bookings:", e);
      }
    } else {
      // Seed a sample booking so the dashboard has rich content immediately
      const sampleSeed: BookingSubmission[] = [
        {
          id: 'sub-seed01',
          clientName: 'Critical Music Label A&R',
          clientEmail: 'ar@criticalmusic.com',
          serviceType: 'mastering',
          projectTitle: 'Subterranean (VIP Edit)',
          trackCount: 3,
          genre: 'Drum & Bass',
          estimatedBudget: 135,
          notes: 'Looking for that extremely heavy Noisia-esque sub-bass saturation and dynamic limiting. Needs to play clean on big festival club systems.',
          fileName: 'subs_stems_v4_critical_24bit.zip',
          fileSize: '412.50 MB',
          submittedAt: '12 Jun 2026, 14:32',
          status: 'reviewed'
        },
        {
          id: 'sub-seed02',
          clientName: 'Anjunadeep Records',
          clientEmail: 'stems@anjunadeep.com',
          serviceType: 'mixing',
          projectTitle: 'Ethereal Rising (Full Stems)',
          trackCount: 1,
          genre: 'Melodic Techno',
          estimatedBudget: 120,
          notes: 'Precision balance required on progressive synths and warm atmospheric pads. Please treatment vocal frequencies with fine dynamic filters.',
          fileName: 'ethereal_stems_pack_96khz.zip',
          fileSize: '890.10 MB',
          submittedAt: '14 Jun 2026, 09:12',
          status: 'pending'
        }
      ];
      localStorage.setItem('joe90z_bookings', JSON.stringify(sampleSeed));
      setSubmissions(sampleSeed);
    }

    // Scroll to top display tracking
    const toggleVisibility = () => {
      if (window.scrollY > 500) {
        setIsScrollToTopVisible(true);
      } else {
        setIsScrollToTopVisible(false);
      }
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const handleNewSubmission = (newSub: BookingSubmission) => {
    setSubmissions(prev => [newSub, ...prev]);
  };

  const handleUpdateStatus = (id: string, nextStatus: 'pending' | 'reviewed' | 'accepted') => {
    const updated = submissions.map(sub => {
      if (sub.id === id) {
        return { ...sub, status: nextStatus };
      }
      return sub;
    });
    setSubmissions(updated);
    localStorage.setItem('joe90z_bookings', JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setSubmissions([]);
    localStorage.removeItem('joe90z_bookings');
  };

  const handlePlayActiveState = () => {
    setIsStudioActive(true);
  };

  const handleStopActiveState = () => {
    setIsStudioActive(false);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-indigo-500/35 overflow-x-hidden antialiased">
      
      {/* Floating Sticky Navigation Bar */}
      <Navbar 
        isStudioActive={isStudioActive} 
        onAdminToggle={() => setIsAdminOpen(!isAdminOpen)}
        showAdminLink={true}
      />

      {/* Main Container Layout */}
      <main className="flex-grow">
        
        {/* Dynamic sections */}
        <Hero onStartExploration={() => setIsStudioActive(true)} />
        
        <AudioPlayer onStudioStateChange={setIsStudioActive} />

        <Synthesizer onSynthPlay={handlePlayActiveState} />

        <Services />

        <BookingForm onNewSubmission={handleNewSubmission} />

      </main>

      {/* Design-forward Professional Dark Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-900/80 py-16 text-zinc-500 relative select-none">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-zinc-900/10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-zinc-900/60 pb-12">
            
            {/* Column 1: Info */}
            <div className="md:col-span-2">
              <span className="font-mono text-zinc-200 text-lg font-bold tracking-widest uppercase block select-none">
                JOE<span className="text-indigo-400">90Z</span>
              </span>
              <p className="mt-4 text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-sm">
                London-based electronic artist, remix engineer, and sonic consultant. Bridging the gap between gritty UK underground sub-dynamics and pristine high-fidelity commercial loudness prints.
              </p>
              
              <div className="flex items-center space-x-4 mt-6">
                <a href="#github" className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 hover:border-zinc-700 rounded-full transition-colors duration-150 text-zinc-400 hover:text-indigo-400">
                  <Github className="w-4 h-4" />
                </a>
                <a href="#instagram" className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 hover:border-zinc-700 rounded-full transition-colors duration-150 text-zinc-400 hover:text-indigo-400">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="#linkedin" className="p-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 hover:border-zinc-700 rounded-full transition-colors duration-150 text-zinc-400 hover:text-indigo-400">
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest block mb-4 font-bold">
                // SYSTEM NAVIGATION
              </span>
              <ul className="space-y-2.5 font-mono text-xs">
                <li>
                  <a href="#mixes" className="hover:text-indigo-400 transition-colors block">// MIXER_RIGS</a>
                </li>
                <li>
                  <a href="#synth" className="hover:text-indigo-400 transition-colors block">// OSC_INTERFACE</a>
                </li>
                <li>
                  <a href="#services" className="hover:text-indigo-400 transition-colors block">// LABELS_SERVICES</a>
                </li>
                <li>
                  <a href="#booking" className="hover:text-indigo-400 transition-colors block">// SUBMIT_STEMS</a>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact */}
            <div>
              <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest block mb-4 font-bold">
                // SECURE COMMS
              </span>
              <ul className="space-y-2.5 text-xs">
                <li className="font-mono text-[10px] text-zinc-600 block">// DIRECT_ENVELOPE</li>
                <li>
                  <span className="text-zinc-300 font-semibold block transition-colors mt-0.5 select-all">deejayjoe90z@gmail.com</span>
                </li>
                <li className="pt-2 font-mono text-[10px] text-zinc-650 flex items-center space-x-1.5 justify-start">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span>STUDIO: ONLINE_STANDBY</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Copyright & Core Admin Console trigger */}
          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs gap-4 font-mono">
            <div className="text-center sm:text-left">
              <span>© {new Date().getFullYear()} JOE90Z. ALL TRADEMARKS REGISTERED.</span>
              <span className="block sm:inline sm:ml-2 text-zinc-650 uppercase text-[10px]">// DESIGNED FOR ELECTRONIC REINFORCEMENT</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setIsAdminOpen(true)}
                className="hover:text-amber-400 hover:border-amber-400/50 duration-150 flex items-center space-x-1 border border-zinc-850 px-2.5 py-1 bg-zinc-900/40 rounded cursor-pointer text-[10px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
                <span>[ADM_PORT]</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Secret Floating Admin Submissions Console overlay drawer */}
      {isAdminOpen && (
        <AdminPanel
          onClose={() => setIsAdminOpen(false)}
          submissionsList={submissions}
          onUpdateStatus={handleUpdateStatus}
          onClearAll={handleClearAll}
        />
      )}

      {/* Persistent floating Scroll to Top locator */}
      {isScrollToTopVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-45 p-3 bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-indigo-400 hover:border-zinc-700 hover:-translate-y-0.5 rounded-full transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-sm"
          title="Scroll To Peak"
          id="scroll-to-top-btn"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

    </div>
  );
}
