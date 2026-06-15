/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Compass, Ticket, Music, Sparkles, Heart, Mail, 
  MapPin, Radio, Calendar, Info, ShieldCheck, ChevronUp, Bell, ArrowRight, Clock
} from 'lucide-react';

import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';

import { ARTISTS_DATA } from './data';
import { Artist } from './types';

// Subcomponents import
import HeroSection from './components/HeroSection';
import AudioPlayer from './components/AudioPlayer';
import CountdownTimer from './components/CountdownTimer';
import LineupSection from './components/LineupSection';
import ScheduleSection from './components/ScheduleSection';
import TicketSection from './components/TicketSection';
import VenueSection from './components/VenueSection';
import GallerySection from './components/GallerySection';
import FAQSection from './components/FAQSection';
import Testimonials from './components/Testimonials';

import AuthModal from './components/AuthModal';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';


export default function App() {
  const [favoritedIds, setFavoritedIds] = useState<string[]>([]);
  const [isCountdownActive, setIsCountdownActive] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showAdminConsole, setShowAdminConsole] = useState(false);

  // Synchronize authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const docSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (docSnap.exists()) {
            setCurrentUser(docSnap.data() as UserProfile);
          } else {
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Attendee',
              email: firebaseUser.email || '',
              role: firebaseUser.email === 'danishkrone75@gmail.com' ? 'admin' : 'user',
              createdAt: new Date().toISOString()
            };
            setCurrentUser(fallbackProfile);
          }
        } catch (e) {
          console.error("Auth state synchronization error:", e);
        }
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);


  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavs = localStorage.getItem('neon_oasis_bookmarked_agendas');
    if (savedFavs) {
      try {
        setFavoritedIds(JSON.parse(savedFavs));
      } catch (e) {
        // clear local corruption
      }
    }

    // Trigger welcoming visual notification drawer
    const welcomeTimer = setTimeout(() => {
      triggerNotification("🎁 Welcome to California Wavefront! Double-tap hearts on artists to craft your custom Day 1-3 timetable.");
    }, 4000);

    return () => clearTimeout(welcomeTimer);
  }, []);

  // Update scrolled state and scroll top indicators
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
      setShowScrollTop(window.scrollY > 800);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync favorites
  const toggleFavoriteArtist = (id: string) => {
    setFavoritedIds((prev) => {
      let updated: string[];
      if (prev.includes(id)) {
        updated = prev.filter((item) => item !== id);
        triggerNotification(`💔 Set item removed from your personal calendar agenda.`);
      } else {
        updated = [...prev, id];
        const artistName = ARTISTS_DATA.find(a => a.id === id)?.name || "Artist";
        triggerNotification(`💖 Added ${artistName} to your personalized schedule agenda structure!`);
      }
      localStorage.setItem('neon_oasis_bookmarked_agendas', JSON.stringify(updated));
      return updated;
    });
  };

  const triggerNotification = (msg: string) => {
    setActiveNotification(msg);
    setTimeout(() => {
      setActiveNotification((current) => current === msg ? null : current);
    }, 6000);
  };

  // Safe scroll pointer
  const scrollToBlock = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    triggerNotification("🚀 LOCKED IN! We dispatched our official Day 1 Stage Poster and Shuttle Maps to your inbox.");
    setNewsletterEmail('');
  };

  return (
    <div className="bg-[#030014] text-slate-100 font-sans min-h-screen relative selection:bg-pink-500 selection:text-white overflow-x-hidden">
      {/* Animated Mesh Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-[400px] h-[400px] bg-purple-600/25 rounded-full blur-[100px] animate-float"></div>
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-pink-600/15 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/3 right-1/4 w-[250px] h-[250px] bg-orange-500/8 rounded-full blur-[80px]"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[130px] animate-pulse-slow"></div>
      </div>

      {/* Immersive Dark Cosmic backdrop canvas star grid */}
      <div 
        className="absolute inset-0 z-0 bg-repeat bg-center opacity-30 pointer-events-none" 
        style={{ backgroundImage: 'radial-gradient(ellipse at center, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '24px 24px' }}
      />

      {/* Floating Interactive Toast alerts */}
      {activeNotification && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-[#0a0717]/95 backdrop-blur-md text-white px-5 py-4.5 rounded-2xl border border-neon-cyan/40 shadow-2xl shadow-neon-cyan/10 flex items-start gap-3 animate-slide-up relative">
          <div className="w-2 h-2 rounded-full bg-neon-cyan mt-1.5 shrink-0 animate-ping" />
          <p className="text-xs leading-normal font-sans font-medium flex-grow pr-4">
            {activeNotification}
          </p>
          <button 
            id="close-toast-alert"
            onClick={() => setActiveNotification(null)} 
            className="absolute top-2.5 right-3 text-zinc-500 hover:text-white transition-colors font-mono text-[10px]"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Scroll to top floating controller */}
      {showScrollTop && (
        <button
          id="scroll-to-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 left-6 z-40 w-11 h-11 rounded-full bg-white/5 backdrop-blur-lg border border-white/15 hover:border-pink-500 text-white flex items-center justify-center shadow-lg hover:shadow-pink-500/10 hover:scale-105 transition-all outline-none"
          title="Scroll Back To Top"
        >
          <ChevronUp size={20} />
        </button>
      )}

      {/* 
        ========================================================================
        STICKY HEADER NAVIGATION
        ========================================================================
      */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled 
          ? 'bg-[#030014]/65 backdrop-blur-xl border-b border-white/10 py-3 shadow-xl' 
          : 'bg-transparent py-5'
      }`}>
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          
          {/* Logo Brand Title */}
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <Compass className="text-pink-500 animate-spin-slow" size={22} />
            <span className="text-white font-display font-black text-lg md:text-xl tracking-widest text-glow-pink select-none uppercase">
              NEON<span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 font-light">OASIS</span>
            </span>
          </div>

          {/* Desktop Navigation list */}
          <div className="hidden lg:flex items-center gap-7 text-[11px] font-display font-extrabold tracking-widest uppercase text-slate-400 select-none">
            <button id="nav-home" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors cursor-pointer">HOME</button>
            <button id="nav-lineup" onClick={() => scrollToBlock('lineup')} className="hover:text-white transition-colors cursor-pointer">LINEUP</button>
            <button id="nav-schedule" onClick={() => scrollToBlock('schedule')} className="hover:text-white transition-colors cursor-pointer">SCHEDULE</button>
            
            {currentUser && (
              <>
                <button 
                  id="nav-hub-link" 
                  onClick={() => {
                    setShowDashboard(true);
                    setShowAdminConsole(false);
                    setTimeout(() => scrollToBlock('lobby-dashboard-anchor'), 50);
                  }} 
                  className={`transition-colors cursor-pointer ${showDashboard ? 'text-pink-400 font-black' : 'hover:text-white'}`}
                >
                  MY LOBBY
                </button>
                {currentUser.role === 'admin' && (
                  <button 
                    id="nav-admin-link" 
                    onClick={() => {
                      setShowAdminConsole(true);
                      setShowDashboard(false);
                      setTimeout(() => scrollToBlock('admin-console-anchor'), 50);
                    }} 
                    className={`transition-colors cursor-pointer ${showAdminConsole ? 'text-purple-400 font-black' : 'hover:text-white'}`}
                  >
                    ROOT
                  </button>
                )}
              </>
            )}

            <button id="nav-tickets" onClick={() => scrollToBlock('tickets')} className="hover:text-white transition-colors cursor-pointer text-pink-500">TICKETS</button>
            <button id="nav-venue" onClick={() => scrollToBlock('venue')} className="hover:text-white transition-colors cursor-pointer">VENUE</button>
            <button id="nav-gallery" onClick={() => scrollToBlock('gallery')} className="hover:text-white transition-colors cursor-pointer">MEMORIES</button>
            <button id="nav-faqs" onClick={() => scrollToBlock('faqs')} className="hover:text-white transition-colors cursor-pointer">FAQs</button>
          </div>

          {/* Right cluster actions header: bookmarks indicators / Sound indicators */}
          <div className="flex items-center gap-3">
            
            {/* Total bookmarks display badge */}
            {favoritedIds.length > 0 && (
              <button 
                id="header-bookmarks-badge"
                onClick={() => scrollToBlock('schedule')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-600/15 border border-purple-500/30 text-purple-400 text-xs font-mono font-bold animate-pulse"
                title={`${favoritedIds.length} artists stars tracked`}
              >
                <Heart size={11} className="fill-purple-500 text-purple-400" />
                <span>{favoritedIds.length} SETS</span>
              </button>
            )}

            {/* Profile Action controllers */}
            {currentUser ? (
              <div className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-full pl-3 pr-1 py-1 text-xs">
                <span className="text-[10px] font-mono text-zinc-300 font-bold uppercase tracking-wider hidden sm:inline">
                  👑 {currentUser.fullName.split(' ')[0]}
                </span>
                <button
                  id="header-signout-btn"
                  onClick={async () => {
                    await signOut(auth);
                    setCurrentUser(null);
                    setShowDashboard(false);
                    setShowAdminConsole(false);
                    triggerNotification("👋 Logged out securely. See you in the sands!");
                  }}
                  className="px-3 py-1.5 text-[9px] font-mono font-black uppercase text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-full transition-colors cursor-pointer border-none"
                >
                  OUT
                </button>
              </div>
            ) : (
              <button
                id="header-login-btn"
                onClick={() => setShowAuthModal(true)}
                className="px-4 py-2 text-[10px] font-mono font-black uppercase rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-250 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}

            {/* Quick Header Checkout button */}
            <button
              id="header-checkout-btn"
              onClick={() => scrollToBlock('tickets')}
              className="px-6 py-2 text-[10px] md:text-xs font-display font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/15 hover:shadow-pink-500/30 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer whitespace-nowrap border-none outline-none"
            >
              Secure Passes
            </button>
          </div>
        </div>
      </nav>

      {/* 
        ========================================================================
        HERO SECTION BANNER
        ========================================================================
      */}
      <HeroSection 
        onScrollToLineup={() => scrollToBlock('lineup')} 
        onScrollToTickets={() => scrollToBlock('tickets')} 
        onScrollToSoundscape={() => scrollToBlock('soundscape-container')}
        isTimerActive={isCountdownActive}
        totalFavorites={favoritedIds.length}
      />

      {/* 
        ========================================================================
        MAIN BODY SECTIONS CONTAINER
        ========================================================================
      */}
      <main className="w-full max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-24 md:gap-32 pb-24 relative z-20">
        
        {/*
          ========================================================================
          AMBIENT SYNTHESIZER SOUNDSCAPE
          ========================================================================
        */}
        <section id="soundscape-container" className="scroll-mt-24">
          <div className="flex flex-col items-center justify-center text-center gap-1.5 mb-6">
            <h4 className="text-glow-yellow text-neon-yellow font-mono text-[10px] uppercase font-black tracking-widest leading-none">
              Immersive Ocean Soundscapes
            </h4>
            <h2 className="text-white font-display font-black text-2xl md:text-4xl tracking-tight leading-none mt-1">
              Active Sunset Board Synthesis
            </h2>
            <p className="text-zinc-500 font-sans text-xs max-w-sm mt-1">
              Experience dynamic California beach vibes live inside our custom digital synth below!
            </p>
          </div>
          <AudioPlayer />
        </section>

        {/* 
          ========================================================================
          PROMOTIONAL URGENCYOffers HUB
          ========================================================================
        */}
        <section id="countdown-banner" className="scroll-mt-24">
          <CountdownTimer 
            onExpired={() => setIsCountdownActive(false)} 
            onScrollToTickets={() => scrollToBlock('tickets')}
          />
        </section>

        {/* 
          ========================================================================
          LINEUP SECTION
          ========================================================================
        */}
        <section id="lineup" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-neon-purple/10 border border-neon-purple/20 rounded-full text-glow-purple text-neon-purple font-mono text-[10px] uppercase font-bold tracking-widest mb-3 select-none">
              <Calendar size={11} className="text-neon-purple" /> THE 2026 LINEUP SHEETS
            </span>
            <h2 className="text-white font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none">
              Pacific Sands Wavemakers
            </h2>
            <p className="text-zinc-400 font-sans text-sm max-w-md mt-3 leading-relaxed">
              Explore forty-plus global electronic pioneers, underground techno prophets, and dream-rock visionaries performing live under California beach skies.
            </p>
          </div>
          
          <LineupSection 
            favoritedIds={favoritedIds} 
            onToggleFavorite={toggleFavoriteArtist}
          />
        </section>

        {/* 
          ========================================================================
          TIMELINE SET SCHEDULE PANEL
          ========================================================================
        */}
        <section id="schedule" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-neon-cyan/10 border border-neon-cyan/20 rounded-full text-glow-cyan text-neon-cyan font-mono text-[10px] uppercase font-bold tracking-widest mb-3 select-none">
              <Clock size={11} className="text-neon-cyan" /> CALENDAR CHRONOLOGY TIMETABLE
            </span>
            <h2 className="text-white font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none">
              Dune Stage Schedule
            </h2>
            <p className="text-zinc-400 font-sans text-sm max-w-md mt-3 leading-relaxed">
              Tap days and stages to plan your weekends. Filter by personalized agendas to render a customized, conflict-free coordinate sequence based on favorites!
            </p>
          </div>

          <ScheduleSection 
            favoritedIds={favoritedIds} 
            onToggleFavorite={toggleFavoriteArtist} 
            artists={ARTISTS_DATA}
          />
        </section>

        {/* 
          ========================================================================
          SECURE ADMINISTRATIVE PANEL CARD
          ========================================================================
        */}
        {currentUser && currentUser.role === 'admin' && showAdminConsole && (
          <section id="admin-console-anchor" className="scroll-mt-24 animate-scale-up">
            <AdminPanel 
              currentAdminUid={currentUser.uid}
              triggerGlobalNotification={triggerNotification}
            />
          </section>
        )}

        {/* 
          ========================================================================
          LOBBY ATTENDEE HUB PASS PORTAL
          ========================================================================
        */}
        {currentUser && showDashboard && (
          <section id="lobby-dashboard-anchor" className="scroll-mt-24 animate-scale-up">
            <UserDashboard 
              userProfile={currentUser} 
              onUpdateProfile={(updated) => setCurrentUser(updated)}
              triggerGlobalNotification={triggerNotification}
            />
          </section>
        )}

        {/* 
          ========================================================================
          TIKET PASSES PRICING TABLES
          ========================================================================
        */}
        <section id="tickets" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-neon-pink/10 border border-neon-pink/20 rounded-full text-glow-pink text-neon-pink font-mono text-[10px] uppercase font-bold tracking-widest mb-3 select-none">
              <Ticket size={11} className="text-neon-pink" /> INSTANT WRISTBAND DELIVERY
            </span>
            <h2 className="text-white font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none">
              Select Your Entrance Pass
            </h2>
            <p className="text-zinc-400 font-sans text-sm max-w-md mt-3 leading-relaxed">
              Choose between pristine standard beach access or premium VIP decks. Double-save remaining early bird promotional rates before prices escalate!
            </p>
          </div>

          <TicketSection 
            isCountdownActive={isCountdownActive} 
            currentUser={currentUser}
            triggerGlobalNotification={triggerNotification}
            triggerAuthModal={() => setShowAuthModal(true)}
          />
        </section>

        {/* 
          ========================================================================
          VENUE & PARKING DETAILS (INTERACTIVE SVG MAP)
          ========================================================================
        */}
        <section id="venue" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-[#ffea00]/10 border border-[#ffea00]/20 rounded-full text-glow-yellow text-neon-yellow font-mono text-[10px] uppercase font-bold tracking-widest mb-3 select-none">
              <Compass size={11} className="text-neon-yellow" /> PACIFIC DUNES SOUTHERN COVE
            </span>
            <h2 className="text-white font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none">
              Venue & Parking Guide
            </h2>
            <p className="text-zinc-400 font-sans text-sm max-w-md mt-3 leading-relaxed">
              Explore dynamic coordinates with our interactive dunes SVG blueprint. Track local vehicular shuttle transit arrivals in real-time below!
            </p>
          </div>

          <VenueSection />
        </section>

        {/* 
          ========================================================================
          MEMORIES GALLERY SLIDE
          ========================================================================
        */}
        <section id="gallery" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-neon-pink/10 border border-neon-pink/20 rounded-full text-glow-pink text-neon-pink font-mono text-[10px] uppercase font-bold tracking-widest mb-3 select-none">
              <Radio size={11} className="text-neon-pink animate-pulse" /> PREVIOUS ANNUAL SNAPSHOTS
            </span>
            <h2 className="text-white font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none">
              Memories & Crowd Dunes
            </h2>
            <p className="text-zinc-400 font-sans text-sm max-w-md mt-3 leading-relaxed">
              Peer through the haze of past sunset beach sets, light tunnel laser grids, and front row crowds. Tap frames to trigger full-screen slideshows!
            </p>
          </div>

          <GallerySection />
        </section>

        {/* 
          ========================================================================
          TESTIMONIAL STORIES
          ========================================================================
        */}
        <section id="testimonials" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <h2 className="text-white font-display font-black text-2xl md:text-4xl tracking-tight leading-none">
              Echoes From The Dunes
            </h2>
            <p className="text-zinc-500 font-sans text-xs max-w-sm mt-1">
              Read verified testimonials from former VIP buyers, sound producers, and beach travelers.
            </p>
          </div>

          <Testimonials />
        </section>

        {/* 
          ========================================================================
          COLLAPSIBLE SEARCH-ENABLED FAQs
          ========================================================================
        */}
        <section id="faqs" className="scroll-mt-24">
          <div className="flex flex-col mb-10 text-center items-center">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-neon-cyan/10 border border-neon-cyan/20 rounded-full text-glow-cyan text-neon-cyan font-mono text-[10px] uppercase font-bold tracking-widest mb-3 select-none">
              <Info size={11} className="text-neon-cyan" /> ATTENDEE TRAVEL RESOLUTIONS
            </span>
            <h2 className="text-white font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tighter leading-none">
              Essential Inquiries
            </h2>
            <p className="text-zinc-400 font-sans text-sm max-w-md mt-3 leading-relaxed">
              Check our automated information logs for guidance regarding entry criteria, refunds, hotel shuttle routes, and camping items restrictions.
            </p>
          </div>

          <FAQSection />
        </section>
      </main>

      {/* 
        ========================================================================
        FOOTER AND NEWSLETTER
        ========================================================================
      */}
      <footer className="w-full bg-[#030014] border-t border-white/10 py-16 relative z-20">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-12">
          
          {/* Newsletter signup high-conversion section */}
          <div className="glass p-6 md:p-10 rounded-3xl border border-white/10 max-w-3xl w-full mx-auto relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/10 rounded-full filter blur-[35px] pointer-events-none" />
            
            <div className="flex flex-col text-left max-w-md gap-1.5">
              <h4 className="text-white font-display font-black text-xl tracking-tight leading-none">
                Join the Coastal Oasis Collective
              </h4>
              <p className="text-slate-400 font-sans text-xs sm:text-xs leading-normal">
                Sign up with your electronic email to unlock daily headliner announcements, secret sunset slots, and complementary early transit shuttle passes.
              </p>
            </div>

            <form onSubmit={handleNewsletterSubmit} className="w-full md:w-auto flex items-center gap-2 relative shrink-0">
              {newsletterSubscribed ? (
                <div className="px-5 py-3 rounded-xl bg-purple-500/10 border border-purple-500/35 text-purple-400 text-xs font-semibold flex items-center gap-2 animate-fade-in">
                  <ShieldCheck size={14} /> Registered for Announcements!
                </div>
              ) : (
                <div className="flex items-center gap-2 w-full sm:w-80">
                  <input
                    id="newsletter-email"
                    type="email"
                    placeholder="Lock in email address"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full bg-[#030014]/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
                  />
                  <button
                    id="newsletter-submit-btn"
                    type="submit"
                    className="p-3 bg-pink-500 hover:bg-pink-600 text-white rounded-xl transition-all shadow-md shadow-pink-500/20 hover:shadow-pink-500/40 shrink-0 border-none outline-none cursor-pointer"
                    title="Subscribe"
                  >
                    <Mail size={15} />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Socials, Locations, Branding details */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-6 border-t border-white/5 text-xs text-slate-500 font-mono">
            
            {/* Branding details */}
            <div className="flex flex-col gap-4">
              <div 
                className="flex items-center gap-2 cursor-pointer pb-2"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <Compass className="text-pink-500" size={18} />
                <span className="text-white font-display font-black text-sm tracking-widest text-glow-pink">
                  NEON<span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 font-light">OASIS</span>
                </span>
              </div>
              <p className="font-sans text-[11px] leading-relaxed">
                An annual beachfront gathering on Pacific Dune Shores, celebrating deep electronic visual sequences, house music progression, and California oceanside culture.
              </p>
              <span className="text-[10px] text-slate-600">
                &copy; 2026 California Dunes Music Festival, LLC. Fictional Mock Event.
              </span>
            </div>

            {/* Timetables info */}
            <div>
              <h5 className="text-slate-300 font-bold tracking-widest uppercase mb-3.5 flex items-center gap-1">
                <Calendar size={13} className="text-purple-400" /> DUNE DATES 2026
              </h5>
              <ul className="space-y-2 text-[11px] text-zinc-400 select-none">
                <li className="flex justify-between"><span>Friday, June 19:</span> <span className="text-white font-bold">2:00PM - Midnight</span></li>
                <li className="flex justify-between"><span>Saturday, June 20:</span> <span className="text-white font-bold">2:00PM - Midnight</span></li>
                <li className="flex justify-between"><span>Sunday, June 21:</span> <span className="text-white font-bold">2:00PM - 11:30PM</span></li>
                <li className="text-slate-600 mt-1">*Beach camping lounges remain active till 2:00AM daily.</li>
              </ul>
            </div>

            {/* Quick scrolls shortcuts */}
            <div>
              <h5 className="text-slate-300 font-bold tracking-widest uppercase mb-3.5">NAVIGATION MAP</h5>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
                <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors text-left cursor-pointer">Header Lobby</button>
                <button onClick={() => scrollToBlock('lineup')} className="hover:text-white transition-colors text-left cursor-pointer">Artists Lineup</button>
                <button onClick={() => scrollToBlock('schedule')} className="hover:text-white transition-colors text-left cursor-pointer">Set Timetable</button>
                <button onClick={() => scrollToBlock('tickets')} className="hover:text-white transition-colors text-left cursor-pointer">Secure Passes</button>
                <button onClick={() => scrollToBlock('venue')} className="hover:text-white transition-colors text-left cursor-pointer">Maps & Parking</button>
                <button onClick={() => scrollToBlock('gallery')} className="hover:text-white transition-colors text-left cursor-pointer">Snap Galleries</button>
              </div>
            </div>

            {/* Social linkages */}
            <div>
              <h5 className="text-slate-300 font-bold tracking-widest uppercase mb-3.5">BEACH NETWORKS</h5>
              <div className="flex flex-wrap gap-2.5 mb-4">
                {['INSTAGRAM', 'TWITTER', 'YOUTUBE', 'SPOTIFY'].map((net) => (
                  <a
                    key={net}
                    href={`https://www.google.com/search?q=music+festival+${net}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-pink-500 hover:text-white transition-all text-[9px] hover:bg-pink-500/10"
                  >
                    {net}
                  </a>
                ))}
              </div>
              <p className="font-sans text-[11px] text-slate-600 leading-tight">
                Warning: Mock event created for the AI Studio Workspace platform. All trademarks are property of their respective owners.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Authentications Modal overlay */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={(profile, message) => {
          setCurrentUser(profile);
          triggerNotification(message);
          if (profile.role === 'admin') {
            setShowAdminConsole(true);
            setShowDashboard(false);
            setTimeout(() => scrollToBlock('admin-console-anchor'), 200);
          } else {
            setShowDashboard(true);
            setShowAdminConsole(false);
            setTimeout(() => scrollToBlock('lobby-dashboard-anchor'), 200);
          }
        }}
        triggerGlobalNotification={triggerNotification}
      />
    </div>
  );
}
