'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Film } from 'lucide-react';
import { projectConfig } from '@/config/projectConfig';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface CinemaVideoItem {
  id: string;
  title: string;
  tag: string;
  youtubeId?: string | null;
  videoUrl?: string | null;
  posterUrl?: string;
  duration: string;
}

interface CinematicVideosSectionProps {
  onOpenEnquiry?: () => void;
}

export default function CinematicVideosSection({ onOpenEnquiry }: CinematicVideosSectionProps) {
  const { animationVideos } = projectConfig;
  const [videosList, setVideosList] = useState<CinemaVideoItem[]>(animationVideos.videos);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPortrait, setIsPortrait] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const { ref: sectionRef, isVisible } = useScrollReveal({ threshold: 0.1 });

  // Fetch custom cinema videos uploaded/added via Admin Portal
  useEffect(() => {
    let isMounted = true;
    const fetchCustomVideos = async () => {
      try {
        const res = await fetch('/api/cinema-videos');
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && Array.isArray(data.videos) && data.videos.length > 0) {
          setVideosList(data.videos);
          setActiveVideoIndex(0);
        }
      } catch (err) {
        console.error('Failed to fetch custom cinema videos:', err);
      }
    };
    fetchCustomVideos();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeVideo = videosList[activeVideoIndex] || videosList[0];

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleVideoSelect = (index: number) => {
    setIsPortrait(false);
    setActiveVideoIndex(index);
  };

  if (!activeVideo) return null;

  return (
    <section
      id="cinematic-videos"
      ref={sectionRef}
      className="relative py-16 sm:py-24 bg-[#040B18] text-white overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#C59B27]/30 to-transparent" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full bg-[#C59B27]/5 blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className={`text-center max-w-3xl mx-auto mb-8 sm:mb-12 reveal-fade-up ${isVisible ? 'is-visible' : ''}`}>
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/40 text-[#EAD07C] text-xs sm:text-sm font-semibold tracking-widest uppercase mb-4">
            <Film className="w-4 h-4 text-[#C59B27]" />
            <span>3D ARCHITECTURAL CINEMA</span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-normal font-serif text-white tracking-tight mb-3 sm:mb-4">
            {animationVideos.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed">
            {animationVideos.subtitle}
          </p>
        </div>

        {/* Video Cinema Player (Adapts automatically for Portrait 9:16 Reels OR Landscape 16:9 Tours with Zero Cropping) */}
        <div className={`relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#C59B27]/45 bg-[#02060F] shadow-2xl reveal-scale ${isVisible ? 'is-visible' : ''}`}>
          {/* Top Controls Bar (Placed above/cleanly outside video center so speaker is never blocked) */}
          <div className="px-4 sm:px-6 py-3 bg-[#061024] border-b border-white/10 flex items-center justify-between gap-3">
            <span className="px-3.5 py-1 rounded-full bg-[#C59B27]/15 border border-[#C59B27]/45 text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#EAD07C]">
              {activeVideo.tag}
            </span>

            <button
              type="button"
              onClick={toggleMute}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/25 transition-all flex items-center space-x-1.5 text-xs sm:text-sm cursor-pointer"
              aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-slate-200" />
                  <span className="text-slate-200">Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#EAD07C]" />
                  <span className="text-[#EAD07C]">Audio On</span>
                </>
              )}
            </button>
          </div>

          {/* Adaptive Cinema Stage */}
          <div
            className={`relative w-full bg-black flex items-center justify-center ${
              isPortrait
                ? 'py-4 sm:py-6 px-3 h-[78vh] min-h-[540px] max-h-[820px]'
                : 'aspect-video max-h-[78vh]'
            }`}
          >
            {activeVideo.videoUrl ? (
              <video
                ref={videoRef}
                key={activeVideo.videoUrl}
                src={activeVideo.videoUrl}
                autoPlay
                muted={isMuted}
                loop
                playsInline
                preload="auto"
                controls
                onLoadedMetadata={(e) => {
                  const vid = e.currentTarget;
                  if (vid.videoHeight > vid.videoWidth) {
                    setIsPortrait(true);
                  } else {
                    setIsPortrait(false);
                  }
                }}
                className={
                  isPortrait
                    ? 'h-full w-auto max-w-full object-contain rounded-xl shadow-2xl border border-white/10'
                    : 'w-full h-full object-contain'
                }
              />
            ) : activeVideo.youtubeId ? (
              <iframe
                key={`${activeVideo.youtubeId}-${isMuted}`}
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=${activeVideo.youtubeId}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&controls=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : null}
          </div>

          {/* Clean Part Selector Tabs */}
          <div
            className={`grid grid-cols-1 ${
              videosList.length === 1
                ? 'sm:grid-cols-1'
                : videosList.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-3'
            } gap-3 p-3 sm:p-5 bg-[#061024] border-t border-white/10`}
          >
            {videosList.map((vid, idx) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => handleVideoSelect(idx)}
                className={`p-3.5 sm:p-4 rounded-xl text-left transition-all duration-300 relative overflow-hidden group cursor-pointer ${
                  activeVideoIndex === idx
                    ? 'bg-white/10 border border-[#C59B27]/65 shadow-lg'
                    : 'bg-white/[0.03] border border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-xs tracking-wider uppercase text-slate-300 mb-1">
                  <span className={`font-semibold ${activeVideoIndex === idx ? 'text-[#EAD07C]' : 'text-slate-300'}`}>
                    Tour 0{idx + 1}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{vid.duration}</span>
                </div>
                <h4
                  className={`text-sm sm:text-base font-serif truncate transition-colors ${
                    activeVideoIndex === idx ? 'text-[#EAD07C]' : 'text-white'
                  }`}
                >
                  {vid.title}
                </h4>
                {activeVideoIndex === idx && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C59B27]" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
