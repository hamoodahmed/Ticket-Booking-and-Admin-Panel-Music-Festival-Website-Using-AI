/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Clock, Star, Calendar, MessageSquare, Flame, Sparkles, MapPin } from 'lucide-react';
import { SCHEDULE_DATA } from '../data';
import { ScheduleItem, Artist } from '../types';

interface ScheduleSectionProps {
  favoritedIds: string[];
  onToggleFavorite: (id: string) => void;
  artists: Artist[];
}

export default function ScheduleSection({ favoritedIds, onToggleFavorite, artists }: ScheduleSectionProps) {
  const [selectedDay, setSelectedDay] = useState<1 | 2 | 3>(1);
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [showAgendaOnly, setShowAgendaOnly] = useState(false);

  const stages = ['ALL', 'Eclipse Stage', 'Mirage Stage', 'Cosmic Oasis'];

  // Map schedule items to include full artist object for easy access
  const scheduleWithArtists = useMemo(() => {
    return SCHEDULE_DATA.map((item) => {
      const artist = artists.find((a) => a.id === item.artistId);
      return {
        ...item,
        artist
      };
    });
  }, [artists]);

  // Filters items by day, stage and agenda state
  const filteredSchedule = useMemo(() => {
    return scheduleWithArtists.filter((item) => {
      const matchDay = item.day === selectedDay;
      const matchStage = selectedStage === 'ALL' || item.stage === selectedStage;
      const matchAgenda = !showAgendaOnly || favoritedIds.includes(item.artistId);
      
      return matchDay && matchStage && matchAgenda;
    }).sort((a, b) => {
      // Sort chronologically by converting text time 08:00 PM to virtual index minutes
      const getMinutes = (timeStr: string) => {
        const [time, modifier] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (hours === 12) hours = 0;
        if (modifier === 'PM') hours += 12;
        return hours * 60 + minutes;
      };
      return getMinutes(a.timeStart) - getMinutes(b.timeStart);
    });
  }, [scheduleWithArtists, selectedDay, selectedStage, showAgendaOnly, favoritedIds]);

  return (
    <div className="w-full relative">
      {/* Absolute ambient lights */}
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-neon-cyan/5 rounded-full filter blur-[100px] pointer-events-none" />

      {/* Top Options Bar (Days and Stage select) */}
      <div className="flex flex-col gap-4 mb-8">
        {/* Days selection row */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-xl mx-auto">
          {[
            { tag: 1, label: 'Day 01', date: 'Fri, June 19' },
            { tag: 2, label: 'Day 02', date: 'Sat, June 20' },
            { tag: 3, label: 'Day 03', date: 'Sun, June 21' }
          ].map((item) => (
            <button
              key={item.tag}
              id={`schedule-day-tab-${item.tag}`}
              onClick={() => setSelectedDay(item.tag as any)}
              className={`p-3 rounded-2xl border flex flex-col items-center transition-all duration-300 ${
                selectedDay === item.tag
                  ? 'bg-gradient-neon text-white border-none shadow-lg shadow-neon-pink/25 scale-105'
                  : 'bg-white/5 text-zinc-400 border-white/5 hover:border-white/10 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="text-[10px] font-mono tracking-widest uppercase opacity-75">{item.label}</span>
              <span className="font-display font-light text-sm mt-0.5 whitespace-nowrap">{item.date}</span>
            </button>
          ))}
        </div>

        {/* Stages filtering and Personal agenda selector panel */}
        <div className="glass p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Stage selection list */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto">
            {stages.map((stg) => (
              <button
                key={stg}
                id={`stage-filter-${stg.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => setSelectedStage(stg)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono tracking-wider truncate shrink-0 transition-all ${
                  selectedStage === stg
                    ? 'bg-neon-cyan/25 text-neon-cyan border border-neon-cyan/40 font-bold'
                    : 'bg-zinc-950 text-zinc-500 hover:text-zinc-300 border border-white/5'
                }`}
              >
                {stg === 'ALL' ? 'All Stages' : stg}
              </button>
            ))}
          </div>

          {/* Agenda Switch Toggle */}
          <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
            <button
              id="schedule-toggle-agenda-btn"
              onClick={() => setShowAgendaOnly(!showAgendaOnly)}
              className={`px-4 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                showAgendaOnly
                  ? 'bg-neon-pink text-white shadow-md shadow-neon-pink/30'
                  : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              <Star size={13} fill={showAgendaOnly ? 'white' : 'none'} className={showAgendaOnly ? 'text-white' : 'text-neon-pink'} />
              <span>Personalized Agenda ({favoritedIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main schedule timeline list */}
      <div className="max-w-3xl mx-auto flex flex-col gap-5">
        {filteredSchedule.length > 0 ? (
          filteredSchedule.map((item, idx) => {
            const isFav = favoritedIds.includes(item.artistId);
            const artistObj = item.artist;
            
            return (
              <div
                key={item.id}
                className={`glass p-5 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row md:items-center gap-4 relative overflow-hidden group ${
                  isFav 
                    ? 'border-neon-pink/30 shadow-[0_0_15px_rgba(255,0,127,0.04)] bg-neon-pink/[0.02]' 
                    : 'border-white/5 hover:border-white/15'
                }`}
              >
                {/* Visual side glow indicator for stage colors */}
                <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                  item.stage === 'Eclipse Stage' 
                    ? 'bg-neon-pink' 
                    : item.stage === 'Mirage Stage' 
                    ? 'bg-neon-purple' 
                    : 'bg-neon-cyan'
                }`} />

                {/* Clock indicator */}
                <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1 shrink-0 px-2 min-w-[125px]">
                  <div className="flex items-center gap-1.5 text-zinc-400 font-mono text-xs">
                    <Clock size={12} className="text-neon-cyan" />
                    <span>START:</span>
                  </div>
                  <span className="text-white font-display font-black text-lg md:text-xl leading-none">
                    {item.timeStart}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    to {item.timeEnd}
                  </span>
                </div>

                {/* Artist Image & Name group */}
                <div className="flex items-center gap-4 flex-grow px-2">
                  {artistObj && (
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-900 border border-white/10 shrink-0">
                      <img
                        src={artistObj.image}
                        alt={item.artistName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-all"
                      />
                    </div>
                  )}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h4 className="text-white font-display font-black text-lg tracking-tight group-hover:text-neon-cyan transition-colors">
                        {item.artistName}
                      </h4>
                      {artistObj?.isHeadliner && (
                        <span className="px-2 py-0.5 bg-neon-pink/20 text-neon-pink border border-neon-pink/30 rounded text-[8px] font-mono uppercase tracking-widest font-black">
                          HEADLINER
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin size={10} className="text-neon-purple" /> {item.stage}
                      </span>
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-zinc-800" />
                      <span className="text-zinc-400 uppercase tracking-wider">{artistObj?.genre} Set</span>
                    </div>
                    {item.description && (
                      <p className="text-zinc-400 text-xs mt-2 font-sans italic opacity-85 leading-tight">
                        &ldquo;{item.description}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                {/* Star visual marker / agenda selector */}
                <div className="flex items-center self-end md:self-auto gap-3 pl-2 sm:pl-0">
                  <button
                    id={`schedule-star-${item.artistId}`}
                    onClick={() => onToggleFavorite(item.artistId)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      isFav 
                        ? 'bg-neon-pink/20 text-neon-pink border border-neon-pink/35 shadow-inner' 
                        : 'bg-zinc-900 text-zinc-500 hover:text-white border border-white/5 hover:border-white/15'
                    }`}
                    title={isFav ? "Remove from my Agenda" : "Add to my Agenda"}
                  >
                    <Star size={15} fill={isFav ? '#ff007f' : 'none'} />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="glass rounded-2xl p-12 border border-white/5 text-center max-w-sm mx-auto">
            <Star className="text-zinc-600 mx-auto mb-3 animate-pulse" size={24} />
            <h5 className="text-white font-display font-bold text-sm">
              {showAgendaOnly ? 'Personalized Agenda Empty' : 'No schedules match selection'}
            </h5>
            <p className="text-zinc-500 font-sans text-xs mt-1.5 leading-relaxed">
              {showAgendaOnly 
                ? 'Select artists in the Lineup section by clicking the heart icons, and they will populate your personal agenda sequence here!'
                : 'Adjust your stage filters or select another day to view other performance lists.'
              }
            </p>
            {showAgendaOnly && (
              <button
                id="disable-agenda-only-btn"
                onClick={() => setShowAgendaOnly(false)}
                className="mt-4 px-4 py-2 rounded-xl bg-gradient-neon text-white text-xs font-mono font-bold uppercase tracking-widest"
              >
                Show Master Times
              </button>
            )}
          </div>
        )}
      </div>

      {/* Suffix/Timing notice footer */}
      <p className="text-[11px] font-mono text-zinc-500 mt-8 text-center max-w-md mx-auto">
        *Performance timings may change by ±5 mins at director discretion. Lock in notifications to receive real-time SMS alerts about scheduled delays!
      </p>
    </div>
  );
}
