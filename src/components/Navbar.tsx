import React, { useEffect, useState } from 'react';
import { LayoutGrid, Menu, MessageCircle, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { AmbientAudioPlayer } from './AmbientAudioPlayer';

interface NavbarProps {
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
  onOpenCentral: () => void;
  onOpenUniverse: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenCentral,
  onOpenUniverse,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'LitterWatch AI', href: '#litterwatch', badge: 'NOVO' },
    { label: 'Showroom 3D', href: '#showroom-3d' },
    { label: 'Black Week', href: '#black-week' },
    { label: 'Catálogo', href: '#catalogo' },
    { label: 'Concierge', href: '#concierge' },
    { label: 'Quem Somos', href: '#quem-somos' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('catalogo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between rounded-[25px] px-4 py-2.5 transition-all duration-500 sm:px-6 ${
            scrolled
              ? 'glass-dark shadow-[0_18px_50px_rgba(0,0,0,0.45)]'
              : 'bg-[#090C10]/45 backdrop-blur-md border border-white/10'
          }`}
        >
          {/* Logo (Click returns to Quantum Universe Portal!) */}
          <button
            type="button"
            onClick={onOpenUniverse}
            title="Voltar ao Portal Quântico (Logo Borracha 3D)"
            className="group flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#F98121]/50 bg-[#F4E6CE] shadow-[0_0_20px_rgba(249,129,33,0.3)] transition-transform duration-300 group-hover:scale-105">
              <img
                src={BRAND_INFO.logoSealUrl}
                alt="Boutique do Gato"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div className="whitespace-nowrap leading-tight">
              <span className="block font-display text-base font-bold tracking-tight text-white sm:text-lg">
                Boutique <span className="text-[#F98121]">do Gato</span>
              </span>
              <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#17B9CC]">
                Universo Quântico • 3D
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[12.5px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span>{item.label}</span>
                {'badge' in item && item.badge && (
                  <span className="rounded-full bg-[#17B9CC]/25 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#5EEAD4]">
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Expandable Search */}
            <form onSubmit={handleSearchSubmit} className="relative hidden md:flex items-center">
              <div
                className={`flex items-center overflow-hidden rounded-full border transition-all duration-300 ${
                  searchOpen || searchQuery
                    ? 'w-56 border-[#0899AA]/60 bg-white/10 px-3.5 py-1.5'
                    : 'w-10 border-white/10 bg-white/5 justify-center py-2'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  aria-label="Buscar produtos"
                  className="text-white/80 hover:text-[#F98121] transition-colors"
                >
                  <Search className="h-4 w-4" />
                </button>
                {(searchOpen || searchQuery) && (
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Buscar Tiki Cat, Yeowww..."
                    className="ml-2 w-full bg-transparent text-xs text-white placeholder-white/50 outline-none"
                  />
                )}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="text-white/50 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>

            {/* Ambient Lounge Audio Control */}
            <AmbientAudioPlayer />

            {/* Open Super-App Central do Gato */}
            <button
              onClick={onOpenCentral}
              className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#17B9CC]/60 bg-[#0899AA]/20 px-3 py-2 text-xs font-extrabold text-[#5EEAD4] shadow-[0_0_20px_rgba(23,185,204,0.2)] transition-all hover:bg-[#0899AA] hover:text-white"
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
              <span>Central</span>
            </button>

            {/* WhatsApp Concierge Pill */}
            <a
              href={`https://api.whatsapp.com/send?l=pt&phone=${BRAND_INFO.whatsappNumber}&text=Ol%C3%A1!%20Vim%20pela%20nova%20experi%C3%AAncia%203D%20da%20Boutique%20do%20Gato%20e%20gostaria%20de%20ajuda%20do%20Concierge%20Felino.`}
              target="_blank"
              rel="noreferrer"
              className="hidden 2xl:inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#0899AA]/50 bg-[#0899AA]/15 px-3.5 py-2 text-xs font-semibold text-[#5EEAD4] transition-all hover:bg-[#0899AA] hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Concierge</span>
            </a>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="group relative inline-flex items-center gap-2 rounded-full bg-[#F98121] px-4 py-2 text-xs font-bold text-white shadow-[0_8px_24px_rgba(249,129,33,0.4)] transition-all hover:bg-[#FFA252] hover:scale-[1.03] active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Sacola</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#090C10]/85 px-1.5 text-[11px] font-extrabold text-[#FFA252]">
                {cartCount}
              </span>
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white lg:hidden"
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="glass-dark mt-3 rounded-[25px] p-5 lg:hidden">
            <div className="mb-4 flex items-center rounded-full border border-white/15 bg-white/5 px-4 py-2.5">
              <Search className="h-4 w-4 text-white/60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar produtos para seu gato..."
                className="ml-2.5 w-full bg-transparent text-sm text-white placeholder-white/50 outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCentral();
                }}
                className="mb-2 flex items-center justify-between rounded-2xl border border-[#17B9CC]/50 bg-[#0899AA]/20 px-4 py-3 text-sm font-extrabold text-[#5EEAD4]"
              >
                <span className="flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4" />
                  <span>Abrir Central do Gato (App)</span>
                </span>
                <Sparkles className="h-3.5 w-3.5 text-[#F98121]" />
              </button>
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-white/90 hover:bg-white/10"
                >
                  <span>{item.label}</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#F98121]" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
