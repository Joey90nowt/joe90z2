/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Trash2, CheckCircle2, ListFilter, Calendar, DollarSign, Sliders, Database, Eye } from 'lucide-react';
import { BookingSubmission } from '../types';

interface AdminPanelProps {
  onClose: () => void;
  submissionsList: BookingSubmission[];
  onUpdateStatus: (id: string, nextStatus: 'pending' | 'reviewed' | 'accepted') => void;
  onClearAll: () => void;
}

export default function AdminPanel({ onClose, submissionsList, onUpdateStatus, onClearAll }: AdminPanelProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedSub, setSelectedSub] = useState<BookingSubmission | null>(null);

  // Filter lists based on selected type
  const filteredSubmissions = filterType === 'all' 
    ? submissionsList 
    : submissionsList.filter(s => s.serviceType === filterType);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden shadow-2xl relative"
        id="admin-dashboard-container"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-400" />
        
        {/* Header toolbar details */}
        <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-2 rounded">
              <Sliders className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="font-mono text-xl font-bold tracking-tight text-zinc-100 uppercase flex items-center">
                STUDIO_ADMIN_CONSOLE <span className="text-xs bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded ml-2 border border-amber-500/20">V1.0</span>
              </h2>
              <p className="text-xs text-zinc-500 font-mono uppercase mt-0.5">
                Monitoring live stem uploads and client budget formulations.
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-1.5 bg-zinc-900 hover:bg-zinc-850 duration-150 rounded-full border border-zinc-800 hover:border-zinc-700 cursor-pointer"
          >
            <X className="w-5 h-5 text-zinc-400 hover:text-white" />
          </button>
        </div>

        {/* Core panel content */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
          
          {/* Left panel: list of submissions */}
          <div className="lg:col-span-7 border-r border-zinc-900 p-6 flex flex-col h-full overflow-hidden">
            {/* Toolbar filter */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <div className="flex items-center space-x-2 font-mono text-xs text-zinc-400 select-none">
                <ListFilter className="w-4 h-4 text-amber-400" />
                <span>FILTER COMMISSIONS:</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {(['all', 'mastering', 'mixing', 'production', 'dj'] as const).map(fKey => (
                  <button
                    key={fKey}
                    onClick={() => setFilterType(fKey)}
                    className={`font-mono text-[10px] px-2.5 py-1 rounded transition-colors uppercase cursor-pointer ${
                      filterType === fKey
                        ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold'
                        : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-900'
                    }`}
                  >
                    {fKey}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable grid listing entries */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 pb-4" id="admin-entries-feed">
              {filteredSubmissions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-zinc-950 border border-zinc-900 rounded-xl select-none">
                  <Database className="w-12 h-12 text-zinc-700 mb-3" />
                  <p className="font-mono text-sm text-zinc-500">NO ACTIVE SUBMISSIONS REGISTERED</p>
                  <p className="text-zinc-650 text-xs mt-1 max-w-xs">
                    Please submit a stem project multitrack through the calculator form on the main workspace.
                  </p>
                </div>
              ) : (
                filteredSubmissions.map((sub) => {
                  const isCurSelected = selectedSub?.id === sub.id;
                  let statusColor = 'bg-amber-500/10 border-amber-500/20 text-amber-400';
                  if (sub.status === 'reviewed') statusColor = 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400';
                  else if (sub.status === 'accepted') statusColor = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';

                  return (
                    <div
                      key={sub.id}
                      onClick={() => setSelectedSub(sub)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all duration-150 relative select-none ${
                        isCurSelected 
                          ? 'bg-zinc-900/60 border-amber-500/50' 
                          : 'bg-zinc-900/10 hover:bg-zinc-900/30 border-zinc-900 hover:border-zinc-800'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-mono text-sm font-bold text-zinc-200">
                            {sub.projectTitle}
                          </h4>
                          <p className="font-mono text-[10px] text-zinc-500 uppercase mt-0.5">
                            By: {sub.clientName} // Service: {sub.serviceType}ing
                          </p>
                        </div>
                        <span className={`font-mono text-[9px] px-2 py-0.5 rounded border uppercase ${statusColor}`}>
                          {sub.status}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-zinc-550 border-t border-zinc-900/50 pt-2">
                        <span>EST: £{sub.estimatedBudget}</span>
                        <span>{sub.submittedAt}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer wipe command */}
            {submissionsList.length > 0 && (
              <div className="pt-4 border-t border-zinc-900 flex justify-between items-center bg-zinc-950">
                <span className="font-mono text-[9px] text-zinc-600">
                  ENTRIES_METRICS: {submissionsList.length} QUEUED
                </span>
                <button
                  onClick={onClearAll}
                  className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded font-mono text-[10px] text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>CLEAR LOCAL DATABASE</span>
                </button>
              </div>
            )}
          </div>

          {/* Right panel: Details review panel */}
          <div className="lg:col-span-5 bg-zinc-950 p-6 overflow-y-auto h-full flex flex-col justify-between">
            {selectedSub ? (
              <div className="space-y-6" id="admin-selected-details">
                <div>
                  <span className="font-mono text-[9px] text-zinc-550 uppercase tracking-widest block">
                    PROJECT_INTELLIGENCE_METRIC
                  </span>
                  <h3 className="font-mono text-xl font-bold tracking-tight text-white mt-1 uppercase">
                    {selectedSub.projectTitle}
                  </h3>
                  <span className="font-mono text-[10px] text-indigo-400 mt-1 uppercase block font-semibold">
                    Genre: {selectedSub.genre} // ID: {selectedSub.id}
                  </span>
                </div>

                <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 space-y-3.5 font-mono text-xs">
                  <div className="flex justify-between text-zinc-500">
                    <span>Contact Email:</span>
                    <span className="text-zinc-200 underline">{selectedSub.clientEmail}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500">
                    <span>Module Multiplier:</span>
                    <span className="text-zinc-200">{selectedSub.trackCount} {selectedSub.trackCount === 1 ? 'Track' : 'Tracks'}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500">
                    <span>File uploaded:</span>
                    <span className="text-zinc-200 truncate max-w-[150px]" title={selectedSub.fileName}>
                      {selectedSub.fileName || 'NONE'}
                    </span>
                  </div>
                  {selectedSub.fileName && (
                    <div className="flex justify-between text-zinc-500">
                      <span>Archive size:</span>
                      <span className="text-zinc-200">{selectedSub.fileSize}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-500 border-t border-zinc-900 pt-3">
                    <span>Budget dynamic:</span>
                    <span className="text-emerald-400 font-extrabold text-sm">£{selectedSub.estimatedBudget}</span>
                  </div>
                </div>

                {selectedSub.notes && (
                  <div>
                    <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">
                      Specific Client References
                    </span>
                    <div className="mt-2 bg-zinc-900/30 border border-zinc-900 p-4 rounded-xl text-xs text-zinc-450 leading-relaxed font-sans italic">
                      "{selectedSub.notes}"
                    </div>
                  </div>
                )}

                {/* Status action layout */}
                <div>
                  <span className="font-mono text-[9px] text-zinc-550 uppercase tracking-widest block mb-3">
                    SET_PROJECT_STATUS
                  </span>
                  <div className="grid grid-cols-3 gap-2 font-mono text-[10px] text-center">
                    {(['pending', 'reviewed', 'accepted'] as const).map((statusKey) => (
                      <button
                        key={statusKey}
                        onClick={() => {
                          onUpdateStatus(selectedSub.id, statusKey);
                          // Update active selectedSub item in matching state
                          setSelectedSub({ ...selectedSub, status: statusKey });
                        }}
                        className={`py-2 px-1 border rounded uppercase font-semibold cursor-pointer transition-colors ${
                          selectedSub.status === statusKey
                            ? statusKey === 'pending'
                              ? 'bg-amber-500/10 border-amber-400 text-amber-400'
                              : statusKey === 'reviewed'
                                ? 'bg-indigo-500/10 border-indigo-400 text-indigo-400'
                                : 'bg-emerald-500/10 border-emerald-400 text-emerald-400'
                            : 'bg-zinc-900 border-zinc-900 text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {statusKey}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center select-none">
                <Eye className="w-10 h-10 text-zinc-800 mb-3" />
                <p className="font-mono text-xs text-zinc-650">AWAITING_ENTRY_SELECTION</p>
                <p className="text-zinc-700 text-[10px] mt-1 max-w-[180px]">
                  Click on any project manifest on the left to review metrics and adjust routing queues.
                </p>
              </div>
            )}

            <div className="text-[9px] font-mono text-zinc-700 border-t border-zinc-900 pt-4 mt-6">
              SECURE_LINK // IP: DEE_JAY_90z_SECURE_PORT
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
