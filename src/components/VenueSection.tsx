/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MapPin, Compass, Car, Bus, Fuel, Info, Bell, Navigation } from 'lucide-react';

export default function VenueSection() {
  const [selectedZone, setSelectedZone] = useState<'eclipse' | 'mirage' | 'oasis' | 'parking' | 'food'>('eclipse');
  const [shuttleTimeLeft, setShuttleTimeLeft] = useState<number>(315); // 5 min 15 sec in seconds

  // Shuttle countdown simulation
  useEffect(() => {
    const counter = setInterval(() => {
      setShuttleTimeLeft((prev) => {
        if (prev <= 1) {
          // Reset to random 4-7 minutes when at zero
          return 240 + Math.floor(Math.random() * 180);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(counter);
  }, []);

  const formatShuttleTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}m ${sec.toString().padStart(2, '0')}s`;
  };

  const zones = {
    eclipse: {
      name: 'Eclipse Stage (North Beach)',
      description: 'The main epic open-air sand stage. Equipped with a massive 120-meter curved stellar screen, synchronized flame jets, and water display elements. Features Krystal Void and high-energy EDM/Hip-Hop headliners.',
      vibe: 'Maximum sound, roaring firework spectacles, beach side dancing'
    },
    mirage: {
      name: 'Mirage Stage (Greenhouse Dome)',
      description: 'An expansive modern glassmorphic dome structures with climbing tropical foliage and high-def laser installations. Excellent acoustics tailored for melodic house, modular synth experiments, and indie electronica.',
      vibe: 'Warm lighting, lush greenery, hypnotic modular sound waves'
    },
    oasis: {
      name: 'Cosmic Oasis (Southern Cove)',
      description: 'The relaxing heart of the festival. Styled with glowing hammock nests, beachside campfires, soft light beams, and interactive synthesizers. Focused on warm disco house and deep midnight ambient soundtracks.',
      vibe: 'Chill lo-fi energy, starry skies, glowing fire pits'
    },
    parking: {
      name: 'Dune Secure Parking Lot',
      description: '24/7 fully patrolled security parking bays. Equipped with 45 EV Superchargers, medical stations, and direct transfers to VIP lanes. We highly recommend purchasing parking passes inside our ticketing system in advance.',
      vibe: 'Secure, clean, EV enabled, fast shuttle transfers'
    },
    food: {
      name: 'Artisan Food Courtyard',
      description: 'A vibrant circle of 40+ handpicked local California food trucks, mixologists, and vegan craft breweries. Includes hydration bars with free filtered mineral water stations.',
      vibe: 'Exotic tacos, visual mocktails, organic local brews'
    }
  };

  return (
    <div className="w-full relative">
      {/* Background ambient neon glow wrapper */}
      <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-neon-cyan/5 rounded-full filter blur-[100px] pointer-events-none" />

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: SVG Map and Zone highlights */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass p-5 rounded-3xl border border-white/5 relative overflow-hidden">
            {/* Header annotation */}
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-1.5 text-glow-cyan text-neon-cyan font-mono text-[10px] uppercase font-bold tracking-widest">
                <Compass size={12} className="animate-spin-slow" /> Interactive dunes map
              </span>
              <span className="text-zinc-500 font-mono text-[10px] uppercase">
                Tap zones below to inspect
              </span>
            </div>

            {/* SVG Interactive Map illustration */}
            <div className="relative w-full aspect-[16/10] bg-[#05030b] rounded-2xl border border-white/5 overflow-hidden shadow-inner flex items-center justify-center">
              {/* Outer ocean mesh background gradient */}
              <div className="absolute inset-0 bg-radial-gradient from-zinc-900/40 to-[#05030b] pointer-events-none" />
              
              <svg viewBox="0 0 800 500" className="w-[95%] h-[95%] select-none">
                {/* Coastal ocean path decoration */}
                <path d="M 0,400 Q 150,380 300,420 T 600,430 T 800,400 L 800,500 L 0,500 Z" fill="#070c22" opacity="0.4" />
                <path d="M 0,415 Q 180,405 320,435 T 620,445 T 800,420 L 800,500 L 0,500 Z" fill="#0c1738" opacity="0.6" />

                {/* Grid guidelines to look futuristic/technical */}
                <g stroke="rgba(255, 255, 255, 0.03)" strokeWidth="1">
                  <line x1="0" y1="100" x2="800" y2="100" />
                  <line x1="0" y1="200" x2="800" y2="200" />
                  <line x1="0" y1="300" x2="800" y2="300" />
                  <line x1="0" y1="400" x2="800" y2="400" />
                  <line x1="150" y1="0" x2="150" y2="500" />
                  <line x1="300" y1="0" x2="300" y2="500" />
                  <line x1="450" y1="0" x2="450" y2="500" />
                  <line x1="600" y1="0" x2="600" y2="500" />
                </g>

                {/* Map Zone Buttons represent beach areas */}
                {/* 1. Eclipse Stage Outer Circle */}
                <g
                  id="map-zone-eclipse"
                  onClick={() => setSelectedZone('eclipse')}
                  className="cursor-pointer group"
                >
                  <circle cx="210" cy="150" r="55" className={`transition-all duration-300 ${selectedZone === 'eclipse' ? 'fill-neon-pink/15 stroke-neon-pink stroke-2' : 'fill-white/5 stroke-white/10 group-hover:fill-white/10'}`} />
                  <circle cx="210" cy="150" r="6" className={`transition-all ${selectedZone === 'eclipse' ? 'fill-neon-pink animate-ping' : 'fill-zinc-600'}`} />
                  <text x="210" y="225" textAnchor="middle" className={`font-display text-xs font-black tracking-widest ${selectedZone === 'eclipse' ? 'fill-neon-pink' : 'fill-zinc-400 group-hover:fill-white'}`}>
                    1. ECLIPSE STAGE
                  </text>
                </g>

                {/* 2. Mirage Stage Outer Shell */}
                <g
                  id="map-zone-mirage"
                  onClick={() => setSelectedZone('mirage')}
                  className="cursor-pointer group"
                >
                  <rect x="420" y="90" width="130" height="90" rx="20" className={`transition-all duration-300 ${selectedZone === 'mirage' ? 'fill-neon-purple/15 stroke-neon-purple stroke-2' : 'fill-white/5 stroke-white/10 group-hover:fill-white/10'}`} />
                  <circle cx="485" cy="135" r="6" className={`transition-all ${selectedZone === 'mirage' ? 'fill-neon-purple animate-ping' : 'fill-zinc-600'}`} />
                  <text x="485" y="200" textAnchor="middle" className={`font-display text-xs font-black tracking-widest ${selectedZone === 'mirage' ? 'fill-neon-purple' : 'fill-zinc-400 group-hover:fill-white'}`}>
                    2. MIRAGE DOME
                  </text>
                </g>

                {/* 3. Cosmic Oasis Cove */}
                <g
                  id="map-zone-oasis"
                  onClick={() => setSelectedZone('oasis')}
                  className="cursor-pointer group"
                >
                  <circle cx="630" cy="310" r="50" className={`transition-all duration-300 ${selectedZone === 'oasis' ? 'fill-neon-cyan/15 stroke-neon-cyan stroke-2' : 'fill-white/5 stroke-white/10 group-hover:fill-white/10'}`} />
                  <circle cx="630" cy="310" r="6" className={`transition-all ${selectedZone === 'oasis' ? 'fill-neon-cyan animate-ping' : 'fill-zinc-600'}`} />
                  <text x="630" y="380" textAnchor="middle" className={`font-display text-xs font-black tracking-widest ${selectedZone === 'oasis' ? 'fill-neon-cyan' : 'fill-zinc-400 group-hover:fill-white'}`}>
                    3. COSMIC COVE
                  </text>
                </g>

                {/* 4. Secure Dunes Parking Lot */}
                <g
                  id="map-zone-parking"
                  onClick={() => setSelectedZone('parking')}
                  className="cursor-pointer group"
                >
                  <rect x="90" y="310" width="130" height="85" rx="12" className={`transition-all duration-300 ${selectedZone === 'parking' ? 'fill-neon-yellow/10 stroke-neon-yellow/50 stroke-2' : 'fill-white/5 stroke-white/10 group-hover:fill-white/10'}`} />
                  <circle cx="155" cy="352" r="6" className={`transition-all ${selectedZone === 'parking' ? 'fill-neon-yellow' : 'fill-zinc-600'}`} />
                  <text x="155" y="415" textAnchor="middle" className={`font-display text-xs font-black tracking-widest ${selectedZone === 'parking' ? 'fill-neon-yellow' : 'fill-zinc-400 group-hover:fill-white'}`}>
                    4. DUNES PARKING
                  </text>
                </g>

                {/* 5. Food Trucks circle */}
                <g
                  id="map-zone-food"
                  onClick={() => setSelectedZone('food')}
                  className="cursor-pointer group"
                >
                  <polygon points="340,240 400,200 460,240 430,300 370,300" className={`transition-all duration-300 ${selectedZone === 'food' ? 'fill-neon-orange/15 stroke-neon-orange stroke-2' : 'fill-white/5 stroke-white/10 group-hover:fill-white/10'}`} />
                  <circle cx="400" cy="256" r="6" className={`transition-all ${selectedZone === 'food' ? 'fill-neon-orange animate-ping' : 'fill-zinc-600'}`} />
                  <text x="400" y="320" textAnchor="middle" className={`font-display text-xs font-black tracking-widest ${selectedZone === 'food' ? 'fill-neon-orange' : 'fill-zinc-400 group-hover:fill-white'}`}>
                    5. FOOD POPUPS
                  </text>
                </g>

                {/* Beach and Sand terrain details */}
                <text x="400" y="465" textAnchor="middle" className="font-mono text-[9px] fill-zinc-500 tracking-widest uppercase">
                  PACIFIC OCEAN COVE - PRIVATE BEACH PROPERTY
                </text>
              </svg>
            </div>
          </div>

          {/* Details Card describing the chosen zone */}
          <div className={`glass p-6 rounded-3xl border transition-all duration-300 ${
            selectedZone === 'eclipse' ? 'border-neon-pink/25' : selectedZone === 'mirage' ? 'border-neon-purple/25' : 'border-neon-cyan/25'
          }`}>
            <h4 className="text-white font-display font-black text-lg tracking-tight flex items-center gap-2">
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                selectedZone === 'eclipse' ? 'bg-neon-pink' : selectedZone === 'mirage' ? 'bg-neon-purple' : selectedZone === 'oasis' ? 'bg-neon-cyan' : selectedZone === 'parking' ? 'bg-neon-yellow' : 'bg-neon-orange'
              }`} />
              {zones[selectedZone].name}
            </h4>
            <p className="text-[#00ffcc] font-mono text-[10px] mt-1.5 uppercase tracking-widest">
              PRIMARY VIBE: {zones[selectedZone].vibe}
            </p>
            <p className="text-zinc-400 font-sans text-xs md:text-sm mt-3 leading-relaxed">
              {zones[selectedZone].description}
            </p>
          </div>
        </div>

        {/* Right column: Logistics (Parking, driving directions, shuttle count) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Live Shuttle tracking block */}
          <div className="glass p-5 rounded-3xl border border-neon-cyan/25 bg-gradient-to-b from-[#0e172a]/20 to-[#090615] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-neon-cyan/10 rounded-full filter blur-[30px] pointer-events-none" />
            
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-neon-cyan/15 flex items-center justify-center text-neon-cyan shadow-md">
                <Bus size={18} className="animate-pulse" />
              </div>
              <div>
                <span className="text-glow-cyan text-neon-cyan font-mono text-[9px] uppercase tracking-widest font-black block">
                  NEON TRANSIT SERVICE CO.
                </span>
                <h4 className="text-white font-display font-bold text-sm tracking-tight leading-none mt-0.5">
                  Free Dune Shore Shuttles
                </h4>
              </div>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-white/5 mb-4">
              <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 mb-1">
                <span>ACTIVE SHUTTLE LOBBY:</span>
                <span className="text-emerald-400 flex items-center gap-1">● RUNNING EN ROUTE</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-zinc-400 text-xs">Next Shuttle Arrives In:</span>
                <span className="text-white font-mono text-lg font-black font-bold tracking-wider text-glow-cyan">
                  {formatShuttleTime(shuttleTimeLeft)}
                </span>
              </div>
            </div>

            <p className="text-zinc-400 font-sans text-xs leading-relaxed">
              Continuous free transfers circulate every **15 minutes** between SoCal Cali Coast Station, primary partner hotels, and Dune Gates 1-4. Tap your wristband on boarding!
            </p>
          </div>

          {/* Navigation Advice */}
          <div className="glass p-6 rounded-3xl border border-white/5 flex flex-col gap-5">
            <h4 className="text-white font-display font-bold text-sm uppercase tracking-widest flex items-center gap-2">
              <Navigation size={15} className="text-neon-pink" /> Traveling to Cali Sands
            </h4>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-neon-pink shrink-0">
                  <Car size={13} />
                </div>
                <div>
                  <h5 className="text-white font-sans text-xs font-bold">Driving & Highway 1 North</h5>
                  <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                    Take Pacific Coast Highway (PCH) exit **104-Dunes Drive**. Head straight for 2.2 miles toward the ocean block. Follow yellow light beacons.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-neon-cyan shrink-0">
                  <Fuel size={13} />
                </div>
                <div>
                  <h5 className="text-white font-sans text-xs font-bold">EV Station Superchargers</h5>
                  <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                    On-site parking contains 45 complimentary Tesla-compatible high speed Supercharger bays. Subject to first come, first served availability.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-neon-purple shrink-0">
                  <Info size={13} />
                </div>
                <div>
                  <h5 className="text-white font-sans text-xs font-bold">Carpool & Ride-Share Droppoint</h5>
                  <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                    Dedicated taxi, Uber, and Lyft pick-up circles are fully marked with glowing purple light tubes directly adjacent to Gate 1 Lobby.
                  </p>
                </div>
              </div>
            </div>

            {/* Alert banner warnings */}
            <div className="bg-red-950/10 border border-red-500/20 rounded-2xl p-3.5 flex items-start gap-2.5">
              <Bell className="text-red-500 shrink-0 mt-0.5" size={14} />
              <p className="text-[10px] text-red-200 leading-normal font-sans">
                <strong>Attention:</strong> Strict state beachfront regulations govern the Pacific Dunes. Parking without a pre-ordered pass is subject to local muni towing. Ensure passes are purchased in advance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
