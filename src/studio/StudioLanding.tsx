import React, { useRef } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import type { StudioExperienceId } from './types';
import { STUDIO_EXPERIENCES } from './data/studioData';
import { EightPointStar } from '../components/GeometricMotifs';

import imgAlAqsa from '../assets/images/studio_alaqsa_explorer_1798117933739.jpg';
import imgHajj from '../assets/images/studio_hajj_umrah_1798116351000.jpg';
import imgWorld from '../assets/images/studio_world_explorer_1798116350600.jpg';
import imgHistory from '../assets/images/studio_history_house_wisdom_1798116352656.jpg';
import imgWudu from '../assets/images/studio_wudu_salah_1798116351653.jpg';
import imgAstro from '../assets/images/studio_astronomy_moon_1798116353141.jpg';
import imgMadinah from '../assets/images/madinah_explorer_1798215186856.jpg';

const CARD_IMAGES: Record<StudioExperienceId, string> = {
  'al-aqsa': imgAlAqsa,
  hajj: imgHajj,
  world: imgWorld,
  history: imgHistory,
  'wudu-salah': imgWudu,
  astronomy: imgAstro,
  madinah: imgMadinah,
};

interface StudioLandingProps {
  onEnterExperience: (id: StudioExperienceId) => void;
}

export function StudioLanding({ onEnterExperience }: StudioLandingProps) {
  const galleryRef = useRef<HTMLElement | null>(null);

  const scrollToGallery = () => {
    galleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-10">
      {/* Studio Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#021B16] text-[#F8F5EC] border border-[#C6A45C]/30 islamic-geometric-bg p-8 sm:p-12 lg:p-16">
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="flex items-center gap-2.5 text-xs text-[#C6A45C] tracking-wide">
            <EightPointStar className="w-4 h-4 shrink-0" />
            <span>1 UMMAH STUDIO</span>
            <span aria-hidden="true">·</span>
            <span>Interactive 3D Learning Environment</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-balance">
            Explore Islam Beyond Reading.
          </h1>

          <p className="text-sm sm:text-base text-[#C6A45C] font-medium tracking-wide">
            Explore. Discover. Understand.
          </p>

          <p className="text-sm sm:text-base text-[#D4E0DB] leading-relaxed max-w-2xl">
            Discover Islamic knowledge, history, sacred architecture, worship practices, and lunar astronomy through seven interactive 3D experiences grounded in authentic sources.
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToGallery}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#C6A45C] text-[#011F1A] text-sm font-semibold hover:bg-[#D8B972] transition-colors whitespace-nowrap"
            >
              <span>Enter Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onEnterExperience('al-aqsa')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#C6A45C]/40 text-[#F8F5EC] text-sm font-medium hover:bg-[#064E3B]/70 transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-[#C6A45C]" />
              <span>Launch Al-Aqsa Explorer</span>
            </button>
          </div>
        </div>

        {/* Subtle geometric radial depth glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, #C6A45C 0%, rgba(198,164,92,0) 68%)',
          }}
        />
      </section>

      {/* Six Interactive Exploration Categories */}
      <section ref={galleryRef} className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[#064E3B] dark:text-[#C6A45C] font-medium">
              Interactive 3D Galleries
            </p>
            <h2 className="font-display text-3xl font-semibold mt-1">
              Seven Immersive Experiences
            </h2>
          </div>
          <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] max-w-md">
            Every scene runs real-time interactive Three.js 3D rendering with mouse and touch orbit, zoom, clickable hotspots, and sourced Islamic guidance.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {STUDIO_EXPERIENCES.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => onEnterExperience(exp.id)}
              className="group text-left rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/14 dark:border-[#C6A45C]/22 hover:border-[#C6A45C] transition-colors flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45C]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#011F1A]">
                <img
                  src={CARD_IMAGES[exp.id]}
                  alt={`${exp.title} — ${exp.tagline}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#021914]/90 via-[#021914]/25 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-[#F8F5EC]">
                  <div>
                    <p className="text-[11px] font-mono-tabular text-[#C6A45C]">
                      {exp.order}. {exp.arabicTitle}
                    </p>
                    <h3 className="font-display text-2xl font-semibold leading-tight">
                      {exp.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#064E3B] dark:text-[#C6A45C]">
                    {exp.tagline}
                  </p>
                  <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                    {exp.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex items-center justify-between text-xs">
                  <span className="text-[#2D473F] dark:text-[#C5D1CC] truncate pr-2">
                    {exp.highlights[0]}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#064E3B] dark:text-[#C6A45C] shrink-0 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Authenticity & Respect Commitment */}
      <section className="rounded-2xl bg-[#EFEAE0] dark:bg-[#02221C] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 p-6 grid sm:grid-cols-3 gap-6 text-xs">
        <div>
          <p className="font-semibold text-[#064E3B] dark:text-[#C6A45C] mb-1">
            Respectful Representation
          </p>
          <p className="text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            No Prophets or sacred figures are visually depicted. Worship and pilgrimage scenes use dignified architecture and non-figurative kinetic guides.
          </p>
        </div>
        <div>
          <p className="font-semibold text-[#064E3B] dark:text-[#C6A45C] mb-1">
            Verified Sources &amp; Honesty
          </p>
          <p className="text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            Educational panels cite Quran chapters and authenticated Hadith collections while distinguishing documented history from artistic architectural reconstructions.
          </p>
        </div>
        <div>
          <p className="font-semibold text-[#064E3B] dark:text-[#C6A45C] mb-1">
            Accessible 3D Performance
          </p>
          <p className="text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            Experiences lazy-load on demand, dispose GPU memory cleanly on exit, support mobile touch gestures, and include an Eco rendering mode.
          </p>
        </div>
      </section>
    </div>
  );
}
