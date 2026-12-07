'use client';

import React from 'react';
import { Sparkles, Clock, ArrowRight, Compass, HardHat } from 'lucide-react';
import { projectConfig } from '@/config/projectConfig';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface LocationSectionProps {
  onOpenEnquiry?: () => void;
}

export default function LocationSection({ onOpenEnquiry }: LocationSectionProps) {
  const { location, contact } = projectConfig;
  const { ref: sectionRef, isVisible } = useScrollReveal({ threshold: 0.1 });

  const handleEnquiry = () => {
    if (onOpenEnquiry) {
      onOpenEnquiry();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open-enquiry-modal'));
    }
  };

  return (
    <section
      id="project-location"
      ref={sectionRef}
      className="relative py-16 sm:py-28 bg-[#040B18] text-white overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#C59B27]/20 to-transparent" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className={`text-center max-w-3xl mx-auto mb-8 sm:mb-14 reveal-fade-up ${isVisible ? 'is-visible' : ''}`}>
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/40 text-[#EAD07C] text-xs sm:text-sm font-semibold tracking-widest uppercase mb-4">
            <Sparkles className="w-4 h-4 text-[#C59B27]" />
            <span>CONNECTIVITY</span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-normal font-serif text-white tracking-tight mb-3 sm:mb-4">
            {location.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed">
            {location.subtitle}
          </p>
        </div>

        {/* Location Highlights Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-12">
          {location.landmarks.map((landmark, idx) => (
            <div
              key={idx}
              className={`p-5 sm:p-6 rounded-2xl bg-[#061024] border border-white/15 hover:border-[#C59B27]/50 transition-all duration-300 group shadow-lg reveal-fade-up ${
                isVisible ? 'is-visible' : ''
              }`}
              style={{ transitionDelay: `${idx * 60}ms` }}
            >
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <span className="text-xs uppercase tracking-widest font-semibold text-[#EAD07C]">
                  {landmark.category}
                </span>
                <span className="text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-full bg-[#C59B27]/15 text-[#EAD07C] border border-[#C59B27]/35 flex items-center space-x-1 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-[#C59B27]" />
                  <span>{landmark.driveTime}</span>
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-serif text-white group-hover:text-[#EAD07C] transition-colors">
                {landmark.destination}
              </h3>
            </div>
          ))}
        </div>

        {/* Minimal Experience Centre / Site Tour Card */}
        <div className={`relative rounded-3xl overflow-hidden border border-[#C59B27]/35 bg-gradient-to-r from-[#061024] via-[#0A1B3B] to-[#061024] p-6 sm:p-10 shadow-2xl reveal-scale ${isVisible ? 'is-visible' : ''}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="inline-flex items-center space-x-2 text-xs tracking-[0.22em] uppercase text-[#EAD07C] font-semibold">
                <HardHat className="w-4 h-4 text-[#C59B27]" />
                <span>RUDRA REAL ESTATE ADVISORY DESK</span>
              </div>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-serif text-white font-normal leading-snug">
                {location.address}
              </h3>
              <p className="text-sm sm:text-base text-slate-200 font-normal">
                {contact.siteOfficeHours} • Dedicated advisor consultations &amp; site visits
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-center gap-3">
              <button
                type="button"
                onClick={handleEnquiry}
                className="w-full sm:w-auto px-7 py-3 rounded-full font-semibold text-xs tracking-widest uppercase text-[#040B18] gold-shimmer-btn shadow-lg shadow-[#C59B27]/20 transition-all flex items-center justify-center space-x-2 hover:scale-105"
              >
                <span>Book Hardhat Inspection Tour</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  location.mapQuery
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-slate-400 hover:text-[#EAD07C] transition-colors flex items-center space-x-1.5"
              >
                <Compass className="w-3.5 h-3.5 text-[#C59B27]" />
                <span>Google Maps Directions</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
