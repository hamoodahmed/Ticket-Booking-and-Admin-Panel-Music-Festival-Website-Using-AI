/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Timer, Zap, AlertCircle, Sparkles } from 'lucide-react';

interface CountdownTimerProps {
  onExpired?: () => void;
  onScrollToTickets?: () => void;
}

export default function CountdownTimer({ onExpired, onScrollToTickets }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isExpired, setIsExpired] = useState<boolean>(false);
  const [totalDuration] = useState<number>(2 * 60 * 60); // 2 hours in seconds

  useEffect(() => {
    // Generate persistent target timestamp for 2 hours in localStorage
    const STORAGE_KEY = 'neon_oasis_early_bird_expiry';
    let targetTimeStr = localStorage.getItem(STORAGE_KEY);
    let expiryTimestamp: number;

    if (!targetTimeStr) {
      // If none exists, set expiry to 2 hours from now
      const now = Date.now();
      expiryTimestamp = now + 120 * 60 * 1000;
      localStorage.setItem(STORAGE_KEY, expiryTimestamp.toString());
    } else {
      expiryTimestamp = parseInt(targetTimeStr, 10);
      // Safety check: if somehow corrupted or ridiculously in the past, reset it
      if (isNaN(expiryTimestamp) || expiryTimestamp < Date.now() - 24 * 60 * 60 * 1000) {
        expiryTimestamp = Date.now() + 120 * 60 * 1000;
        localStorage.setItem(STORAGE_KEY, expiryTimestamp.toString());
      }
    }

    const updateTimer = () => {
      const now = Date.now();
      const difference = Math.max(0, Math.floor((expiryTimestamp - now) / 1000));
      setTimeLeft(difference);

      if (difference <= 0) {
        setIsExpired(true);
        if (onExpired) onExpired();
      }
    };

    updateTimer();
    const counter = setInterval(updateTimer, 1000);

    return () => clearInterval(counter);
  }, [onExpired]);

  // Convert time left to HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return {
      hours: hrs.toString().padStart(2, '0'),
      minutes: mins.toString().padStart(2, '0'),
      seconds: secs.toString().padStart(2, '0')
    };
  };

  const { hours, minutes, seconds } = formatTime(timeLeft);
  const progressPercent = Math.min(100, Math.max(0, (timeLeft / totalDuration) * 100));

  return (
    <div className="glass p-6 md:p-8 rounded-3xl border border-neon-pink/20 shadow-2xl relative overflow-hidden flex flex-col items-center max-w-2xl mx-auto">
      {/* Decorative neon flashes */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-neon" />
      <div className="absolute -top-12 -left-12 w-32 h-32 bg-neon-pink/10 rounded-full filter blur-[40px] pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-neon-cyan/10 rounded-full filter blur-[40px] pointer-events-none" />

      {/* Header and Callout */}
      <div className="flex flex-col items-center text-center gap-2 mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-pink/15 rounded-full border border-neon-pink/30 animate-pulse">
          <Zap size={14} className="text-neon-pink" />
          <span className="text-[11px] font-mono tracking-widest text-[#ff3399] uppercase font-bold">
            Flash Opportunity
          </span>
        </div>
        <h3 className="text-white font-display font-black text-2xl md:text-3xl tracking-tight leading-none mt-1">
          {isExpired ? 'Promotion Concluded' : 'Early Bird Free VIP Upgrade Offer!'}
        </h3>
        <p className="text-zinc-400 font-sans text-xs md:text-sm max-w-md mt-1">
          {isExpired 
            ? 'The complementary VIP upgrade session has expired, but limited general admission tickets are still active.'
            : 'Lock in your Early Bird Pass within these 2 hours and get upgraded to VIP Cosmic Lounge benefits automatically!'
          }
        </p>
      </div>

      {/* Countdown Visualizer Cards */}
      {!isExpired ? (
        <div className="grid grid-cols-3 gap-4 md:gap-6 w-full max-w-sm mb-6">
          {/* Hours Card */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-zinc-950 rounded-2xl relative border border-white/5 flex items-center justify-center shadow-inner overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              <span className="text-glow-pink font-display font-black text-4xl md:text-5xl text-neon-pink leading-none filter drop-shadow-[0_0_15px_rgba(255,0,127,0.5)]">
                {hours}
              </span>
              <div className="absolute bottom-0 h-0.5 w-full bg-neon-pink" />
            </div>
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase mt-2">Hours</span>
          </div>

          {/* Minutes Card */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-zinc-950 rounded-2xl relative border border-white/5 flex items-center justify-center shadow-inner overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              <span className="text-glow-cyan font-display font-black text-4xl md:text-5xl text-neon-cyan leading-none filter drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]">
                {minutes}
              </span>
              <div className="absolute bottom-0 h-0.5 w-full bg-neon-cyan" />
            </div>
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase mt-2">Minutes</span>
          </div>

          {/* Seconds Card */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-zinc-950 rounded-2xl relative border border-white/5 flex items-center justify-center shadow-inner overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              <span className="text-glow-purple font-display font-black text-4xl md:text-5xl text-neon-purple leading-none filter drop-shadow-[0_0_15px_rgba(157,0,255,0.5)]">
                {seconds}
              </span>
              <div className="absolute bottom-0 h-0.5 w-full bg-neon-purple animate-pulse" />
            </div>
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase mt-2 font-bold">Seconds</span>
          </div>
        </div>
      ) : (
        <div className="bg-red-950/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3 w-full mb-6 max-w-sm justify-center">
          <AlertCircle className="text-red-500" size={18} />
          <span className="text-red-400 font-mono text-xs uppercase tracking-wide">
            Promotional Clock Has Run Out
          </span>
        </div>
      )}

      {/* Progress alert bar ticker */}
      {!isExpired && (
        <div className="w-full max-w-sm mb-6">
          <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 mb-2">
            <span className="flex items-center gap-1"><Timer size={10} /> TIME REMAINING</span>
            <span className="text-neon-cyan font-bold">{Math.floor(progressPercent)}% OF PROMO AVAILABILITY Left</span>
          </div>
          <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden p-[1px]">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full rounded-full bg-gradient-neon transition-all duration-1000 shadow-[0_0_8px_#ff007f]"
            />
          </div>
        </div>
      )}

      {/* CTA Button */}
      <button
        id="countdown-cta-btn"
        onClick={onScrollToTickets}
        className={`w-full max-w-sm py-4 rounded-xl font-display font-bold text-sm tracking-widest uppercase transition-all duration-300 transform outline-none flex items-center justify-center gap-2 shadow-xl hover:scale-105 ${
          isExpired
            ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
            : 'bg-gradient-neon text-white hover:shadow-neon-pink/40 shadow-neon-pink/20 hover:border-black'
        }`}
      >
        <Sparkles size={16} />
        {isExpired ? 'Secure Standard Passes Now' : 'Grab Early Bird & Upgrade Now'}
      </button>

      {/* Urgency Footer */}
      {!isExpired && (
        <p className="text-[10px] text-zinc-500 font-sans mt-3 text-center">
          *Upgrade will automatically inject during check-out when selecting the Early Bird module. Keep page open to secure active session rates.
        </p>
      )}
    </div>
  );
}
