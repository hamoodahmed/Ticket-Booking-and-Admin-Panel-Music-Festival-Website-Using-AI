/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, HelpCircle, MessageSquare } from 'lucide-react';
import { FAQ_DATA } from '../data';
import { FAQItem } from '../types';

export default function FAQSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('faq1'); // First item expanded by default

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  // Group and sort FAQ based on text query match
  const filteredFAQs = useMemo(() => {
    return FAQ_DATA.filter((item) => {
      return (
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [searchQuery]);

  // Group filtered results by category
  const groupedFAQs = useMemo(() => {
    const groups: { [key: string]: FAQItem[] } = {};
    filteredFAQs.forEach((item) => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredFAQs]);

  return (
    <div className="w-full relative max-w-3xl mx-auto">
      {/* Search Input for FAQs */}
      <div className="relative mb-8 w-full max-w-md mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
        <input
          id="faq-search"
          type="text"
          placeholder="Type keyword viz 'parking', 'refund', 'shuttle'..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            // If user searches, auto expand first hit
            if (e.target.value.length > 2 && filteredFAQs.length > 0) {
              setExpandedId(filteredFAQs[0].id);
            }
          }}
          className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-12 pr-10 py-3.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-neon-pink focus:ring-1 focus:ring-neon-pink/10 transition-all font-sans"
        />
        {searchQuery && (
          <button
            id="faq-search-clear"
            onClick={() => {
              setSearchQuery('');
              setExpandedId('faq1');
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white font-mono text-[10px]"
          >
            Clear
          </button>
        )}
      </div>

      {/* Accordions group by category */}
      {Object.keys(groupedFAQs).length > 0 ? (
        <div className="flex flex-col gap-6">
          {(Object.entries(groupedFAQs) as [string, FAQItem[]][]).map(([category, items]) => (
            <div key={category} className="flex flex-col gap-3">
              {/* Category indicator header */}
              <h5 className="text-glow-pink text-neon-pink font-display font-medium text-[10px] uppercase tracking-widest pl-1">
                {category}
              </h5>

              <div className="flex flex-col gap-2">
                {items.map((item) => {
                  const isExpanded = expandedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`glass rounded-2xl border transition-all duration-300 overflow-hidden ${
                        isExpanded
                          ? 'border-neon-pink/35 shadow-[0_0_15px_rgba(255,0,127,0.02)]'
                          : 'border-white/5 hover:border-white/12'
                      }`}
                    >
                      {/* Accordion header text trigger */}
                      <button
                        id={`faq-toggle-${item.id}`}
                        onClick={() => toggleExpand(item.id)}
                        className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 outline-none focus:outline-none select-none hover:bg-white/[0.01]"
                      >
                        <span className="text-white font-display font-bold text-xs md:text-sm tracking-tight leading-snug">
                          {item.question}
                        </span>
                        <span className={`shrink-0 text-zinc-500 transition-transform duration-300 ${isExpanded ? 'text-neon-pink transform rotate-180 bg-neon-pink/10 rounded-lg p-1 border border-neon-pink/20' : 'bg-white/5 rounded-lg p-1 border border-white/5'}`}>
                          <ChevronDown size={14} />
                        </span>
                      </button>

                      {/* Content panel height toggle */}
                      <div
                        style={{ height: isExpanded ? 'auto' : 0 }}
                        className={`transition-all duration-300 ease-in-out ${
                          isExpanded ? 'border-t border-white/5' : 'pointer-events-none'
                        }`}
                      >
                        {isExpanded && (
                          <div className="px-5 py-4.5 bg-zinc-950/40">
                            <p className="text-zinc-400 font-sans text-xs md:text-sm leading-relaxed">
                              {item.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl p-10 border border-white/5 text-center max-w-sm mx-auto">
          <HelpCircle className="text-zinc-650 mx-auto mb-2.5" size={24} />
          <p className="text-zinc-400 font-display font-medium text-xs">
            No active FAQ answers correspond to your search query. Try other keywords!
          </p>
          <button
            id="clear-faq-search-btn"
            onClick={() => setSearchQuery('')}
            className="mt-3 text-xs text-neon-pink hover:text-[#ff3399] tracking-wider uppercase font-bold"
          >
            Reveal All FAQs
          </button>
        </div>
      )}

      {/* Footer helpline label */}
      <div className="bg-[#0e0a1f]/35 border border-white/5 rounded-2xl p-4 mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-2">
          <MessageSquare size={15} className="text-neon-cyan" />
          <p className="text-[11px] text-zinc-400 font-sans">
            Have an alternative inquiry or custom medical accommodations question?
          </p>
        </div>
        <a
          href="mailto:support@calinfestival.com"
          className="text-[11px] font-mono text-neon-cyan hover:text-white uppercase font-bold tracking-widest text-glow-cyan"
        >
          Dispatch Ticket Email →
        </a>
      </div>
    </div>
  );
}
