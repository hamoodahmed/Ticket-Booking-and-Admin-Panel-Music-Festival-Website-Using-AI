/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Calendar, MapPin, ArrowRight, Music, Zap, Heart } from 'lucide-react';

interface HeroSectionProps {
  onScrollToLineup: () => void;
  onScrollToTickets: () => void;
  onScrollToSoundscape: () => void;
  isTimerActive: boolean;
  totalFavorites: number;
}

export default function HeroSection({
  onScrollToLineup,
  onScrollToTickets,
  onScrollToSoundscape,
  isTimerActive,
  totalFavorites
}: HeroSectionProps) {
  
  // High fidelity generated asset path
  const heroImageSrc = "src/assets/images/festival_hero_banner_1781549859083.jpg";

  return (
    <div className="relative w-full min-h-[92vh] md:min-h-screen flex items-center justify-center overflow-hidden py-16 md:py-24">
      {/* 
        Hero Background Image & Dark overlays.
        We combine our AI-generated high-fidelity beach festival poster with high-contrast neon lighting masks
      */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#030014]/50 via-[#030014]/75 to-[#030014] z-10" />
        <div className="absolute inset-0 bg-[#030014]/30 mix-blend-overlay z-10" />
        <img
          src={heroImageSrc}
          alt="California Beach Music Festival Stage Sunset"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-102 transform translate-y-0 filter brightness-[0.7] saturate-[1.2] transition-transform duration-10000 ease-out animate-pulse-slow"
          onError={(e) => {
            // Fallback to high-end Unsplash background if image compilation has issues
            const img = e.currentTarget;
            img.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1920&q=85";
          }}
        />
        {/* Glowing laser grids simulating main stage lights */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-purple-650/10 rounded-full filter blur-[150px] pointer-events-none animate-bounce-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-650/10 rounded-full filter blur-[150px] pointer-events-none" />
      </div>

      {/* Main Core Floating Contents */}
      <div className="max-w-5xl mx-auto px-4 text-center relative z-25 flex flex-col items-center">
        
        {/* Animated promotional pill on top */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-white/5 backdrop-blur-md rounded-full border border-white/10 hover:border-pink-500/60 transition-all duration-300 shadow-lg shadow-black/80 animate-float">
          <Sparkles size={13} className="text-pink-500 animate-spin-slow" />
          <span className="text-[10px] md:text-xs font-mono tracking-widest text-[#ff3399] uppercase font-bold">
            California&rsquo;s Premium Open-Air Beach Festival
          </span>
        </div>

        {/* Cinematic Main Title */}
        <h1 className="text-white font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter leading-[0.9] mt-6 select-none uppercase">
          NEON <span className="text-transparent bg-clip-text bg-gradient-to-br from-pink-400 via-purple-400 to-blue-400 relative">OASIS</span>
        </h1>
        
        <p className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 font-display font-light text-xl sm:text-2xl tracking-[0.25em] sm:tracking-[0.35em] uppercase mt-2">
          Cali sands / coast &lsquo;26
        </p>

        {/* Subtitle brief value proposition */}
        <p className="text-slate-300 font-sans text-xs sm:text-sm md:text-base max-w-xl mt-6 font-medium leading-relaxed">
          Where holographic ocean stages collide with deep house synthesizers and coastal California breeze sunset hours. 3 Days of pure audiovisual beach euphoria.
        </p>

        {/* Interactive metadata row cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md mt-10">
          {/* Calendar element */}
          <div className="glass px-5 py-3.5 rounded-2xl flex items-center gap-3.5 text-left shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-pink-500/15 flex items-center justify-center text-pink-500 border border-pink-500/20">
              <Calendar size={18} />
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase block">EVENT CALENDAR</span>
              <span className="text-white text-xs font-bold font-mono">June 19 - 21, 2026</span>
            </div>
          </div>

          {/* Location element */}
          <div className="glass px-5 py-3.5 rounded-2xl flex items-center gap-3.5 text-left shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-450 border border-blue-500/20">
              <MapPin size={18} />
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase block">LOCATION SANDS</span>
              <span className="text-blue-400 text-xs font-bold font-mono truncate">Cali Coast Dunes, SoCal</span>
            </div>
          </div>
        </div>

        {/* Hero Call-To-Action buttons cluster */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center mt-10">
          <button
            id="hero-buy-tickets-btn"
            onClick={onScrollToTickets}
            className="w-full sm:w-auto px-8 py-4.5 rounded-2xl bg-gradient-neon text-white font-display font-extrabold text-xs tracking-widest uppercase transition-all duration-300 hover:scale-105 shadow-xl shadow-neon-pink/30 hover:shadow-neon-pink/50 flex items-center justify-center gap-2 group border-none outline-none"
          >
            <span>Lock in Your Passes</span>
            <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
          </button>

          <button
            id="hero-view-artists-btn"
            onClick={onScrollToLineup}
            className="w-full sm:w-auto px-8 py-4.5 rounded-2xl bg-black/50 backdrop-blur-md text-zinc-300 hover:text-white border border-white/10 hover:border-neon-cyan hover:bg-neon-cyan/5 text-xs font-display font-extrabold tracking-widest uppercase transition-all duration-300 hover:scale-105 shadow-xl flex items-center justify-center gap-2 outline-none"
          >
            <Music size={14} />
            <span>Discover Lineup</span>
          </button>
        </div>

        {/* Dynamic ticking notifications bottom bar */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-[11px] font-mono select-none">
          {isTimerActive && (
            <span className="text-neon-pink flex items-center gap-1 bg-neon-pink/10 border border-neon-pink/20 px-3 py-1.5 rounded-full animate-pulse-slow">
              <Zap size={11} /> 2HR PROMO IS TICKING: Free VIP Level Upgrade Available!
            </span>
          )}

          <button
            id="hero-synths-trigger-scroll"
            onClick={onScrollToSoundscape}
            className="text-zinc-500 hover:text-neon-cyan flex items-center gap-1.5 transition-colors cursor-pointer bg-white/3 border border-white/5 py-1 px-3.5 rounded-full"
          >
            <Music size={11} className="text-neon-cyan" /> Click here to play the live modular beach soundtrack
          </button>

          {totalFavorites > 0 && (
            <span className="text-neon-purple flex items-center gap-1 bg-neon-purple/10 border border-neon-purple/20 px-3 py-1.5 rounded-full">
              <Heart size={11} className="fill-neon-purple text-neon-purple" /> {totalFavorites} artists are bookmarked on your agenda!
            </span>
          )}
        </div>

        {/* Scrolling slide downward visualizer */}
        <div className="hidden md:flex flex-col items-center gap-1 mt-14 text-[9px] font-mono text-zinc-500 uppercase tracking-widest animate-bounce cursor-pointer opacity-75" onClick={onScrollToLineup}>
          <span>Discover the oasis</span>
          <div className="w-[1px] h-6 bg-gradient-to-b from-neon-pink to-transparent" />
        </div>
      </div>
    </div>
  );
}
