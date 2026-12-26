import type { NavSection } from '../context/UmmahContext';

import imgHome from '../assets/images/hero_mosque_courtyard_1796815999658.jpg';
import imgQuran from '../assets/images/quran_manuscript_banner_1796815999889.jpg';
import imgDeen from '../assets/images/bg_deen_prayer_1798215818503.jpg';
import imgDuas from '../assets/images/bg_duas_reflection_1798215821041.jpg';
import imgWisdom from '../assets/images/bg_wisdom_library_1798215821524.jpg';
import imgLearn from '../assets/images/bg_learn_madrasa_1798215821996.jpg';
import imgProphets from '../assets/images/prophets_desert_oasis_1796815999795.jpg';
import imgHistory from '../assets/images/islamic_history_observatory_1796815998477.jpg';
import imgZakat from '../assets/images/zakat_charity_arch_1796816000329.jpg';
import imgDiscover from '../assets/images/bg_discover_horizons_1798215822192.jpg';
import imgStudio from '../assets/images/madinah_explorer_1798215186856.jpg';
import imgNoor from '../assets/images/bg_noor_starlight_1798215823900.jpg';
import imgAccount from '../assets/images/studio_masjid_explorer_1798116351655.jpg';

export interface SectionBackgroundMeta {
  src: string;
  alt: string;
  objectPosition: string;
  lightOverlayClass: string;
  darkOverlayClass: string;
}

/**
 * Full-page atmospheric photography matched to each slide page's subject.
 * Translucent light and dark gradient scrims keep each full-bleed photo vivid
 * and clearly visible through the transparent cards while preserving strong
 * foreground text contrast in both themes.
 */
export const SECTION_BACKGROUNDS: Record<NavSection, SectionBackgroundMeta> = {
  home: {
    src: imgHome,
    alt: 'Sunlit mosque courtyard background',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/56 via-[#F8F5EC]/48 to-[#F8F5EC]/62',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/54 via-[#011F1A]/46 to-[#011F1A]/62',
  },
  quran: {
    src: imgQuran,
    alt: 'Illuminated Quran manuscript heritage background',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/62 via-[#F8F5EC]/54 to-[#F8F5EC]/66',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/56 via-[#011F1A]/48 to-[#011F1A]/64',
  },
  deen: {
    src: imgDeen,
    alt: 'Dawn mosque colonnade and mihrab courtyard background',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/50 via-[#F8F5EC]/40 to-[#F8F5EC]/56',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/62 via-[#011F1A]/54 to-[#011F1A]/68',
  },
  duas: {
    src: imgDuas,
    alt: 'Tranquil lantern-lit veranda and reflecting pool at dusk',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/62 via-[#F8F5EC]/54 to-[#F8F5EC]/66',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/50 via-[#011F1A]/42 to-[#011F1A]/58',
  },
  wisdom: {
    src: imgWisdom,
    alt: 'Heritage Islamic library with mashrabiya lattice sunlight',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/60 via-[#F8F5EC]/52 to-[#F8F5EC]/64',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/56 via-[#011F1A]/48 to-[#011F1A]/64',
  },
  learn: {
    src: imgLearn,
    alt: 'Classical madrasa courtyard and tranquil fountain',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/52 via-[#F8F5EC]/44 to-[#F8F5EC]/58',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/60 via-[#011F1A]/52 to-[#011F1A]/66',
  },
  prophets: {
    src: imgProphets,
    alt: 'Serene desert oasis horizon at golden hour',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/54 via-[#F8F5EC]/46 to-[#F8F5EC]/60',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/58 via-[#011F1A]/50 to-[#011F1A]/64',
  },
  history: {
    src: imgHistory,
    alt: 'Classical Islamic observatory and heritage architecture',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/62 via-[#F8F5EC]/54 to-[#F8F5EC]/66',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/54 via-[#011F1A]/46 to-[#011F1A]/62',
  },
  zakat: {
    src: imgZakat,
    alt: 'Warm arched courtyard representing generosity and care',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/54 via-[#F8F5EC]/46 to-[#F8F5EC]/60',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/60 via-[#011F1A]/52 to-[#011F1A]/66',
  },
  discover: {
    src: imgDiscover,
    alt: 'Golden hour coastal valley with graceful mosque domes and minarets',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/52 via-[#F8F5EC]/44 to-[#F8F5EC]/58',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/60 via-[#011F1A]/52 to-[#011F1A]/66',
  },
  studio: {
    src: imgStudio,
    alt: 'Aerial view of Al-Masjid an-Nabawi in Madinah at sunset',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/56 via-[#F8F5EC]/48 to-[#F8F5EC]/62',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/56 via-[#011F1A]/48 to-[#011F1A]/64',
  },
  noor: {
    src: imgNoor,
    alt: 'Starlit emerald twilight sky above luminous mosque domes and crescent moon',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/66 via-[#F8F5EC]/58 to-[#F8F5EC]/70',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/44 via-[#011F1A]/36 to-[#011F1A]/52',
  },
  account: {
    src: imgAccount,
    alt: 'Peaceful Islamic masjid courtyard architecture',
    objectPosition: 'object-center',
    lightOverlayClass: 'bg-gradient-to-b from-[#F8F5EC]/56 via-[#F8F5EC]/48 to-[#F8F5EC]/62',
    darkOverlayClass: 'bg-gradient-to-b from-[#011F1A]/58 via-[#011F1A]/50 to-[#011F1A]/64',
  },
};
