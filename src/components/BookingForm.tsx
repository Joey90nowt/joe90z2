/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, Sliders, FileAudio, RefreshCw, Calculator, ArrowRight, CornerDownRight } from 'lucide-react';
import { SERVICES } from '../data';
import { BookingSubmission } from '../types';
import { playSynthNoteKey, getAudioContext } from '../lib/audioEngine';

interface BookingFormProps {
  onNewSubmission: (submission: BookingSubmission) => void;
}

export default function BookingForm({ onNewSubmission }: BookingFormProps) {
  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [serviceType, setServiceType] = useState<'mixing' | 'mastering' | 'production' | 'dj' | 'other'>('mastering');
  const [trackCount, setTrackCount] = useState(1);
  const [genre, setGenre] = useState('');
  const [notes, setNotes] = useState('');
  const [isFastPriority, setIsFastPriority] = useState(false);

  // File Upload states
  const [dragActive, setDragActive] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Success receipt state
  const [submittedReceipt, setSubmittedReceipt] = useState<BookingSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Dynamic Quote Calculator formula
  const calculateDynamicPrice = (): number => {
    let basePrice = 45;
    if (serviceType === 'mixing') basePrice = 120;
    else if (serviceType === 'production') basePrice = 350;
    else if (serviceType === 'dj') basePrice = 250;
    else if (serviceType === 'other') basePrice = 50;

    const baseQuote = basePrice * trackCount;
    const speedMultiplier = isFastPriority ? 1.4 : 1.0; // 40% priority charge
    return Math.round(baseQuote * speedMultiplier);
  };

  // Drag and drop events handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAudioFiles(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleAudioFiles(e.target.files[0]);
    }
  };

  const handleAudioFiles = (file: File) => {
    setIsUploading(true);
    setUploadProgress(10);
    
    // Simulate audio stem upload progression
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Play a small cute synthesized verification tick when uploaded
          try {
            getAudioContext();
            const rel = playSynthNoteKey(523.25, 'sine', 1500, false, 1.0); // C5 tick
            setTimeout(rel, 100);
          } catch (e) {
            // safe bypass
          }

          setAttachedFile({
            name: file.name,
            size: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
          });
          return 100;
        }
        return prev + 20;
      });
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !projectTitle) return;

    setIsSubmitting(true);

    const submission: BookingSubmission = {
      id: 'sub-' + Math.random().toString(36).substr(2, 9),
      clientName: name,
      clientEmail: email,
      serviceType,
      projectTitle,
      trackCount,
      genre: genre || 'Electronic',
      estimatedBudget: calculateDynamicPrice(),
      notes: notes,
      fileName: attachedFile?.name || undefined,
      fileSize: attachedFile?.size || undefined,
      submittedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'pending'
    };

    // Simulate submission database network latency
    setTimeout(() => {
      // Trigger success synth chime arpeggio! (C4 -> E4 -> G4 -> C5 chord!)
      try {
        getAudioContext();
        const t1 = playSynthNoteKey(261.63, 'triangle', 1800, true, 2.0); // C4
        setTimeout(() => {
          t1();
          const t2 = playSynthNoteKey(329.63, 'sine', 1800, true, 2.0); // E4
          setTimeout(() => {
            t2();
            const t3 = playSynthNoteKey(392.00, 'triangle', 2000, true, 2.0); // G4
            setTimeout(() => {
              t3();
              const t4 = playSynthNoteKey(523.25, 'sine', 2000, true, 2.0); // C5
              setTimeout(t4, 250);
            }, 100);
          }, 100);
        }, 100);
      } catch (err) {
        // safe bypass
      }

      // Add to parents records state & localStorage DB
      onNewSubmission(submission);
      
      const localDB = JSON.parse(localStorage.getItem('joe90z_bookings') || '[]');
      localDB.unshift(submission);
      localStorage.setItem('joe90z_bookings', JSON.stringify(localDB));

      setSubmittedReceipt(submission);
      setIsSubmitting(false);

      // Clean original form fields
      setName('');
      setEmail('');
      setProjectTitle('');
      setNotes('');
      setAttachedFile(null);
      setUploadProgress(0);
    }, 1500);
  };

  const resetReceiptForm = () => {
    setSubmittedReceipt(null);
  };

  return (
    <section className="py-24 bg-zinc-950 border-t border-zinc-900 text-white relative" id="booking">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/5 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title details */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-indigo-400 uppercase">// STEP INTERFACE: UPLOAD_GATEWAY</span>
            <h2 className="text-3xl md:text-5xl font-mono font-bold tracking-tight mt-2 uppercase">
              SUBMIT AUDIO & STEMS
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-zinc-500 font-mono text-sm max-w-sm md:text-right">
            Calculate instant budget quotes and deploy raw multitracks directly to Joe90z studio.
          </p>
        </div>

        {/* Form Receipt Success Modal view */}
        {submittedReceipt ? (
          <div className="bg-zinc-900/40 border border-emerald-500/30 p-8 rounded-2xl max-w-2xl mx-auto backdrop-blur-sm shadow-2xl relative" id="submission-receipt-success">
            {/* Corner status glowing */}
            <div className="absolute top-0 right-0 p-4 flex items-center space-x-1.5 font-mono text-[9px] text-emerald-400 uppercase tracking-widest">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>STATUS: ROUTED_SUCCESSFULLY</span>
            </div>

            <div className="flex flex-col items-center text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-6 animate-bounce" />
              <h3 className="font-mono text-2xl font-bold uppercase text-white tracking-tight">
                TRANSMISSION COMPLETE
              </h3>
              <p className="mt-2 text-zinc-400 font-mono text-xs max-w-md uppercase">
                Project query filed on <span className="text-zinc-200">{submittedReceipt.submittedAt}</span> // ID: {submittedReceipt.id}
              </p>

              {/* Submission summary list */}
              <div className="w-full mt-8 bg-zinc-950 border border-zinc-900 rounded-xl p-6 text-left space-y-4">
                <span className="font-mono text-[9px] text-zinc-550 uppercase tracking-widest block border-b border-zinc-900 pb-2">
                  SONIC_CALCULATION_SUMMARY
                </span>

                <div className="grid grid-cols-2 gap-y-3 font-mono text-xs text-zinc-400">
                  <div>CLIENT_NAME:</div>
                  <div className="text-zinc-200 text-right font-semibold">{submittedReceipt.clientName}</div>

                  <div>PROJECT_TITLE:</div>
                  <div className="text-zinc-200 text-right text-indigo-400 font-semibold">{submittedReceipt.projectTitle}</div>

                  <div>SERVICE_COMMISSION:</div>
                  <div className="text-zinc-200 text-right uppercase font-semibold">{submittedReceipt.serviceType}ING</div>

                  <div>TOTAL_TRACKS_STEMS:</div>
                  <div className="text-zinc-200 text-right font-bold">{submittedReceipt.trackCount}</div>

                  <div>ESTIMATED_QUOTE_BUDGET:</div>
                  <div className="text-emerald-400 text-right text-base font-extrabold">£{submittedReceipt.estimatedBudget}</div>

                  {submittedReceipt.fileName && (
                    <>
                      <div>UPLOAD_STEM_ARCHIVE:</div>
                      <div className="text-zinc-300 text-right text-[10px] truncate max-w-[200px] inline-block font-semibold">
                        {submittedReceipt.fileName} ({submittedReceipt.fileSize})
                      </div>
                    </>
                  )}
                </div>
              </div>

              <p className="mt-6 text-xs text-zinc-500 leading-relaxed max-w-sm">
                A verification checklist envelope has been dispatched to <span className="text-zinc-300 underline font-semibold">{submittedReceipt.clientEmail}</span>. Joe90z will examine stems and approve within 24 hours.
              </p>

              <button
                onClick={resetReceiptForm}
                className="mt-8 px-6 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded font-mono text-xs tracking-widest text-zinc-400 hover:text-white uppercase transition-all duration-200 cursor-pointer flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>LOAD NEW APPARATUS</span>
              </button>
            </div>
          </div>
        ) : (
          /* Core Booking Form + dynamic quote card grid layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Form Column */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6 bg-zinc-900/20 border border-zinc-800/60 p-6 sm:p-8 rounded-2xl relative" id="stem-submission-form">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Client Name */}
                <div>
                  <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. DJ Shadow"
                    className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded p-3 text-sm focus:outline-none transition-colors"
                  />
                </div>

                {/* Client Email */}
                <div>
                  <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                    Client Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. shadow@dj.com"
                    className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded p-3 text-sm focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Project Title */}
                <div>
                  <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                    Project / Track Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. Midnight Run (Vocal Cut)"
                    className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded p-3 text-sm focus:outline-none transition-colors"
                  />
                </div>

                {/* Music Genre */}
                <div>
                  <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                    Dynamic Music Genre
                  </label>
                  <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    placeholder="e.g. Drum & Bass / Liquid"
                    className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded p-3 text-sm focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Service selection selector */}
              <div>
                <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                  Required Studio Service
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['mastering', 'mixing', 'production', 'dj'] as const).map((servKey) => (
                    <div
                      key={servKey}
                      onClick={() => setServiceType(servKey)}
                      className={`p-3 border rounded text-center cursor-pointer transition-all uppercase font-mono text-xs font-semibold ${
                        serviceType === servKey
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400 shadow shadow-indigo-500/5'
                          : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      {servKey}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Track stems count */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest font-semibold">
                      Number of Songs / Modules
                    </label>
                    <span className="font-mono text-xs font-bold text-indigo-400">
                      {trackCount} {trackCount === 1 ? 'Track' : 'Tracks'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={trackCount}
                    onChange={(e) => setTrackCount(parseInt(e.target.value, 10))}
                    className="w-full h-1 bg-zinc-850 rounded appearance-none cursor-pointer accent-indigo-500 mt-2"
                  />
                  <div className="flex justify-between font-mono text-[8px] text-zinc-650 mt-1 select-none">
                    <span>1</span>
                    <span>3</span>
                    <span>5</span>
                    <span>8</span>
                    <span>10 Tracks</span>
                  </div>
                </div>

                {/* Speed Priority */}
                <div className="flex flex-col justify-end">
                  <div 
                    onClick={() => setIsFastPriority(!isFastPriority)}
                    className={`flex items-center justify-between p-3 border rounded cursor-pointer transition-all select-none hover:bg-zinc-900/40 ${
                      isFastPriority
                        ? 'bg-amber-500/5 border-amber-500/30 text-amber-400'
                        : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2 font-mono text-xs font-semibold">
                      <Calculator className="w-4 h-4 shrink-0" />
                      <span>EXPEDITED PRIORITY (72H)</span>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center p-0.5 ${isFastPriority ? 'border-amber-400' : 'border-zinc-750'}`}>
                      {isFastPriority && <div className="w-full h-full bg-amber-400 rounded-full" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Specific sonics note */}
              <div>
                <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                  Specific Sound References / Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. I want the Reese bass in Helix, but with tighter snare transients. Reference track: Noisia - Shellshock."
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-850 focus:border-indigo-500 rounded p-3 text-sm focus:outline-none transition-colors"
                />
              </div>

              {/* Simulated STEMS DRAG & DROP uploading */}
              <div className="pt-2">
                <label className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest block mb-2 font-semibold">
                  Drag & Drop Audio / Stem Archive (.ZIP / .RAR / .WAV)
                </label>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer select-none ${
                    dragActive
                      ? 'border-indigo-500 bg-indigo-500/5'
                      : attachedFile
                        ? 'border-emerald-500/50 bg-emerald-500/2'
                        : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/20'
                  }`}
                  id="drag-stems-box"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelectChange}
                    className="hidden"
                    accept=".zip,.rar,.tar,.wav,.mp3"
                  />

                  {isUploading ? (
                    <div className="flex flex-col items-center py-2">
                      <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
                      <span className="font-mono text-xs text-zinc-400">UPLOADING_MULTITRACK_STEMS... {uploadProgress}%</span>
                      <div className="w-36 bg-zinc-850 h-1 rounded mt-2 overflow-hidden">
                        <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  ) : attachedFile ? (
                    <div className="flex flex-col items-center py-2 text-emerald-400">
                      <FileAudio className="w-10 h-10 mb-3 text-emerald-500" />
                      <span className="font-mono text-xs font-bold truncate max-w-[280px]">{attachedFile.name}</span>
                      <span className="font-mono text-[10px] text-zinc-500 uppercase mt-1">CONNECTED_AUDIO_SIZE: {attachedFile.size}</span>
                      <span className="font-mono text-[9px] text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-semibold tracking-widest mt-3">STEMS_DEPLOYED</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <UploadCloud className="w-10 h-10 text-zinc-500 mb-3 transition-colors duration-150" />
                      <span className="font-mono text-xs text-zinc-300 font-semibold uppercase">Drop multitracks here or click to select</span>
                      <span className="font-mono text-[9px] text-zinc-550 uppercase tracking-widest block mt-1.5 font-medium">MAX_ARCHIVE_LIMIT: 2GB (.ZIP)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit trigger button */}
              <button
                type="submit"
                disabled={isSubmitting || isUploading}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-mono text-sm tracking-widest uppercase transition-all duration-200 rounded flex items-center justify-center space-x-2 cursor-pointer shadow-xl shadow-indigo-600/10"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin mr-1" />
                    <span>FILING_PROJECT_STEMS...</span>
                  </>
                ) : (
                  <>
                    <span>SUBMIT_PROJECT_MANIFEST</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>

            {/* Right dynamic calculator details summary */}
            <div className="lg:col-span-5 bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 p-6 sm:p-8 rounded-2xl relative select-none shadow-xl sticky top-24" id="visual-pricing-calculator">
              
              <div className="flex items-center space-x-2 font-mono text-[10px] text-zinc-400 uppercase tracking-widest mb-6">
                <Calculator className="w-4 h-4 text-indigo-400" />
                <span>DYNAMIC_BUDGET_ESTIMATOR_V1</span>
              </div>

              <div className="border-b border-zinc-900 pb-5 mb-5">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-wide block">
                  SELECTED COMMISION PLAN
                </span>
                <span className="font-mono text-lg font-bold text-zinc-100 uppercase mt-1 block">
                  {serviceType}ing service
                </span>
                <p className="mt-1.5 text-zinc-400 text-xs leading-relaxed">
                  {serviceType === 'mixing' && SERVICES.find(s => s.id === 'mixing')?.tagline}
                  {serviceType === 'mastering' && SERVICES.find(s => s.id === 'mastering')?.tagline}
                  {serviceType === 'production' && SERVICES.find(s => s.id === 'production')?.tagline}
                  {['dj', 'other'].includes(serviceType) && 'Bespoke hybrid club performance and event curation.'}
                </p>
              </div>

              {/* List of pricing details dynamics */}
              <div className="space-y-3.5 font-mono text-xs text-zinc-500 border-b border-zinc-900 pb-6 mb-6">
                <div className="flex justify-between">
                  <span>Track Count Multiplier:</span>
                  <span className="text-zinc-300">x{trackCount}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Rush Expedited Factor (72H):</span>
                  <span className={isFastPriority ? 'text-amber-400 font-semibold' : 'text-zinc-600'}>
                    {isFastPriority ? '+40%' : 'OFF'}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Stems upload attachment:</span>
                  <span className={attachedFile ? 'text-emerald-400 font-semibold' : 'text-zinc-600'}>
                    {attachedFile ? 'DETECTED' : 'AWAITING_UPLOAD'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span>Revisions Limit:</span>
                  <span className="text-zinc-300">UNLIMITED</span>
                </div>
              </div>

              {/* Total block ticker */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">
                    ESTIMATED TOTAL INVESTEMENT
                  </span>
                  <span className="font-mono text-4xl font-extrabold text-white mt-1 block">
                    £{calculateDynamicPrice()}
                  </span>
                </div>
                <div className="bg-indigo-500/10 border border-indigo-400/25 text-indigo-400 px-3 py-1.5 rounded text-[10px] font-mono tracking-widest font-semibold uppercase">
                  CALC_OK_
                </div>
              </div>

              {/* Analog meter layout aesthetic line */}
              <div className="mt-8 border-t border-zinc-900 pt-6">
                <div className="flex justify-between text-[8px] font-mono text-zinc-500 uppercase tracking-widest mb-1.5 select-none">
                  <span>Audio Latency Load</span>
                  <span>Max Out print</span>
                </div>
                <div className="h-1 bg-zinc-900 rounded-full overflow-hidden flex">
                  {/* Glowing segment lines representing peak meters */}
                  <div className="bg-emerald-500 h-full w-[65%]" />
                  <div className="bg-amber-500 h-full w-[20%]" />
                  <div className="bg-rose-500 h-full w-[15%] animate-pulse" />
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </section>
  );
}
