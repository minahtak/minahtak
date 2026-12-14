import { Menu, Plus, X } from 'lucide-react';
import { useState } from 'react';
import type { AppSection, CreateCategory } from '../types';

interface NavbarProps {
  brandName: string;
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenCreate: (category: CreateCategory) => void;
  isAdmin: boolean;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'travel', label: 'Travel' },
  { id: 'career', label: 'Work' },
  { id: 'culture', label: 'Archive' },
];

export function Navbar({
  brandName,
  activeSection,
  onNavigate,
  onOpenCreate,
  isAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (section: AppSection) => {
    onNavigate(section);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const defaultCreateTab: CreateCategory =
    activeSection === 'career'
      ? 'career'
      : activeSection === 'culture'
        ? 'culture'
        : 'travel';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b-2 border-[#111111]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-brand text-xl sm:text-2xl tracking-tight text-[#111111] whitespace-nowrap shrink-0 cursor-pointer accent-ring rounded px-1 hover:bg-[#FEF08A] transition-colors"
        >
          {brandName || 'Minahtak.com'}
        </button>

        {/* Zone 2: Clean Single-Line Nav Links (Home / Travel / Work / Archive) */}
        <nav
          className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#52565E]"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer accent-ring rounded ${
                  isActive ? 'text-[#111111] font-bold' : 'hover:text-[#111111]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-1 h-[3px] accent-bg rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Admin-only quick write button */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCreate(defaultCreateTab);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg border-2 border-[#111111] shadow-[2px_2px_0_#111111] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeSection === 'create'
                  ? 'accent-bg text-white'
                  : 'bg-[#6EE7B7] text-[#111111] hover:bg-[#34D399]'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>글쓰기 · 등록</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#111111] border-2 border-[#111111] bg-white rounded-lg cursor-pointer"
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t-2 border-[#111111] bg-[#FFFDF7] px-4 py-3 flex flex-col gap-1.5"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FEF08A] border-2 border-[#111111] text-[#111111] font-bold'
                    : 'text-[#3A3D42] hover:bg-[#F3F4F6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
