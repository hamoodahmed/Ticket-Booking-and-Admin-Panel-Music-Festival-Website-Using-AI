/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X, ZoomIn, Heart, Eye } from 'lucide-react';

interface GalleryItem {
  id: string;
  url: string;
  category: 'stage' | 'sunset' | 'crowd';
  title: string;
  sub: string;
}

const GALLERY_IMAGES: GalleryItem[] = [
  {
    id: 'g1',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    category: 'stage',
    title: 'Neon Eclipse Laser Eclipse',
    sub: 'Main Stage lasers, 2025'
  },
  {
    id: 'g2',
    url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    category: 'crowd',
    title: 'Beat Synthesis Wavefront',
    sub: 'Front-row crowd euphoria, 2025'
  },
  {
    id: 'g3',
    url: 'https://images.unsplash.com/photo-1516873240891-4bf014598ab4?auto=format&fit=crop&w=800&q=80',
    category: 'stage',
    title: 'Neon Canopy Firework Burst',
    sub: 'Finale firework display, 2024'
  },
  {
    id: 'g4',
    url: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=80',
    category: 'sunset',
    title: 'Mirage Dome Golden Sunset',
    sub: 'PCH coastal sunset hours, 2025'
  },
  {
    id: 'g5',
    url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80',
    category: 'crowd',
    title: 'Pacific Dune Shoreline Roar',
    sub: 'Afternoon acoustic crowd, 2024'
  },
  {
    id: 'g6',
    url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=800&q=80',
    category: 'stage',
    title: 'Holographic Void Sphere',
    sub: 'Mirage dome light tunnels, 2025'
  },
  {
    id: 'g7',
    url: 'https://images.unsplash.com/photo-1482575832494-771f74bf6857?auto=format&fit=crop&w=800&q=80',
    category: 'sunset',
    title: 'Tropical Silhouette Beams',
    sub: 'Ocean front palm views, 2025'
  },
  {
    id: 'g8',
    url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80',
    category: 'crowd',
    title: 'Free Spirit Sunset Cheers',
    sub: 'Beach lounge sunset attendees, 2025'
  }
];

export default function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'stage' | 'sunset' | 'crowd'>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = [
    { key: 'ALL', label: 'All Memories' },
    { key: 'sunset', label: 'Sunset & Coast' },
    { key: 'stage', label: 'Stages & Lasers' },
    { key: 'crowd', label: 'Crowd & Vibes' }
  ];

  // Filters images based on the active category tag
  const filteredImages = GALLERY_IMAGES.filter((img) => {
    return activeCategory === 'ALL' || img.category === activeCategory;
  });

  // Lightbox handlers
  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextImage = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % filteredImages.length);
  };

  const prevImage = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + filteredImages.length) % filteredImages.length);
  };

  return (
    <div className="w-full relative">
      {/* Category filter buttons */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar pb-6 scroll-smooth">
        {categories.map((cat) => (
          <button
            key={cat.key}
            id={`gallery-filter-${cat.key.toLowerCase()}`}
            onClick={() => setActiveCategory(cat.key as any)}
            className={`px-4.5 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-widest transition-all ${
              activeCategory === cat.key
                ? 'bg-gradient-neon text-white shadow-md shadow-neon-pink/25 scale-105'
                : 'bg-white/5 text-zinc-450 hover:text-white hover:bg-white/10'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid of cards with hover visuals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
        {filteredImages.map((img, idx) => (
          <div
            key={img.id}
            id={`gallery-thumb-${idx}`}
            onClick={() => openLightbox(idx)}
            className="group glass rounded-2xl overflow-hidden aspect-[4/3] border border-white/5 cursor-pointer relative shadow-md hover:border-neon-cyan/40 hover:shadow-lg hover:shadow-neon-cyan/10 transition-all duration-300"
          >
            {/* Photographic Image */}
            <img
              src={img.url}
              alt={img.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            {/* Dark glass backdrop layout */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 z-10" />

            {/* Floating zoom indicator overlay */}
            <div className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-black/60 backdrop-blur-md text-white flex items-center justify-center border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-75 group-hover:scale-100 z-20">
              <ZoomIn size={14} className="text-neon-cyan" />
            </div>

            {/* Description details appearing on hover */}
            <div className="absolute bottom-4 left-4 right-4 z-20 transform translate-y-3 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <span className="text-[8px] font-mono font-black text-neon-cyan tracking-widest uppercase block mb-1">
                {img.category === 'sunset' ? 'SUNSET HOURS' : img.category === 'stage' ? 'LIVE DESIGN' : 'ATTENDEES'}
              </span>
              <h5 className="text-white font-display font-bold text-sm tracking-tight leading-none">
                {img.title}
              </h5>
              <p className="text-zinc-400 font-sans text-[10px] mt-1 leading-tight">
                {img.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-zinc-500 font-mono mt-5 text-center flex items-center justify-center gap-1">
        <Camera size={11} className="text-neon-pink" /> Selected photographs captured by our Cali sand team. Reuse is strictly proprietary.
      </p>

      {/* Lightbox responsive viewport */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 select-none animate-fade-in">
          {/* Dismiss trigger */}
          <div className="absolute inset-0 cursor-zoom-out" onClick={closeLightbox} />

          {/* Close controls */}
          <button
            id="close-gallery-lightbox"
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-zinc-950 border border-white/10 hover:border-neon-pink hover:text-neon-pink text-white flex items-center justify-center transition-all outline-none"
            title="Exit Gallery Fullscreen"
          >
            <X size={20} />
          </button>

          {/* Image slide viewport container */}
          <div className="relative max-w-4xl w-full aspect-[16/10] z-20 flex items-center justify-center bg-black/40 rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
            {/* Left carousel activator */}
            <button
              id="lightbox-left-btn"
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-4 z-35 w-11 h-11 rounded-full bg-[#05030b]/70 hover:bg-[#05030b]/90 text-white flex items-center justify-center border border-white/10 hover:text-neon-cyan transition-all outline-none"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Photographic Image in Lightbox */}
            <img
              src={filteredImages[lightboxIndex].url}
              alt={filteredImages[lightboxIndex].title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain pointer-events-none rounded-xl"
            />

            {/* Right carousel activator */}
            <button
              id="lightbox-right-btn"
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-4 z-35 w-11 h-11 rounded-full bg-[#05030b]/70 hover:bg-[#05030b]/90 text-white flex items-center justify-center border border-white/10 hover:text-neon-cyan transition-all outline-none"
            >
              <ChevronRight size={24} />
            </button>

            {/* Indicator of current photo index ratio */}
            <div className="absolute top-4 left-4 z-40 bg-zinc-950/80 backdrop-blur-md border border-white/5 rounded-xl px-4 py-2 font-mono text-zinc-400 text-xs text-glow-cyan">
              IMAGE <span className="text-white font-bold">{lightboxIndex + 1}</span> OF <span className="text-white font-bold">{filteredImages.length}</span>
            </div>
          </div>

          {/* Suffix annotation of individual photodetail in Lightbox */}
          <div className="z-20 text-center mt-5 max-w-md pointer-events-none">
            <span className="text-[10px] font-mono tracking-widest text-[#00ffcc] text-glow-cyan uppercase font-black">
              {filteredImages[lightboxIndex].category.toUpperCase()} memory frame
            </span>
            <h4 className="text-white font-display font-black text-xl tracking-tight leading-tight mt-1.5">
              {filteredImages[lightboxIndex].title}
            </h4>
            <p className="text-zinc-400 font-sans text-xs mt-1">
              {filteredImages[lightboxIndex].sub}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
