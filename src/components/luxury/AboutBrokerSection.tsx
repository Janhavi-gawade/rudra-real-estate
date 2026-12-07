'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Award,
  ShieldCheck,
  MapPin,
  Sparkles,
  CheckCircle2,
  Eye,
  X,
  Quote,
  Building2,
  Briefcase,
  FileCheck2,
  Star,
} from 'lucide-react';
import { projectConfig } from '@/config/projectConfig';
import { useScrollReveal } from '@/hooks/useScrollReveal';

type ActiveTab = 'FOUNDER' | 'VISION_VALUES' | 'RERA';

const shortCoreValues = [
  { number: '01', title: 'Trust & Transparency', desc: 'Honest guidance and clear communication at every step.' },
  { number: '02', title: 'Customer First', desc: 'Property solutions tailored around your needs & budget.' },
  { number: '03', title: 'Professional Excellence', desc: 'High advisory standards from shortlisting to possession.' },
  { number: '04', title: 'Integrity & Ethics', desc: 'Fair, responsible, and MahaRERA-compliant practices.' },
  { number: '05', title: 'Market Expertise', desc: 'Deep insight into Pune East & West growth corridors.' },
  { number: '06', title: 'Long-Term Relationships', desc: 'Lasting trust beyond a single transaction.' },
  { number: '07', title: 'Commitment to Growth', desc: 'Continuous improvement and modern service.' },
];

