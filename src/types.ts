/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Track {
  id: string;
  title: string;
  genre: string;
  duration: string;
  bpm: number;
  url: string; // fallback or synthesised audio URL
  coverUrl: string;
  released: string;
  description: string;
}

export interface BookingSubmission {
  id: string;
  clientName: string;
  clientEmail: string;
  serviceType: 'mixing' | 'mastering' | 'dj' | 'production' | 'other';
  projectTitle: string;
  trackCount: number;
  genre: string;
  estimatedBudget: number;
  notes: string;
  fileName?: string;
  fileSize?: string;
  submittedAt: string;
  status: 'pending' | 'reviewed' | 'accepted';
}

export interface ServiceDetail {
  id: string;
  title: string;
  tagline: string;
  description: string;
  features: string[];
  basePrice: number;
  priceSuffix: string;
  iconName: string;
}
