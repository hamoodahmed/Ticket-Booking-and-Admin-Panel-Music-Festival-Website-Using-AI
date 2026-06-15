/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, Radio, AlertCircle, Headphones } from 'lucide-react';
import { PLAYABLE_TRACKS } from '../data';
import { PlayableTrack } from '../types';

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [filterCutoff, setFilterCutoff] = useState(1200); // Hz
  const [resonance, setResonance] = useState(5); // Q value
  const [volume, setVolume] = useState(0.4);
  const [unlocked, setUnlocked] = useState(false);
  const [visualizerHeights, setVisualizerHeights] = useState<number[]>(new Array(16).fill(15));
  
  const currentTrack = PLAYABLE_TRACKS[currentTrackIndex];
  
  // Real audio API references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const delayNodeRef = useRef<DelayNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);

  // Initialize Audio Context on click
  const initAudio = () => {
    if (audioCtxRef.current) return;
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      // Master Gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime);
      gainNodeRef.current = masterGain;

      // Filter (Lowpass by default to sound warm and lush)
      const lowpassFilter = ctx.createBiquadFilter();
      lowpassFilter.type = 'lowpass';
      lowpassFilter.frequency.setValueAtTime(filterCutoff, ctx.currentTime);
      lowpassFilter.Q.setValueAtTime(resonance, ctx.currentTime);
      filterRef.current = lowpassFilter;

      // Delay Line for massive atmospheric space
      const delay = ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(0.35, ctx.currentTime);
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.4, ctx.currentTime);
      delayNodeRef.current = delay;

      // Analyser Node for the live music visualizer
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      // Connect nodes: Oscillators -> Filter -> Master Gain -> Analyser -> Destination
      // Feed filter into delay too
      lowpassFilter.connect(masterGain);
      
      // Delay Loop
      lowpassFilter.connect(delay);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay); // loop back
      delayFeedback.connect(masterGain); // mix back

      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      setUnlocked(true);
    } catch (e) {
      console.error("Failed to initialize Web Audio API", e);
    }
  };

  // Start sound synthesis
  const startSynthesis = () => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;

    // Stop existing nodes just in case
    stopSynthesis();

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    // Node 1: Primary Pad (Slow warm waveform)
    const osc1 = ctx.createOscillator();
    osc1.type = currentTrack.type;
    osc1.frequency.setValueAtTime(currentTrack.frequency, ctx.currentTime);
    osc1Ref.current = osc1;

    // Node 2: Sub/Fifth Harmony (Adds a magical ambient layer)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    // Introduce a perfect fifth (1.5 frequency ratio)
    osc2.frequency.setValueAtTime(currentTrack.frequency * 1.5, ctx.currentTime);
    osc2Ref.current = osc2;

    // Slow LFO to sweep cutoff frequencies for modular warmth
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime); // very slow sweep
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(150, ctx.currentTime);
    lfoRef.current = lfo;

    // Connect LFO -> Cutoff Frequency
    if (filterRef.current) {
      lfo.connect(lfoGain);
      lfoGain.connect(filterRef.current.frequency);
    }

    // Connect oscillators -> filter
    if (filterRef.current) {
      osc1.connect(filterRef.current);
      osc2.connect(filterRef.current);
    }

    // Smooth fade-in
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.linearRampToValueAtTime(volume, ctx.currentTime + 1.2);
    }

    osc1.start(0);
    osc2.start(0);
    lfo.start(0);

    setIsPlaying(true);
    runVisualizer();
  };

  // Stop sound synthesis
  const stopSynthesis = () => {
    // Fade out smoothly first, then stop
    if (gainNodeRef.current && audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      gainNodeRef.current.gain.setValueAtTime(gainNodeRef.current.gain.value, ctx.currentTime);
      gainNodeRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
    }

    setTimeout(() => {
      try {
        if (osc1Ref.current) {
          osc1Ref.current.stop();
          osc1Ref.current.disconnect();
          osc1Ref.current = null;
        }
        if (osc2Ref.current) {
          osc2Ref.current.stop();
          osc2Ref.current.disconnect();
          osc2Ref.current = null;
        }
        if (lfoRef.current) {
          lfoRef.current.stop();
          lfoRef.current.disconnect();
          lfoRef.current = null;
        }
      } catch (e) {
        // Suppress errors about stopped oscillators
      }
    }, 160);

    setIsPlaying(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  // Update volume
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.linearRampToValueAtTime(volume, audioCtxRef.current.currentTime + 0.1);
    }
  }, [volume]);

  // Update filter cutoff
  useEffect(() => {
    if (filterRef.current && audioCtxRef.current) {
      filterRef.current.frequency.setValueAtTime(filterCutoff, audioCtxRef.current.currentTime + 0.05);
    }
  }, [filterCutoff]);

  // Update filter resonance
  useEffect(() => {
    if (filterRef.current && audioCtxRef.current) {
      filterRef.current.Q.setValueAtTime(resonance, audioCtxRef.current.currentTime + 0.05);
    }
  }, [resonance]);

  // Change tracks
  useEffect(() => {
    if (isPlaying) {
      startSynthesis();
    }
  }, [currentTrackIndex]);

  // Visualizer looping
  const runVisualizer = () => {
    if (!isPlaying) return;

    if (analyserRef.current) {
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);

      // Process 16 visualizer bands from dataArray
      const newHeights = Array.from({ length: 16 }, (_, i) => {
        const raw = dataArray[i * 2] || 0;
        // Map 0-255 to 10-100 px range
        return Math.max(10, Math.floor((raw / 255) * 85) + (isPlaying ? Math.sin(Date.now() / 200 + i) * 6 : 0));
      });
      setVisualizerHeights(newHeights);
    } else {
      // Dummy visualizer heights when API is still initializing
      const dummy = Array.from({ length: 16 }, (_, i) => {
        return 12 + Math.floor(Math.sin((Date.now() / 220) + i) * 40) + Math.floor(Math.random() * 15);
      });
      setVisualizerHeights(dummy);
    }

    animationFrameRef.current = requestAnimationFrame(runVisualizer);
  };

  // Keep background visualizer moving gently static when paused
  useEffect(() => {
    let dummyInterval: any;
    if (!isPlaying) {
      dummyInterval = setInterval(() => {
        setVisualizerHeights(prev => prev.map((h, i) => {
          const target = 12 + Math.sin(Date.now() / 600 + i) * 12;
          return Math.max(6, target);
        }));
      }, 100);
    }
    return () => clearInterval(dummyInterval);
  }, [isPlaying]);

  const togglePlayback = () => {
    if (!unlocked) {
      initAudio();
      setTimeout(() => startSynthesis(), 100);
    } else {
      if (isPlaying) {
        stopSynthesis();
      } else {
        startSynthesis();
      }
    }
  };

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % PLAYABLE_TRACKS.length);
  };

  // Clean elements on unmount
  useEffect(() => {
    return () => {
      stopSynthesis();
    };
  }, []);

  return (
    <div id="ambient-soundscape" className="glass p-5 rounded-2xl border border-white/10 shadow-3xl hover:border-neon-pink/40 transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
      {/* Absolute Neon Glow background decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-neon-pink/10 rounded-full filter blur-[50px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-neon-cyan/5 rounded-full filter blur-[50px] pointer-events-none" />

      {/* Track info & synth controls */}
      <div className="flex flex-col gap-3 w-full md:w-[45%]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-neon flex items-center justify-center text-white font-bold animate-pulse shadow-lg shadow-neon-pink/20">
            <Radio size={20} className="animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-neon-pink animate-ping" />
              <p className="text-glow-pink font-display font-medium text-xs uppercase tracking-widest text-neon-pink">
                Synthesized Beach Ambience
              </p>
            </div>
            <h4 className="text-white font-display font-bold text-lg leading-tight truncate">
              {currentTrack.title}
            </h4>
            <p className="text-zinc-400 font-sans text-xs">
              Performed by {currentTrack.artist}
            </p>
          </div>
        </div>

        {/* Modular Analog controls */}
        <div className="grid grid-cols-2 gap-3 mt-2 border-t border-white/5 pt-3">
          <div>
            <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-1">
              <span>LPF CUTOFF:</span>
              <span className="text-neon-cyan">{Math.round(filterCutoff)}Hz</span>
            </div>
            <input
              id="cutoff-slider"
              type="range"
              min="200"
              max="4000"
              step="50"
              value={filterCutoff}
              onChange={(e) => setFilterCutoff(Number(e.target.value))}
              disabled={!isPlaying}
              className="w-full accent-neon-cyan cursor-pointer disabled:opacity-40"
            />
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-1">
              <span>RESONANCE:</span>
              <span className="text-neon-purple">{resonance.toFixed(1)}</span>
            </div>
            <input
              id="resonance-slider"
              type="range"
              min="0.1"
              max="15"
              step="0.5"
              value={resonance}
              onChange={(e) => setResonance(Number(e.target.value))}
              disabled={!isPlaying}
              className="w-full accent-neon-purple cursor-pointer disabled:opacity-40"
            />
          </div>
        </div>
      </div>

      {/* Visualizer Display Bars */}
      <div className="flex items-end justify-center gap-1 h-14 w-full md:w-[30%] px-4 border-l border-r border-white/5 md:border-y-0 py-1">
        {visualizerHeights.map((ht, idx) => (
          <div
            key={idx}
            style={{ height: `${ht}%` }}
            className={`w-1.5 rounded-t-full transition-all duration-75 ${
              idx % 3 === 0 
                ? 'bg-neon-pink shadow-[0_-2px_12px_rgba(255,0,127,0.4)]' 
                : idx % 3 === 1 
                ? 'bg-neon-purple shadow-[0_-2px_12px_rgba(157,0,255,0.4)]' 
                : 'bg-neon-cyan shadow-[0_-2px_12px_rgba(0,243,255,0.4)]'
            }`}
          />
        ))}
      </div>

      {/* Live sound activator controls */}
      <div className="flex flex-col items-center gap-2.5 w-full md:w-[22%]">
        <div className="flex items-center gap-3 w-full justify-around md:justify-end">
          <button
            id="audio-synth-toggle-btn"
            onClick={togglePlayback}
            className={`flex items-center justify-center rounded-full transition-all duration-300 w-12 h-12 ${
              isPlaying
                ? 'bg-neon-pink hover:bg-neon-pink/80 text-white shadow-lg shadow-neon-pink/30 hover:scale-105'
                : 'bg-white hover:bg-zinc-200 text-black hover:scale-105'
            }`}
            title={isPlaying ? "Mute Ambient Pad" : "Activate Procedural Synth Soundscape"}
          >
            {isPlaying ? <Pause size={22} fill="white" /> : <Play size={22} className="ml-1 text-black" fill="black" />}
          </button>

          <button
            id="audio-next-track-btn"
            onClick={nextTrack}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-mono border border-white/10 transition-all"
          >
            NEXT LAYER
          </button>
        </div>

        {/* Volume controller */}
        <div className="flex items-center gap-2 w-full max-w-[130px] md:max-w-none md:ml-auto">
          <Volume2 size={13} className="text-zinc-400" />
          <input
            id="volume-slider"
            type="range"
            min="0"
            max="0.8"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-neon-pink"
            title="Adjust Synth Volume"
          />
        </div>

        {!unlocked && (
          <p className="text-[10px] text-zinc-500 font-mono text-center flex items-center gap-1">
            <Headphones size={10} /> Tap play to awaken California synth pad harmony
          </p>
        )}
      </div>
    </div>
  );
}
