import React from 'react';
import type { Metadata } from 'next';
import HeroCinematic from '@/components/luxury/HeroCinematic';
import UnderConstructionPortfolio from '@/components/luxury/UnderConstructionPortfolio';
import TowerElevationVisualizer from '@/components/luxury/TowerElevationVisualizer';
import AboutBrokerSection from '@/components/luxury/AboutBrokerSection';
import CinematicVideosSection from '@/components/luxury/CinematicVideosSection';
import LocationSection from '@/components/luxury/LocationSection';
import { projectConfig } from '@/config/projectConfig';

export const metadata: Metadata = {
  title: `${projectConfig.identity.projectName} | ${projectConfig.identity.tagline}`,
  description: projectConfig.hero.subheadline,
  openGraph: {
    title: `${projectConfig.identity.projectName} | Under Construction Luxury Residences`,
    description: projectConfig.hero.subheadline,
    images: [{ url: projectConfig.hero.fallbackPoster }],
  },
};

export default function HomePage() {
  return (
    <div className="bg-[#040B18] text-[#FAF8F5] min-h-screen selection:bg-[#C59B27] selection:text-[#040B18]">
      {/* 1. Cinematic Ambient Hero: 4K Drone Loop, Editorial Headline & Quick Actions */}
      <HeroCinematic />

      {/* 2. Curated & Live Admin Under-Construction Developments (Photos, 3D Videos & Specs) */}
      <UnderConstructionPortfolio />

      {/* 3. Interactive 3D Skyscraper HUD & Drone Balcony Altitude Simulator */}
      <TowerElevationVisualizer />

      {/* 4. About Rudra Real Estate, Founder Nagesh Ghadge, Developer Awards & MahaRERA Credentials */}
      <AboutBrokerSection />

      {/* 5. 3D Architectural Cinema & Virtual Walkthroughs */}
      <CinematicVideosSection />

      {/* 6. Prime Investment Corridors & Advisory Desk */}
      <LocationSection />
    </div>
  );
}
