import React, { useState } from 'react';
import {
  BookOpen,
  BotMessageSquare,
  Box,
  Compass,
  HeartHandshake,
  History,
  Home,
  Library,
  MapPin,
  Menu,
  Moon,
  ScrollText,
  Sparkles,
  Sun,
  User,
  Wallet,
  X,
  Quote,
} from 'lucide-react';
import { useUmmah, type NavSection } from '../context/UmmahContext';
import { useLocalDateInfo } from '../hooks/useLocalDateInfo';
import { SECTION_BACKGROUNDS } from '../data/sectionBackgrounds';
import { TawheedFingerMark } from './GeometricMotifs';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'home', label: 'Madkhal مدخل', icon: Home },
  { id: 'quran', label: 'Quran القرآن الكريم', icon: BookOpen },
  { id: 'deen', label: 'Deen الدِّين', icon: Compass },
  { id: 'duas', label: 'Duas الدُّعَاء', icon: HeartHandshake },
  { id: 'wisdom', label: 'Hikmah حكمة', icon: Quote },
  { id: 'learn', label: "Ta'allum تعلّم", icon: Library },
  { id: 'prophets', label: 'Prophets الأَنْبِيَاء', icon: ScrollText },
  { id: 'history', label: 'Tarikh تاريخ', icon: History },
  { id: 'zakat', label: 'Zakat الزَّكَاة', icon: Wallet },
  { id: 'discover', label: 'Kashf كشف', icon: MapPin },
  { id: 'studio', label: 'RIHLAH (رِحْلَة)', icon: Box },
  { id: 'noor', label: 'Noor AI', icon: BotMessageSquare },
];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const {
    activeSection,
    setActiveSection,
    theme,
    toggleTheme,
    firebaseUser,
  } = useUmmah();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { hijri } = useLocalDateInfo();
  const activeBackground = SECTION_BACKGROUNDS[activeSection] ?? SECTION_BACKGROUNDS.home;

  const navigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#F8F5EC] dark:bg-[#011F1A] text-[#011F1A] dark:text-[#F8F5EC] transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#064E3B]/12 dark:border-[#C6A45C]/15 bg-[#FFFFFF] dark:bg-[#022C22] z-30">
        <div className="px-6 py-6 border-b border-[#064E3B]/10 dark:border-[#C6A45C]/15">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45C] rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-[#064E3B] text-[#C6A45C] flex items-center justify-center shrink-0">
              <TawheedFingerMark className="w-5 h-5" />
            </span>
            <div>
              <span className="text-xl font-bold tracking-tight block leading-none text-[#011F1A] dark:text-[#F8F5EC] [font-variant-numeric:lining-nums_tabular-nums]">
                1 UMMAH
              </span>
              <span className="text-[11px] text-[#2D473F] dark:text-[#C5D1CC] block mt-1">
                Your Companion on the Path
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Navigation">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#064E3B] text-[#FFFFFF] shadow-sm'
                    : 'text-[#2D473F] dark:text-[#C5D1CC] hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E] hover:text-[#011F1A] dark:hover:text-[#F8F5EC]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#C6A45C]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 space-y-2">
          <button
            onClick={() => navigate('account')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeSection === 'account'
                ? 'bg-[#064E3B] text-[#FFFFFF]'
                : 'text-[#2D473F] dark:text-[#C5D1CC] hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {firebaseUser ? firebaseUser.displayName || 'My Account' : 'Account & Sync'}
            </span>
          </button>

          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#2D473F] dark:text-[#C5D1CC] hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E] transition-colors"
            aria-label="Toggle Light or Dark Theme"
          >
            <span className="flex items-center gap-3">
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#C6A45C]" />}
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Full-Page Content-Matched Background Image Layer */}
        <div
          aria-hidden="true"
          className="fixed inset-0 lg:left-64 z-0 pointer-events-none overflow-hidden select-none"
        >
          <img
            key={activeSection}
            src={activeBackground.src}
            alt={activeBackground.alt}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover ${activeBackground.objectPosition} transition-opacity duration-500`}
          />
          <div
            className={`absolute inset-0 transition-colors duration-300 ${
              theme === 'dark' ? activeBackground.darkOverlayClass : activeBackground.lightOverlayClass
            }`}
          />
        </div>

        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-[#F8F5EC]/88 dark:bg-[#011F1A]/88 backdrop-blur-md border-b border-[#064E3B]/10 dark:border-[#C6A45C]/15">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
            {/* Mobile Brand */}
            <div className="flex items-center gap-3 lg:hidden">
              <button
                onClick={() => navigate('home')}
                className="flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span className="w-7 h-7 rounded-lg bg-[#064E3B] text-[#C6A45C] flex items-center justify-center">
                  <TawheedFingerMark className="w-4 h-4" />
                </span>
                <span className="font-display text-xl font-bold tracking-tight">1 UMMAH</span>
              </button>
            </div>

            {/* Desktop Date Metadata */}
            <div className="hidden lg:flex items-center gap-3 text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              <span className="font-medium text-[#064E3B] dark:text-[#C6A45C]">{hijri.formatted}</span>
              <span aria-hidden="true">·</span>
              <span>{hijri.gregorian}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={toggleTheme}
                className="lg:hidden p-2 rounded-lg text-[#2D473F] dark:text-[#C5D1CC] hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                aria-label="Toggle Theme"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#C6A45C]" />}
              </button>

              <button
                onClick={() => navigate('noor')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#064E3B] text-[#FFFFFF] hover:bg-[#022C22] dark:hover:bg-[#08634B] transition-colors whitespace-nowrap"
              >
                <BotMessageSquare className="w-3.5 h-3.5 text-[#C6A45C]" />
                <span>Ask Noor AI</span>
              </button>

              <button
                onClick={() => navigate('account')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#064E3B]/20 dark:border-[#C6A45C]/30 hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E] transition-colors whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" />
                <span className="max-w-[110px] truncate">
                  {firebaseUser ? firebaseUser.displayName?.split(' ')[0] || 'Profile' : 'Sign In'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="page-glass-canvas relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-12">
          {children}
        </main>

        <footer className="relative z-10 hidden lg:block bg-[#F8F5EC]/85 dark:bg-[#011F1A]/85 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 py-6 px-8 text-xs text-[#2D473F] dark:text-[#C5D1CC]">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <span>1 UMMAH · Your Companion on the Path</span>
            <span>Quran text sourced from verified Uthmani editions · Scholarly guidance requires qualified scholars</span>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 dark:bg-[#022C22]/95 backdrop-blur-md border-t border-[#064E3B]/12 dark:border-[#C6A45C]/20 h-14 px-2 flex items-center justify-around"
        aria-label="Mobile Navigation"
      >
        {[
          { id: 'home' as NavSection, label: 'Home', icon: Home },
          { id: 'quran' as NavSection, label: 'Quran', icon: BookOpen },
          { id: 'deen' as NavSection, label: 'Deen', icon: Compass },
          { id: 'noor' as NavSection, label: 'Noor AI', icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                active
                  ? 'text-[#064E3B] dark:text-[#C6A45C]'
                  : 'text-[#2D473F] dark:text-[#C5D1CC]'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center px-3 py-1 rounded-lg text-[11px] font-medium text-[#2D473F] dark:text-[#C5D1CC]"
        >
          <Menu className="w-4 h-4 mb-0.5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Full Sections Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#011F1A]/60 backdrop-blur-sm flex items-end">
          <div className="w-full bg-[#FFFFFF] dark:bg-[#022C22] rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto border-t border-[#C6A45C]/25">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-2xl font-bold">Explore 1 UMMAH</h2>
                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">{hijri.formatted}</p>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium border transition-colors ${
                      active
                        ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                        : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/12 dark:border-[#C6A45C]/20'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#C6A45C] shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                onClick={() => navigate('account')}
                className="flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium border bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/12 dark:border-[#C6A45C]/20"
              >
                <User className="w-4 h-4 text-[#C6A45C] shrink-0" />
                <span>Account</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
