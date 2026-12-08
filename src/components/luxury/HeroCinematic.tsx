'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Sparkles,
  HardHat,
  ShieldCheck,
  Building,
  ArrowRight,
  ChevronDown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { projectConfig } from '@/config/projectConfig';

interface HeroCinematicProps {
  onOpenEnquiry?: () => void;
}

export default function HeroCinematic({ onOpenEnquiry }: HeroCinematicProps) {
  const { identity, hero, brokerStats } = projectConfig;
  const [isMuted, setIsMuted] = useState(true);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnquiry = () => {
    if (onOpenEnquiry) {
      onOpenEnquiry();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open-enquiry-modal'));
    }
  };

  return (
    <section className="relative w-full min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#040B18] py-20 sm:py-0">
      {/* 1. Cinematic Background Layer: 4K Drone/Architecture Video with Poster Fallback */}
      <div className="absolute inset-0 z-0 overflow-hidden select-none pointer-events-none">
        {/* High-Resolution Architectural Poster (Always Present as Base Layer) */}
        <div className="absolute inset-0 z-0">
          <Image
            src={hero.fallbackPoster}
            alt={identity.projectName}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center animate-ken-burns scale-105"
          />
        </div>

        {/* 4K Cinematic Architectural Video Loop */}
        {hero.youtubeId && (
          <div className="absolute inset-0 z-1 pointer-events-none overflow-hidden">
            <iframe
              key={`${hero.youtubeId}-${isMuted}`}
              src={`https://www.youtube-nocookie.com/embed/${hero.youtubeId}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${hero.youtubeId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&disablekb=1&modestbranding=1&playsinline=1`}
              title="Architectural Background Loop"
              allow="autoplay; encrypted-media"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240vw] sm:w-[180vw] h-[240vh] sm:h-[180vh] min-w-full min-h-full border-0 pointer-events-none opacity-85 scale-110"
            />
          </div>
        )}

        {/* Deep Cyber-Luxury Gradients & Ambient Lighting Over Video */}
        <div className="absolute inset-0 z-2 bg-gradient-to-t from-[#040B18] via-[#040B18]/60 to-[#040B18]/75" />
        <div className="absolute inset-0 z-2 bg-gradient-to-r from-[#040B18]/90 via-[#040B18]/45 to-[#040B18]/90" />
        <div className="absolute inset-0 z-2 bg-[radial-gradient(circle_at_center,_rgba(197,155,39,0.16)_0%,_transparent_60%)] pointer-events-none" />
      </div>

      {/* 2. Focused Cyber-Luxury Hero Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 text-center flex flex-col items-center justify-center pt-24 sm:pt-28 pb-12">
        {/* Verified Advisory Credential Pill */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-[#C59B27]/45 text-[#EAD07C] text-xs sm:text-sm font-mono font-semibold tracking-wider uppercase mb-5 sm:mb-6 shadow-2xl animate-cinematic-reveal hero-stagger-1">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{identity.statusBadge} • FREE BROKERAGE</span>
        </div>

        {/* Brand Monogram */}
        <p className="text-sm sm:text-base uppercase tracking-[0.35em] text-[#EAD07C] font-semibold mb-3 animate-cinematic-reveal hero-stagger-2">
          {identity.projectName} • TRUSTED PROPERTY ADVISORY
        </p>

        {/* High-Impact Editorial Headline */}
        <h1 className="text-[clamp(2rem,5.4vw,5.25rem)] md:whitespace-nowrap font-normal font-serif text-white tracking-tight leading-[1.1] mb-5 sm:mb-6 animate-cinematic-reveal hero-stagger-3">
          Your Dream, Our Priority.
        </h1>

        {/* Subheadline */}
        <p className="text-base sm:text-lg md:text-xl text-slate-200 font-normal max-w-3xl mx-auto leading-relaxed mb-7 sm:mb-9 tracking-wide animate-cinematic-reveal hero-stagger-4">
          Trusted real estate advisory across Pune East specializing in curated under-construction and pre-launch developments — with Free Brokerage for buyers.
        </p>

        {/* Quick Interactive Mode Switcher Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-8 sm:mb-10 animate-cinematic-reveal hero-stagger-4">
          <button
            type="button"
            onClick={() => scrollToSection('under-construction-portfolio')}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-[#C59B27]/60 text-[#EAD07C] text-xs sm:text-sm font-mono font-medium tracking-wide transition-all flex items-center space-x-2 hover:scale-105 shadow-md"
          >
            <Building className="w-4 h-4 text-[#C59B27]" />
            <span>Explore Projects &amp; Videos</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('about-broker')}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-emerald-400/50 text-emerald-300 text-xs sm:text-sm font-mono font-medium tracking-wide transition-all flex items-center space-x-2 hover:scale-105 shadow-md"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Founder &amp; MahaRERA Awards</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('cinematic-videos')}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-[#00F2FE]/55 text-[#4FACFE] text-xs sm:text-sm font-mono font-medium tracking-wide transition-all flex items-center space-x-2 hover:scale-105 shadow-md"
          >
            <HardHat className="w-4 h-4 text-[#00F2FE]" />
            <span>3D Virtual Cinema</span>
          </button>
        </div>

        {/* Primary CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 w-full sm:w-auto animate-cinematic-reveal hero-stagger-5 max-w-xs sm:max-w-none mb-10 sm:mb-12">
          <button
            type="button"
            onClick={() => scrollToSection('under-construction-portfolio')}
            className="w-full sm:w-auto px-8 py-4 rounded-full font-bold text-xs sm:text-sm tracking-widest uppercase text-[#040B18] gold-shimmer-btn shadow-2xl shadow-[#C59B27]/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-2"
          >
            <span>Explore Under-Construction Projects</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleEnquiry}
            className="w-full sm:w-auto px-8 py-4 rounded-full font-bold text-xs sm:text-sm tracking-widest uppercase text-[#EAD07C] bg-white/10 hover:bg-white/15 backdrop-blur-md border border-[#C59B27]/50 transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-[#C59B27]" />
            <span>Book VIP Hardhat Tour</span>
          </button>
        </div>

        {/* 4 Proof Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 pt-6 border-t border-white/15 w-full max-w-6xl">
          {brokerStats.map((stat, idx) => (
            <div
              key={idx}
              className="p-3.5 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-sm text-center overflow-hidden min-w-0 flex flex-col justify-center"
            >
              <span className="text-[11px] sm:text-xs uppercase tracking-wider text-slate-200 block mb-1 font-mono font-medium">
                {stat.label}
              </span>
              <span className="text-lg sm:text-xl lg:text-2xl leading-tight font-serif font-semibold text-[#EAD07C] block mb-1 break-words">
                {stat.value}
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-normal block">
                {stat.subtext}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Audio Ambience Control Pill (Bottom-Right) */}
      {hero.youtubeId && (
        <div className="absolute bottom-6 right-6 z-20 hidden sm:flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="px-3.5 py-1.5 rounded-full bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/20 text-[10px] font-mono text-slate-300 hover:text-white transition-all flex items-center space-x-1.5 shadow-xl"
            aria-label={isMuted ? 'Enable video sound' : 'Mute video sound'}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>UNMUTE REEL</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#00F2FE]" />
                <span className="text-[#00F2FE]">AUDIO ACTIVE</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* 4. Subtle Animated Scroll Indicator */}
      <button
        type="button"
        onClick={() => scrollToSection('under-construction-portfolio')}
        className="absolute bottom-3 sm:bottom-5 z-10 flex flex-col items-center space-y-1.5 text-xs tracking-[0.25em] uppercase text-slate-300 hover:text-[#EAD07C] transition-colors focus:outline-none"
        aria-label="Scroll to under-construction projects"
      >
        <span className="font-medium">EXPLORE PROJECTS</span>
        <ChevronDown className="w-4 h-4 text-[#C59B27] animate-bounce" />
      </button>
    </section>
  );
}
