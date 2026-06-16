/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Track, ServiceDetail } from './types';

export const HERO_IMAGE = '/src/assets/images/dj_hero_1781581560664.jpg';
export const TRACK_COVER_PLACEHOLDER = '/src/assets/images/track_cover_1781581575748.jpg';

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'helix',
    title: 'Helix',
    genre: 'Drum & Bass',
    duration: '02:45',
    bpm: 174,
    url: 'helix-synth',
    coverUrl: TRACK_COVER_PLACEHOLDER,
    released: '2026-04',
    description: 'A heavy, rolling techstep DnB track with deep modulated basslines, crisp breakbeats, and sweeping futuristic pads.'
  },
  {
    id: 'neon-resonance',
    title: 'Neon Resonance',
    genre: 'Melodic Techno',
    duration: '03:15',
    bpm: 126,
    url: 'neon-techno-synth',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=400&h=400&q=80',
    released: '2026-02',
    description: 'Hypnotic driving bass, atmospheric arpeggiated synths, and a progressive build designed for early morning dark rooms.'
  },
  {
    id: 'velocity',
    title: 'Velocity',
    genre: 'UK Garage',
    duration: '02:30',
    bpm: 132,
    url: 'velocity-garage-synth',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&h=400&q=80',
    released: '2025-11',
    description: 'Classic 2-step swing with chopped vocals, warm organ chords, and deep sub-bass accents.'
  },
  {
    id: 'deep-subliminal',
    title: 'Subliminal',
    genre: 'Deep House',
    duration: '03:00',
    bpm: 122,
    url: 'subliminal-house-synth',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&h=400&q=80',
    released: '2025-08',
    description: 'Smooth, hypnotic deep house utilizing vintage hardware chords, dynamic percussion, and soulful ambiance.'
  }
];

export const SERVICES: ServiceDetail[] = [
  {
    id: 'mastering',
    title: 'Professional Mastering',
    tagline: 'Pristine, industry-standard clarity and volume print.',
    description: 'Finalize your tracks for major streaming platform release (Spotify, Apple Music, Beatport) or high-quality club playback. Delivered via vintage analog modeling algorithms.',
    features: [
      'Stereo & stem mastering available',
      'Optimal loudness balancing (LUFS targeted)',
      'Sub-bass control & stereo field enrichment',
      'Multiple delivery formats (24-bit WAV, MP3)',
      'Refined analog saturations'
    ],
    basePrice: 45,
    priceSuffix: 'per track',
    iconName: 'sliders'
  },
  {
    id: 'mixing',
    title: 'Precision Mixing',
    tagline: 'Sculpt your raw multitracks into a cohesive sonic wall.',
    description: 'Balanced frequency spectrum, vocal focus, and expansive 3D stereo imagery. Let every instrument find its perfect pocket in your mix.',
    features: [
      'Full stem processing (up to 48 channels)',
      'Advanced dynamic EQ and surgical filtering',
      'Analog tape emulation and tube warmth',
      'Vocal pitch correction and vocal alignment',
      'Includes 3 revision rounds'
    ],
    basePrice: 120,
    priceSuffix: 'per track',
    iconName: 'disc'
  },
  {
    id: 'production',
    title: 'Music & Ghost Production',
    tagline: 'Transform a basic sketch into a ready-to-release anthem.',
    description: 'Collaborate to construct tailor-made arrangements, rich sound synthesis, unique drum grooves, or full custom tracks across techno, garage, house, and DnB.',
    features: [
      'Custom beat design and synthesis',
      'Arrangement, drop building, and transitions',
      'Authentic sound engineering with custom soundscapes',
      'Full commercial rights buyout optional',
      'Continuous direct feedback loop'
    ],
    basePrice: 350,
    priceSuffix: 'per project',
    iconName: 'music'
  }
];

export const LABELS_RELEASES = [
  { name: 'Rinse FM', role: 'Radio Host Residency' },
  { name: 'Critical Music', role: 'Remix Artist' },
  { name: 'Defected Records', role: 'Stem Mastering Client' },
  { name: 'Hospital Records', role: 'Featured Artist' },
  { name: 'NTS Radio', role: 'Monthly Mix Contributor' }
];
