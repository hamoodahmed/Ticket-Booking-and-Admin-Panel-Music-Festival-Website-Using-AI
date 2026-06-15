/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote, Award } from 'lucide-react';
import { TESTIMONIALS_DATA } from '../data';

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev === 0 ? TESTIMONIALS_DATA.length - 1 : prev - 1));
  };

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev === TESTIMONIALS_DATA.length - 1 ? 0 : prev + 1));
  };

  const item = TESTIMONIALS_DATA[currentIndex];

  return (
    <div className="w-full relative max-w-2xl mx-auto">
      {/* Background neon burst filter */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-neon-pink/5 rounded-full filter blur-[110px] pointer-events-none" />

      {/* Main Glass Review block */}
      <div className="glass p-6 md:p-10 rounded-3xl border border-white/5 relative overflow-hidden transition-all duration-300">
        {/* Quote floating overlay element */}
        <Quote className="absolute -top-4 -left-4 w-28 h-28 text-white/[0.02] pointer-events-none transform -rotate-12" />

        {/* Dynamic attendee container */}
        <div className="flex flex-col items-center text-center">
          {/* Attendee Image Frame with neon ring glow */}
          <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full bg-zinc-900 overflow-hidden mb-5 border-2 border-neon-pink p-[2px] shadow-lg shadow-neon-pink/20">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-full"
            />
          </div>

          {/* Golden ratings stars */}
          <div className="flex items-center gap-1.5 justify-center mb-3">
            {Array.from({ length: item.rating }).map((_, i) => (
              <Star key={i} size={15} fill="#ffea00" className="text-neon-yellow filter drop-shadow-[0_0_8px_rgba(255,234,0,0.4)]" />
            ))}
          </div>

          {/* Review body opinion */}
          <p className="text-white font-sans text-sm md:text-base leading-relaxed italic md:px-6 mb-6">
            &ldquo;{item.text}&rdquo;
          </p>

          {/* User names and designations */}
          <h4 className="text-white font-display font-black text-lg leading-tight uppercase tracking-tight">
            {item.name}
          </h4>
          <p className="text-zinc-500 font-mono text-[10px] uppercase mt-0.5 tracking-wider">
            {item.role}
          </p>

          {/* Custom award badge */}
          {item.badge && (
            <div className="inline-flex items-center gap-1 px-3 py-1 bg-neon-cyan/15 rounded-full border border-neon-cyan/30 mt-3 shadow-md shadow-neon-cyan/5">
              <Award size={10} className="text-neon-cyan" />
              <span className="text-[9px] font-mono tracking-widest text-[#00ffcc] uppercase font-bold">
                {item.badge}
              </span>
            </div>
          )}
        </div>

        {/* Carousel Prev/Next floating arrow navigators */}
        <div className="absolute top-1/2 -translate-y-1/2 left-3 right-3 flex justify-between z-20 pointer-events-none">
          <button
            id="testimonial-prev-arrow"
            onClick={prevTestimonial}
            className="w-9 h-9 rounded-xl bg-zinc-950/80 border border-white/5 text-zinc-400 hover:text-white flex items-center justify-center hover:border-white/10 hover:bg-black transition-all outline-none pointer-events-auto shadow-md"
          >
            <ChevronLeft size={16} />
          </button>
          
          <button
            id="testimonial-next-arrow"
            onClick={nextTestimonial}
            className="w-9 h-9 rounded-xl bg-zinc-950/80 border border-white/5 text-zinc-400 hover:text-white flex items-center justify-center hover:border-white/10 hover:bg-black transition-all outline-none pointer-events-auto shadow-md"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Pagination bullets indicator */}
      <div className="flex justify-center gap-1.5 mt-5">
        {TESTIMONIALS_DATA.map((_, idx) => (
          <button
            key={idx}
            id={`testimonial-bullet-${idx}`}
            onClick={() => setCurrentIndex(idx)}
            className={`w-6 h-1.5 rounded-full transition-all duration-300 ${
              currentIndex === idx 
                ? 'bg-gradient-neon shadow-[0_0_8px_#ff007f] w-8' 
                : 'bg-zinc-800 hover:bg-zinc-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