export default function AboutBrokerSection() {
  const { aboutBroker } = projectConfig;
  const { ref: sectionRef, isVisible } = useScrollReveal({ threshold: 0.08 });
  const [activeTab, setActiveTab] = useState<ActiveTab>('FOUNDER');
  const [lightboxItem, setLightboxItem] = useState<
    (typeof aboutBroker.achievements.gallery)[number] | null
  >(null);

  return (
    <section
      id="about-broker"
      ref={sectionRef}
      className="relative py-16 sm:py-24 bg-[#040B18] text-white overflow-hidden"
    >
      {/* Decorative Hairline & Ambient Glow */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#C59B27]/35 to-transparent" />
      <div className="absolute top-20 left-1/4 w-[28rem] h-[28rem] rounded-full bg-[#C59B27]/5 blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 relative z-10">
        {/* Section Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 reveal-fade-up ${
            isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/40 text-[#EAD07C] text-xs sm:text-sm font-semibold tracking-widest uppercase mb-4">
            <Award className="w-4 h-4 text-[#C59B27]" />
            <span>ABOUT RUDRA REAL ESTATE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-normal font-serif text-white tracking-tight mb-3 sm:mb-4">
            {aboutBroker.tagline}
          </h2>

          <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed">
            10+ years of trusted Pune real estate advisory led by{' '}
            <span className="text-[#EAD07C] font-semibold">{aboutBroker.founder.name}</span>.
          </p>
        </div>

        {/* Main Founder & Consultancy Card */}
        <div
          className={`rounded-3xl bg-[#061024] border border-white/10 shadow-2xl overflow-hidden mb-14 sm:mb-18 reveal-fade-up ${
            isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Founder Portrait & Key Facts */}
            <div className="lg:col-span-4 p-6 sm:p-8 bg-gradient-to-b from-[#08152E] to-[#040B18] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col items-center text-center justify-between">
              <div className="w-full flex flex-col items-center">
                {/* Circular Gold-Framed Portrait */}
                <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full p-1 bg-gradient-to-tr from-[#B2881E] via-[#EAD07C] to-[#C59B27] shadow-2xl shadow-[#C59B27]/20 mb-5">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-[#040B18]">
                    <Image
                      src={aboutBroker.founder.photoUrl}
                      alt={aboutBroker.founder.name}
                      fill
                      sizes="176px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>

                <span className="px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
                  10+ Years Experience
                </span>

                <h3 className="text-xl sm:text-2xl font-serif text-white font-medium">
                  {aboutBroker.founder.name}
                </h3>
                <p className="text-sm text-[#EAD07C] mt-1 font-light">
                  Founder &amp; Real Estate Consultant
                </p>

                {/* Services Offered Pills */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {aboutBroker.services.map((svc) => (
                    <span
                      key={svc}
                      className="px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs uppercase tracking-wider text-slate-200 font-semibold"
                    >
                      {svc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Coverage & MahaRERA Tag */}
              <div className="w-full mt-6 pt-5 border-t border-white/10 text-left space-y-3.5">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center space-x-1.5 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
                    <span>Locations Covered</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {aboutBroker.locationsCovered.map((loc) => (
                      <span
                        key={loc}
                        className="px-2.5 py-1 rounded-md bg-[#040B18] border border-white/10 text-xs text-slate-200"
                      >
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#C59B27]/10 border border-[#C59B27]/30 flex items-center justify-between text-xs sm:text-sm">
                  <span className="flex items-center space-x-1.5 text-[#EAD07C] font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
                    <span>MahaRERA Reg.</span>
                  </span>
                  <span className="font-mono text-white font-semibold">
                    {aboutBroker.reraDetails.number}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Concise Interactive Tabs */}
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                {/* Tab Switcher */}
                <div className="flex flex-wrap gap-2 pb-5 mb-6 border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveTab('FOUNDER')}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all flex items-center space-x-1.5 cursor-pointer ${
                      activeTab === 'FOUNDER'
                        ? 'bg-[#C59B27] text-[#040B18] shadow-lg shadow-[#C59B27]/25'
                        : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>About &amp; Founder</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('VISION_VALUES')}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all flex items-center space-x-1.5 cursor-pointer ${
                      activeTab === 'VISION_VALUES'
                        ? 'bg-[#C59B27] text-[#040B18] shadow-lg shadow-[#C59B27]/25'
                        : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Vision &amp; Core Values</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('RERA')}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all flex items-center space-x-1.5 cursor-pointer ${
                      activeTab === 'RERA'
                        ? 'bg-[#C59B27] text-[#040B18] shadow-lg shadow-[#C59B27]/25'
                        : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>MahaRERA Details</span>
                  </button>
                </div>

                {/* TAB 1: CONCISE ABOUT & FOUNDER */}
                {activeTab === 'FOUNDER' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-[#EAD07C] font-semibold block mb-2">
                        WHO WE ARE
                      </span>
                      <p className="text-sm sm:text-base text-slate-200 font-light leading-relaxed">
                        With over <strong className="text-white font-medium">10 years of experience</strong>, Rudra Real Estate is a trusted Pune consultancy specializing in residential and commercial <strong className="text-white font-medium">Buy, Rent, Sale &amp; New Under-Construction Projects</strong> across Pune East and Pune West.
                      </p>
                    </div>

                    <div className="pt-5 border-t border-white/10">
                      <span className="text-xs uppercase tracking-widest text-[#EAD07C] font-semibold block mb-2">
                        MEET THE FOUNDER — {aboutBroker.founder.name.toUpperCase()}
                      </span>
                      <p className="text-sm sm:text-base text-slate-200 font-light leading-relaxed">
                        Backed by a decade of on-ground expertise in Pune&apos;s property market, Nagesh Ghadge guides families and investors through shortlisting, developer coordination, price negotiations, and verified site visits — built on honesty, transparency, and long-term trust.
                      </p>
                    </div>

                    {/* 3 Clean Highlights */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="p-4 rounded-2xl bg-[#040B18] border border-white/10">
                        <span className="text-xs text-slate-400 block mb-1">Experience</span>
                        <span className="text-base sm:text-lg font-serif text-[#EAD07C]">10+ Years</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#040B18] border border-white/10">
                        <span className="text-xs text-slate-400 block mb-1">Core Focus</span>
                        <span className="text-base sm:text-lg font-serif text-white">Pune East &amp; West</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#040B18] border border-white/10">
                        <span className="text-xs text-slate-400 block mb-1">New Projects Fee</span>
                        <span className="text-base sm:text-lg font-serif text-emerald-400">0% Brokerage</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: VISION & 7 CORE VALUES */}
                {activeTab === 'VISION_VALUES' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="p-5 rounded-2xl bg-[#040B18] border border-[#C59B27]/30 space-y-2.5">
                      <div className="flex items-center space-x-2 text-[#EAD07C] text-xs font-semibold uppercase tracking-widest">
                        <Quote className="w-4 h-4 text-[#C59B27]" />
                        <span>Our Vision</span>
                      </div>
                      <blockquote className="text-base sm:text-lg font-serif italic text-white leading-relaxed">
                        {aboutBroker.vision.quote}
                      </blockquote>
                      <p className="text-sm text-slate-300 font-light leading-relaxed">
                        To be Pune&apos;s most trusted real estate consultancy — recognized for integrity, transparency, and lifelong client referrals.
                      </p>
                    </div>

                    <div>
                      <span className="text-xs uppercase tracking-widest text-[#EAD07C] font-semibold block mb-3">
                        OUR 7 CORE VALUES
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {shortCoreValues.map((val) => (
                          <div
                            key={val.number}
                            className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 hover:border-[#C59B27]/40 transition-colors"
                          >
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-xs font-mono text-[#C59B27] font-bold">
                                {val.number}
                              </span>
                              <h4 className="text-sm font-serif text-white font-medium">
                                {val.title}
                              </h4>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-300 font-light leading-snug">
                              {val.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: MAHARERA CREDENTIALS */}
                {activeTab === 'RERA' && (
                  <div className="space-y-4 animate-in fade-in duration-300">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="p-4 rounded-2xl bg-[#040B18] border border-[#C59B27]/40">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                          MahaRERA Registration No.
                        </span>
                        <span className="text-xl sm:text-2xl font-mono text-[#EAD07C] font-bold">
                          {aboutBroker.reraDetails.number}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#040B18] border border-emerald-500/30">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                          Certification Status
                        </span>
                        <span className="text-sm sm:text-base text-emerald-300 font-semibold flex items-center space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{aboutBroker.reraDetails.examStatus}</span>
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                          1st RERA Registration
                        </span>
                        <span className="text-sm sm:text-base font-mono text-white">
                          {aboutBroker.reraDetails.firstTerm}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                          2nd RERA Registration (Active)
                        </span>
                        <span className="text-sm sm:text-base font-mono text-emerald-300 font-semibold">
                          {aboutBroker.reraDetails.secondTerm}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-white font-medium">
                          {aboutBroker.reraDetails.trainingNote}
                        </p>
                        <p className="text-xs text-slate-400 font-light mt-0.5">
                          Form &apos;H&apos; Registered Agent • Mr. Nagesh Hanumant Ghadge
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxItem(
                            aboutBroker.achievements.gallery.find(
                              (g) => g.id === 'maharera-renewed'
                            ) || aboutBroker.achievements.gallery[0]
                          )
                        }
                        className="px-4 py-2.5 rounded-full bg-[#C59B27] text-[#040B18] text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 shrink-0 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Certificate</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Commitment Bar */}
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="text-slate-300 flex items-center space-x-2">
                  <Star className="w-4 h-4 text-[#C59B27] fill-[#C59B27]" />
                  <span>
                    Our Commitment:{' '}
                    <strong className="text-[#EAD07C] font-medium">
                      {aboutBroker.commitment}
                    </strong>
                  </span>
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Google Reviewed • RERA Certified
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Developer Awards, Trophies & MahaRERA Certificates Gallery */}
        <div
          className={`space-y-6 reveal-fade-up ${isVisible ? 'is-visible' : ''}`}
          style={{ transitionDelay: '100ms' }}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#EAD07C] font-semibold block mb-1.5">
                ACHIEVEMENTS &amp; CERTIFICATES
              </span>
              <h3 className="text-2xl sm:text-3xl font-light font-serif text-white">
                Developer Awards &amp; MahaRERA Honours
              </h3>
            </div>

            {/* Developer Partner Badges */}
            <div className="flex flex-wrap gap-2">
              {aboutBroker.achievements.developers.map((dev) => (
                <span
                  key={dev}
                  className="px-3.5 py-1.5 rounded-full bg-[#061024] border border-[#C59B27]/35 text-xs text-[#EAD07C] font-medium flex items-center space-x-1.5"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#C59B27]" />
                  <span>{dev}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Balanced Gallery Cards (Uncropped Certificate Previews, Clean Header Badges) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {aboutBroker.achievements.gallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group text-left rounded-2xl overflow-hidden bg-[#061024] border border-white/10 hover:border-[#C59B27]/60 transition-all duration-300 flex flex-col cursor-pointer shadow-lg"
              >
                {/* Clean Framed Image (No overlapping text/badges) */}
                <div className="relative h-64 w-full bg-[#040B18] border-b border-white/10 overflow-hidden p-2">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 backdrop-blur-[1px]">
                    <span className="px-4 py-2 rounded-full bg-[#C59B27] text-[#040B18] text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 shadow-xl">
                      <Eye className="w-4 h-4" />
                      <span>Click to Enlarge</span>
                    </span>
                  </div>
                </div>

                {/* Readable Metadata Below Image */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/35 text-[#EAD07C] text-[11px] font-semibold uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{item.year}</span>
                  </div>

                  <div>
                    <h4 className="text-base font-serif text-white group-hover:text-[#EAD07C] transition-colors leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#C59B27] font-medium mt-1">
                      {item.issuer}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Full-Resolution Award & Certificate Inspection */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-in fade-in duration-200"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-3xl bg-[#061024] rounded-3xl border border-[#C59B27]/50 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#EAD07C] font-semibold block">
                  {lightboxItem.category} • {lightboxItem.year}
                </span>
                <h3 className="text-lg sm:text-xl font-serif text-white">
                  {lightboxItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Close certificate preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full h-[55dvh] sm:h-[65dvh] bg-[#040B18]">
              <Image
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                fill
                sizes="(max-width: 768px) 100vw, 800px"
                className="object-contain p-3"
              />
            </div>

            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#040B18] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
              <p className="text-slate-300 font-light">{lightboxItem.caption}</p>
              <span className="text-xs font-mono text-[#EAD07C] shrink-0">
                {lightboxItem.issuer}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
