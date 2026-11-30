import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Box,
  CreditCard,
  Heart,
  LayoutGrid,
  Move3d,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CatFinishTheme, HeroCatScene } from './three/HeroCatScene';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { BRAND_INFO } from '../data/products';
import { boutiqueAudio } from '../audio/BoutiqueAudioEngine';

interface HeroSectionProps {
  onOpenCentral: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenCentral }) => {
  const [finishTheme, setFinishTheme] = useState<CatFinishTheme>('natural');
  const [purrCount, setPurrCount] = useState(0);
  const [purrToast, setPurrToast] = useState(false);

  const triggerPurr = () => {
    setPurrCount((c) => c + 1);
    setPurrToast(true);
    boutiqueAudio.playPurr();
    window.setTimeout(() => setPurrToast(false), 1900);
  };

  return (
    <section
      id="topo"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#090C10] pt-24"
    >
      {/* Full-bleed Interactive 3D WebGL Canvas (Blender GLB + Postprocessing) */}
      <div className="absolute inset-0 z-0">
        <WebGLErrorBoundary>
          <HeroCatScene finishTheme={finishTheme} purrCount={purrCount} onPet={triggerPurr} />
        </WebGLErrorBoundary>
      </div>

      {/* Left readability gradient (keeps right 3D stage luminous & unobstructed) */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#090C10]/94 via-[#090C10]/55 to-transparent lg:via-[#090C10]/20" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-[#090C10] via-[#090C10]/55 to-transparent" />

      {/* Main Content Grid */}
      <div className="pointer-events-none relative z-20 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto space-y-6 lg:col-span-6"
        >
          {/* Heritage Pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#F98121]/35 bg-[#F98121]/10 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#F98121]" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB878]">
              Pioneira desde {BRAND_INFO.since} • Nº 1 em Felinos no Brasil
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[4.15rem]">
            O universo do seu gato em uma{' '}
            <span className="text-gradient-brand inline-block pr-2 italic">nova dimensão.</span>
          </h1>

          {/* Copy */}
          <p className="max-w-xl text-base leading-relaxed text-white/78 sm:text-lg">
            Não vendemos apenas produtos — entregamos{' '}
            <strong className="font-semibold text-white">wellness felino</strong>, curadoria
            internacional de 12 feiras mundiais e atendimento{' '}
            <span className="font-semibold text-[#17B9CC]">Concierge Commerce</span> testado na pele
            (e nos pelos) dos nossos próprios gatos.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#catalogo"
              className="group inline-flex items-center gap-2.5 rounded-[25px] bg-[#F98121] px-7 py-4 text-sm font-bold text-white shadow-[0_14px_38px_rgba(249,129,33,0.42)] transition-all duration-300 hover:bg-[#FFA252] hover:-translate-y-0.5"
            >
              <span>Explorar Curadoria</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            <button
              onClick={onOpenCentral}
              className="inline-flex items-center gap-2.5 rounded-[25px] border border-[#17B9CC]/60 bg-[#0899AA]/20 px-6 py-4 text-sm font-bold text-[#5EEAD4] backdrop-blur-md transition-all duration-300 hover:bg-[#0899AA] hover:text-white hover:-translate-y-0.5"
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Central do Gato (App)</span>
            </button>

            <a
              href="#showroom-3d"
              className="inline-flex items-center gap-2.5 rounded-[25px] border border-white/20 bg-white/5 px-5 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/15 hover:-translate-y-0.5"
            >
              <Box className="h-4 w-4 text-[#17B9CC]" />
              <span>Showroom 3D</span>
            </a>
          </div>

          {/* Quick Trust Stats */}
          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-white/70">
            <div className="flex items-center gap-2">
              <div className="flex text-[#F98121]">★★★★★</div>
              <span>
                <strong className="text-white">{BRAND_INFO.reviewsTotal}+</strong> avaliações reais
              </span>
            </div>
            <div className="h-4 w-px bg-white/15" />
            <div>
              Expedição <strong className="text-white">no mesmo dia</strong> até 12h (SP)
            </div>
          </div>
        </motion.div>

        {/* Right Column: Unobstructed 3D Cat Stage + Compact Dock Bar at bottom */}
        <div className="pointer-events-none flex min-h-[250px] flex-col items-end justify-end lg:col-span-6 lg:min-h-[470px]">
          {/* Floating Purr Reaction Bubble */}
          {purrToast && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F98121]/50 bg-[#090C10]/80 px-4 py-1.5 text-xs font-bold text-[#FFD5AE] backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F98121]" />
              <span>Prrrrr... Ronronando de felicidade! ({purrCount})</span>
            </motion.div>
          )}

          {/* Sleek Single-Line Interactive Dock (never covers the cat!) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
            className="pointer-events-auto flex flex-wrap items-center justify-end gap-2 rounded-full border border-white/12 bg-[#0B1018]/75 px-3 py-2 shadow-2xl backdrop-blur-xl"
          >
            <span className="hidden items-center gap-1.5 pl-2 pr-1 text-[11px] font-medium text-white/60 sm:inline-flex">
              <Move3d className="h-3.5 w-3.5 text-[#17B9CC]" />
              <span>Arraste ou clique</span>
            </span>

            {/* Studio Finish Switcher */}
            <div className="flex items-center gap-1 rounded-full bg-black/45 p-1">
              {(
                [
                  { id: 'natural', label: 'Realista', swatch: '#D6A678' },
                  { id: 'onyx', label: 'Ônix', swatch: '#1E242E' },
                  { id: 'gold', label: 'Ouro', swatch: '#E59A4B' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setFinishTheme(item.id)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    finishTheme === item.id
                      ? 'bg-white/15 text-white shadow'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full border border-white/40"
                    style={{ backgroundColor: item.swatch }}
                  />
                  {item.label}
                </button>
              ))}
            </div>

            {/* Pet + Purr Audio CTA */}
            <button
              onClick={triggerPurr}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F98121] to-[#E56A0D] px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Heart className="h-3.5 w-3.5 fill-white" />
              <span>Carinho</span>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Benefits Bar (Real Boutique do Gato Pillars) */}
      <div className="relative z-20 border-t border-white/10 bg-[#090C10]/88 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              icon: Truck,
              title: 'Envio Todo o Brasil',
              desc: 'Carro/motoboy 1 dia útil na capital SP',
              color: '#F98121',
            },
            {
              icon: Award,
              title: 'Curadoria Mundial',
              desc: '12 feiras internacionais de wellness felino',
              color: '#17B9CC',
            },
            {
              icon: CreditCard,
              title: 'Até 12x ou Pix',
              desc: '5% OFF no Pix direto pra loja',
              color: '#F98121',
            },
            {
              icon: ShieldCheck,
              title: 'Site 100% Protegido',
              desc: 'Empresa brasileira especializada desde 2012',
              color: '#17B9CC',
            },
          ].map((b, i) => {
            const Icon = b.icon;
            return (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5"
                  style={{ color: b.color }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white sm:text-sm">{b.title}</p>
                  <p className="text-[11px] text-white/60">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
