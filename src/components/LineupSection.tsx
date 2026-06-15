/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, Instagram, Twitter, Music2, Globe, Sparkles, X, Heart, Calendar, MapPin, Clock } from 'lucide-react';
import { ARTISTS_DATA } from '../data';
import { Artist } from '../types';

interface LineupSectionProps {
  onAddToAgenda?: (artist: Artist) => void;
  favoritedIds?: string[];
  onToggleFavorite?: (id: string) => void;
}

export default function LineupSection({ favoritedIds = [], onToggleFavorite }: LineupSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [headlinersOnly, setHeadlinersOnly] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);

  const genres = ['ALL', 'EDM', 'HOUSE', 'TECHNO', 'INDIE', 'HIP-HOP', 'POP'];

  // Filter lineup based on search, category and headliners-only state
  const filteredArtists = useMemo(() => {
    return ARTISTS_DATA.filter((artist) => {
      const matchesSearch = artist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artist.genre.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGenre = activeFilter === 'ALL' || artist.genre === activeFilter;
      const matchesHeadliner = !headlinersOnly || artist.isHeadliner;
      return matchesSearch && matchesGenre && matchesHeadliner;
    }).sort((a, b) => b.popularity - a.popularity); // sort by popularity index
  }, [searchQuery, activeFilter, headlinersOnly]);

  return (
    <div className="w-full relative">
      {/* Background ambient radial circles */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-neon-purple/5 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-neon-cyan/5 rounded-full filter blur-[100px] pointer-events-none" />

      {/* Filter and Search Bar */}
      <div className="glass p-5 rounded-2xl border border-white/5 mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Genre Tags Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0 scroll-smooth">
          {genres.map((genre) => (
            <button
              key={genre}
              id={`genre-btn-${genre.toLowerCase()}`}
              onClick={() => setActiveFilter(genre)}
              className={`px-4 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-widest transition-all duration-300 pointer ${
                activeFilter === genre
                  ? 'bg-gradient-neon text-white shadow-md shadow-neon-pink/20 scale-105'
                  : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Search controls & Headliner Toggle */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Headliners Switch Toggle */}
          <label className="flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0 select-none">
            <input
              id="headliner-filter-checkbox"
              type="checkbox"
              checked={headlinersOnly}
              onChange={(e) => setHeadlinersOnly(e.target.checked)}
              className="sr-only peer"
            />
            <div className="relative w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-neon-pink peer-checked:after:bg-white peer-checked:after:border-none" />
            <span className="text-zinc-300 font-display font-medium text-xs tracking-wider uppercase">Headliners Only</span>
          </label>

          {/* Search Box Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={15} />
            <input
              id="artist-search"
              type="text"
              placeholder="Search artists / genres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950/80 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan/20 transition-all"
            />
            {searchQuery && (
              <button
                id="artist-search-clear"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid of Results */}
      {filteredArtists.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredArtists.map((artist) => {
            const isFav = favoritedIds.includes(artist.id);
            return (
              <div
                key={artist.id}
                className={`glass group rounded-2xl overflow-hidden hover:scale-[1.02] border transition-all duration-300 flex flex-col relative ${
                  artist.isHeadliner 
                    ? 'border-neon-pink/30 hover:border-neon-pink/70 hover:shadow-lg hover:shadow-neon-pink/10' 
                    : 'border-white/5 hover:border-neon-purple/40 hover:shadow-lg hover:shadow-neon-purple/10'
                }`}
              >
                {/* Artist Photo Container */}
                <div className="relative w-full aspect-square overflow-hidden bg-zinc-900">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090615] via-transparent to-black/30 z-10" />
                  <img
                    src={artist.image}
                    alt={artist.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />

                  {/* Top overlay pills */}
                  <div className="absolute top-3 left-3 right-3 z-20 flex justify-between items-center">
                    {/* Genre Badge */}
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-mono uppercase tracking-widest font-black ${
                      artist.genre === 'EDM' || artist.genre === 'HOUSE' || artist.genre === 'TECHNO'
                        ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30'
                        : 'bg-neon-pink/15 text-neon-pink border border-neon-pink/30'
                    }`}>
                      {artist.genre}
                    </span>

                    {/* Favorite button icon */}
                    {onToggleFavorite && (
                      <button
                        id={`fav-${artist.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(artist.id);
                        }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isFav 
                            ? 'bg-neon-pink text-white shadow-md shadow-neon-pink/50 border-none scale-110' 
                            : 'bg-black/40 hover:bg-white/10 text-zinc-300 hover:text-red-500'
                        }`}
                      >
                        <Heart size={14} fill={isFav ? "white" : "none"} />
                      </button>
                    )}
                  </div>

                  {/* Headliner glowing crown badge */}
                  {artist.isHeadliner && (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-neon-pink text-white text-[8px] font-mono tracking-widest uppercase px-3 py-1 rounded-full flex items-center gap-1 shadow-lg shadow-neon-pink/30">
                      <Sparkles size={8} className="animate-spin-slow" /> HEADLINER
                    </div>
                  )}
                </div>

                {/* Content Block */}
                <div className="p-5 flex flex-col flex-grow">
                  <h4 className="text-white font-display font-black text-xl tracking-tight leading-tight group-hover:text-neon-pink transition-colors">
                    {artist.name}
                  </h4>
                  <p className="text-zinc-500 font-sans text-xs mt-1.5 flex items-center gap-1.5 line-clamp-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan" /> {artist.stage}
                  </p>

                  <p className="text-zinc-400 text-xs mt-3 line-clamp-2 leading-relaxed">
                    {artist.biography}
                  </p>

                  <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                    {/* Schedule block icon */}
                    <div className="flex flex-col">
                      <span className="text-[10px] text-zinc-500 font-mono uppercase">SET TIME:</span>
                      <span className="text-white font-mono text-[11px] font-bold">{artist.time}</span>
                    </div>

                    {/* CTA Details Button */}
                    <button
                      id={`artist-bio-btn-${artist.id}`}
                      onClick={() => setSelectedArtist(artist)}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-white/10 hover:border-neon-cyan hover:bg-neon-cyan/5 text-zinc-300 hover:text-white transition-all text-xs font-mono"
                    >
                      INFO
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass rounded-2xl p-12 border border-white/5 text-center max-w-sm mx-auto">
          <p className="text-zinc-400 font-display font-medium text-sm">
            No artists match your query or filters. Adjust search criteria above.
          </p>
          <button
            id="reset-lineup-filters-btn"
            onClick={() => {
              setActiveFilter('ALL');
              setSearchQuery('');
              setHeadlinersOnly(false);
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-gradient-neon text-white text-xs font-mono font-bold tracking-widest uppercase hover:opacity-90"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Artist biography Modal popup dialog */}
      {selectedArtist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="absolute inset-0" onClick={() => setSelectedArtist(null)} />
          
          <div className="glass max-w-lg w-full rounded-3xl border border-white/10 overflow-hidden relative z-10 shadow-3xl flex flex-col animate-scale-up">
            {/* Top Close indicator */}
            <button
              id="close-artist-modal"
              onClick={() => setSelectedArtist(null)}
              className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-black/60 hover:bg-neon-pink/20 hover:text-neon-pink text-white flex items-center justify-center border border-white/10 transition-all outline-none"
            >
              <X size={16} />
            </button>

            {/* Banner picture */}
            <div className="relative h-48 md:h-56 bg-zinc-950">
              <div className="absolute inset-0 bg-gradient-to-t from-[#090615] via-[#090615]/30 to-black/40 z-10" />
              <img
                src={selectedArtist.image}
                alt={selectedArtist.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {/* Badges Overlay */}
              <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-neon-pink text-white rounded-full text-[9px] font-mono tracking-widest uppercase font-bold shadow-lg shadow-neon-pink/30">
                  DAY {selectedArtist.day} PASS
                </span>
                <span className="px-3 py-1 bg-neon-cyan/20 border border-neon-cyan text-neon-cyan rounded-full text-[9px] font-mono tracking-widest uppercase font-bold">
                  {selectedArtist.genre}
                </span>
                {selectedArtist.isHeadliner && (
                  <span className="px-3 py-1 bg-neon-purple text-white rounded-full text-[9px] font-mono tracking-widest uppercase font-bold shadow-lg shadow-neon-purple/30 flex items-center gap-1">
                    👑 HEADLINER
                  </span>
                )}
              </div>
            </div>

            {/* Modal Contents */}
            <div className="p-6 md:p-8 flex flex-col">
              <div className="flex items-center gap-3">
                <h3 className="text-white font-display font-black text-2xl md:text-3xl tracking-tight leading-none mb-1">
                  {selectedArtist.name}
                </h3>
                <div className="flex items-center gap-1 text-zinc-500 font-mono text-xs ml-auto shrink-0 bg-white/5 px-2.5 py-1 rounded-lg">
                  <Sparkles size={11} className="text-neon-pink" /> 
                  Popularity: <span className="text-white font-bold">{selectedArtist.popularity}%</span>
                </div>
              </div>

              {/* Set Info table */}
              <div className="grid grid-cols-3 gap-3 border-y border-white/5 py-4 my-4 bg-white/2">
                <div className="flex flex-col items-center text-center">
                  <Calendar size={13} className="text-neon-pink mb-1" />
                  <span className="text-[9px] text-zinc-500 font-mono uppercase">DATE / DAY:</span>
                  <span className="text-white text-xs font-bold font-mono">Day {selectedArtist.day} (Cali Coast)</span>
                </div>
                <div className="flex flex-col items-center text-center border-l border-r border-white/5">
                  <MapPin size={13} className="text-neon-cyan mb-1" />
                  <span className="text-[9px] text-zinc-500 font-mono uppercase">STAGE:</span>
                  <span className="text-neon-cyan text-xs font-bold font-mono truncate max-w-full">{selectedArtist.stage}</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <Clock size={13} className="text-neon-purple mb-1" />
                  <span className="text-[9px] text-zinc-500 font-mono uppercase">SET TIME:</span>
                  <span className="text-white text-xs font-bold font-mono">{selectedArtist.time}</span>
                </div>
              </div>

              {/* Biography text */}
              <h5 className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-1.5">Artistic Expression</h5>
              <p className="text-zinc-300 font-sans text-xs md:text-sm leading-relaxed mb-6">
                {selectedArtist.biography}
              </p>

              {/* Social icons row */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-zinc-500 font-mono uppercase">Channels:</span>
                  <div className="flex items-center gap-2">
                    {selectedArtist.socials.instagram && (
                      <a href={selectedArtist.socials.instagram} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-xl bg-white/5 hover:bg-neon-pink/10 text-zinc-400 hover:text-neon-pink flex items-center justify-center transition-all border border-white/10 hover:border-neon-pink/30">
                        <Instagram size={14} />
                      </a>
                    )}
                    {selectedArtist.socials.twitter && (
                      <a href={selectedArtist.socials.twitter} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-xl bg-white/5 hover:bg-neon-cyan/10 text-zinc-400 hover:text-neon-cyan flex items-center justify-center transition-all border border-white/10 hover:border-neon-cyan/30">
                        <Twitter size={14} />
                      </a>
                    )}
                    {selectedArtist.socials.spotify && (
                      <a href={selectedArtist.socials.spotify} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-xl bg-white/5 hover:bg-neon-purple/10 text-zinc-400 hover:text-neon-purple flex items-center justify-center transition-all border border-white/10 hover:border-neon-purple/30">
                        <Music2 size={14} />
                      </a>
                    )}
                    {selectedArtist.socials.website && (
                      <a href={selectedArtist.socials.website} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white flex items-center justify-center transition-all border border-white/10">
                        <Globe size={14} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onToggleFavorite && (
                    <button
                      id={`modal-fav-${selectedArtist.id}`}
                      onClick={() => onToggleFavorite(selectedArtist.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                        favoritedIds.includes(selectedArtist.id)
                          ? 'bg-neon-pink text-white shadow-lg shadow-neon-pink/30'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <Heart size={12} fill={favoritedIds.includes(selectedArtist.id) ? "white" : "none"} />
                      {favoritedIds.includes(selectedArtist.id) ? 'Bookmarked' : 'Add to Agenda'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
