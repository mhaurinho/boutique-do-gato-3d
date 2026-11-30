import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Atom,
  Camera,
  CheckCircle2,
  Gamepad2,
  Hand,
  LayoutGrid,
  PawPrint,
  Pin,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from 'lucide-react';
import { QuantumRubberLogoScene } from './three/QuantumRubberLogoScene';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { rubberAudio } from '../audio/QuantumRubberAudioEngine';

export type UniverseDestination = 'store' | 'central-overview' | 'central-cameras' | 'central-gigi';

interface QuantumUniverseIntroProps {
  onEnterDimension: (dest: UniverseDestination) => void;
}

export const QuantumUniverseIntro: React.FC<QuantumUniverseIntroProps> = ({
  onEnterDimension,
}) => {
  const [sculptMode, setSculptMode] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [waveSignal, setWaveSignal] = useState(0);
  const [supernovaSignal, setSupernovaSignal] = useState(0);
  const [isSupernova, setIsSupernova] = useState(false);
  const [supernovaCount, setSupernovaCount] = useState(0);
  const [energyPct, setEnergyPct] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [warpingTo, setWarpingTo] = useState<UniverseDestination | null>(null);
  const [stretchCount, setStretchCount] = useState(0);
  const [rewardToast, setRewardToast] = useState<string | null>(null);

  const [pawPoints, setPawPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('boutique-central-paws');
      return saved ? Number(saved) || 340 : 340;
    } catch {
      return 340;
    }
  });

  // 3 Quantum Intro Mini-Challenges
  const [quests, setQuests] = useState({
    stretched: false,
    highEnergy: false,
    sculptBoing: false,
  });
  const [hasSculpted, setHasSculpted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('boutique-central-paws', String(pawPoints));
    } catch {
      // ignore storage errors
    }
  }, [pawPoints]);

  const awardPaws = useCallback((amount: number, message: string) => {
    setPawPoints((p) => p + amount);
    setRewardToast(`+${amount} 🐾 ${message}`);
    window.setTimeout(() => {
      setRewardToast((curr) => (curr === `+${amount} 🐾 ${message}` ? null : curr));
    }, 2800);
  }, []);

  const handleStretchComplete = useCallback(
    (_peakEnergy: number, wasSculpt: boolean) => {
      setStretchCount((c) => c + 1);
      if (wasSculpt) setHasSculpted(true);

      setQuests((prev) => {
        if (!prev.stretched) {
          awardPaws(10, 'Primeiro esticão Mario 64!');
          return { ...prev, stretched: true };
        }
        return prev;
      });
    },
    [awardPaws]
  );

  const handleSupernovaStart = useCallback(() => {
    setIsSupernova(true);
    setSupernovaCount((c) => c + 1);
    setQuests((prev) => ({ ...prev, highEnergy: true }));
    setPawPoints((p) => p + 50);
    setRewardToast(null);
  }, []);

  const handleSupernovaEnd = useCallback(() => {
    setIsSupernova(false);
  }, []);

  const handleSuperBoing = () => {
    setResetSignal((s) => s + 1);
    if (hasSculpted && !quests.sculptBoing) {
      setQuests((prev) => ({ ...prev, sculptBoing: true }));
      awardPaws(15, 'Escultura Travada + Super BOING!');
    }
    setHasSculpted(false);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    rubberAudio.setEnabled(next);
  };

  const handleWarp = (dest: UniverseDestination) => {
    if (warpingTo) return;
    setWarpingTo(dest);
    rubberAudio.playQuantumWarp();
    window.setTimeout(() => {
      onEnterDimension(dest);
    }, 460);
  };

  const portals: {
    id: UniverseDestination;
    title: string;
    subtitle: string;
    tag: string;
    icon: React.ElementType;
    accent: string;
  }[] = [
    {
      id: 'central-gigi',
      title: 'Mundo da Gigi 3D',
      subtitle: 'Jogo 3D + Tamagotchi Real',
      tag: 'GAMIFICAÇÃO',
      icon: Gamepad2,
      accent: 'hover:border-[#F98121] hover:bg-[#F98121]/18',
    },
    {
      id: 'central-cameras',
      title: 'Câmeras IA',
      subtitle: 'LitterWatch + Editor ROI',
      tag: 'VISÃO IA',
      icon: Camera,
      accent: 'hover:border-[#17B9CC] hover:bg-[#17B9CC]/18',
    },
    {
      id: 'central-overview',
      title: 'Central do Gato',
      subtitle: 'Saúde, Vacinas & Despensa',
      tag: 'SUPER-APP',
      icon: LayoutGrid,
      accent: 'hover:border-purple-400 hover:bg-purple-500/18',
    },
    {
      id: 'store',
      title: 'Vitrine & Loja 3D',
      subtitle: 'Showroom WebGL & Curadoria',
      tag: 'BOUTIQUE',
      icon: ShoppingBag,
      accent: 'hover:border-amber-300 hover:bg-amber-400/18',
    },
  ];

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#05070D] text-white">
      {/* FULL-BLEED INTERACTIVE 3D MARIO-64 RUBBER LOGO + QUANTUM NEBULA */}
      <div className="absolute inset-0 z-0">
        <WebGLErrorBoundary>
          <QuantumRubberLogoScene
            sculptMode={sculptMode}
            resetSignal={resetSignal}
            waveSignal={waveSignal}
            supernovaSignal={supernovaSignal}
            warping={Boolean(warpingTo)}
            onEnergyChange={setEnergyPct}
            onStretchComplete={handleStretchComplete}
            onSupernovaStart={handleSupernovaStart}
            onSupernovaEnd={handleSupernovaEnd}
          />
        </WebGLErrorBoundary>
      </div>

      {/* Supernova Cinematic WOW Overlay */}
      <AnimatePresence>
        {isSupernova && (
          <motion.div
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center px-4"
          >
            <div className="rounded-full border border-[#17B9CC]/70 bg-gradient-to-r from-[#090D16]/90 via-[#12263A]/90 to-[#2B160C]/90 px-6 py-2.5 text-center shadow-[0_0_50px_rgba(23,185,204,0.5)] backdrop-blur-xl">
              <p className="font-display text-sm font-extrabold tracking-[0.18em] text-white sm:text-base">
                ✨ SUPERNOVA DE NANO-PARTÍCULAS • 100% QUÂNTICO!{' '}
                <span className="ml-2 rounded-full bg-[#F98121] px-2.5 py-0.5 text-xs tracking-normal text-white">
                  +50 🐾
                </span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quantum Warp Flash Overlay */}
      <AnimatePresence>
        {warpingTo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42 }}
            className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_50%_50%,rgba(23,185,204,0.85),rgba(249,129,33,0.45),#05070D_75%)]"
          />
        )}
      </AnimatePresence>

      {/* ================================================================
          TOP QUANTUM HUD BAR
      ================================================================ */}
      <header className="pointer-events-none relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/12 bg-[#090D16]/75 px-4 py-2 backdrop-blur-xl">
          <Atom className="h-4 w-4 animate-spin text-[#17B9CC]" style={{ animationDuration: '9s' }} />
          <div className="leading-tight">
            <p className="font-display text-xs font-bold tracking-wide text-white sm:text-sm">
              UNIVERSO <span className="text-[#F98121]">BOUTIQUE DO GATO</span>
            </p>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#5EEAD4]">
              Experiência Quântica Interativa • Desde 2012
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          {/* Live Quantum Stretch Energy Meter */}
          <div className="hidden items-center gap-2.5 rounded-full border border-white/12 bg-[#090D16]/80 px-3.5 py-2 backdrop-blur-xl md:flex">
            <Zap
              className={`h-3.5 w-3.5 ${
                energyPct >= 70 ? 'animate-pulse text-[#F98121]' : 'text-[#5EEAD4]'
              }`}
            />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/65">
              Energia Quântica
            </span>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-white/10">
              <div
                style={{ width: `${energyPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#17B9CC] via-purple-400 to-[#F98121] transition-all duration-100"
              />
            </div>
            <span className="w-8 text-right font-mono text-[11px] font-bold text-white">
              {energyPct}%
            </span>
          </div>

          {/* Live Paw Points Counter */}
          <div className="flex items-center gap-1.5 rounded-full border border-[#F98121]/55 bg-[#F98121]/20 px-3.5 py-2 text-xs font-extrabold text-[#FFD2A6] backdrop-blur-xl">
            <span>{pawPoints}</span>
            <PawPrint className="h-3.5 w-3.5 text-[#F98121]" />
          </div>

          {/* Rubber Synth Audio Toggle */}
          <button
            onClick={handleToggleSound}
            aria-label="Alternar som de borracha"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#090D16]/80 text-white/85 backdrop-blur-xl transition-colors hover:border-[#17B9CC] hover:text-white"
          >
            {soundOn ? <Volume2 className="h-4 w-4 text-[#5EEAD4]" /> : <VolumeX className="h-4 w-4 text-white/50" />}
          </button>
        </div>
      </header>

      {/* ================================================================
          LEFT FLOATING MARIO-64 RUBBER LAB CONTROLS & MINI-QUESTS
      ================================================================ */}
      <aside className="pointer-events-none fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex xl:left-6">
        <div className="pointer-events-auto w-60 rounded-[24px] border border-white/12 bg-[#090D16]/78 p-4 shadow-2xl backdrop-blur-xl">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#5EEAD4]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Física de Borracha 3D</span>
          </p>

          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-1 text-[11px] font-bold">
            <button
              onClick={() => setSculptMode(false)}
              className={`rounded-xl py-1.5 transition-all ${
                !sculptMode ? 'bg-[#F98121] text-white' : 'text-white/65 hover:text-white'
              }`}
            >
              Elástico
            </button>
            <button
              onClick={() => setSculptMode(true)}
              className={`inline-flex items-center justify-center gap-1 rounded-xl py-1.5 transition-all ${
                sculptMode ? 'bg-[#0899AA] text-white' : 'text-white/65 hover:text-white'
              }`}
            >
              <Pin className="h-3 w-3" />
              <span>Esculpir</span>
            </button>
          </div>

          <div className="mt-2.5 flex flex-col gap-2">
            <button
              onClick={handleSuperBoing}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F98121] to-[#E66B12] py-2 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(249,129,33,0.3)] transition-transform active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Super BOING!</span>
            </button>
            <button
              onClick={() => setWaveSignal((w) => w + 1)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#17B9CC]/45 bg-[#17B9CC]/12 py-2 text-xs font-bold text-[#5EEAD4] transition-colors hover:bg-[#0899AA] hover:text-white"
            >
              <Waves className="h-3.5 w-3.5" />
              <span>Onda Quântica (+35%)</span>
            </button>
            <button
              onClick={() => setSupernovaSignal((s) => s + 1)}
              disabled={isSupernova}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-purple-400/50 bg-purple-500/15 py-2 text-xs font-extrabold text-purple-200 transition-colors hover:bg-purple-500 hover:text-white disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Detonar 100% Nano</span>
            </button>
          </div>

          {/* 3 Mini-Quests */}
          <div className="mt-4 border-t border-white/10 pt-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/55">
              Desafios do Portal {supernovaCount > 0 ? `• ${supernovaCount}x 💥` : ''}
            </p>
            <div className="mt-2 space-y-1.5 text-[11px]">
              {[
                { done: quests.stretched, label: 'Estique o logo (+10 Patas)' },
                { done: quests.highEnergy, label: 'Explosão 100% Nano (+50 Patas)' },
                { done: quests.sculptBoing, label: 'Esculpir + BOING (+15 Patas)' },
              ].map((q) => (
                <div key={q.label} className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      q.done ? 'text-emerald-400' : 'text-white/25'
                    }`}
                  />
                  <span className={q.done ? 'text-white/55 line-through' : 'text-white/85'}>
                    {q.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* ================================================================
          REWARD TOAST
      ================================================================ */}
      <AnimatePresence>
        {rewardToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none fixed left-1/2 top-16 z-40 -translate-x-1/2 rounded-full border border-[#F98121]/60 bg-[#090D16]/95 px-5 py-2 text-xs font-extrabold text-[#FFB878] shadow-[0_12px_36px_rgba(249,129,33,0.35)] backdrop-blur-xl"
          >
            {rewardToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================
          BOTTOM PORTAL DOCK (4 DIMENSIONS OF THE BOUTIQUE UNIVERSE)
      ================================================================ */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-6xl px-4 pb-5 sm:px-6 sm:pb-6">
        {/* Interactive Mario-64 Instruction Micro-Pill */}
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#090D16]/80 px-4 py-1.5 text-[11px] font-semibold text-white/85 backdrop-blur-xl">
            <Hand className="h-3.5 w-3.5 text-[#F98121]" />
            <span>
              {stretchCount === 0
                ? 'Clique e puxe qualquer parte do logo como borracha (estilo Mario 64) • Solte para o BOING!'
                : sculptMode
                ? 'Modo Escultura ativo: contorça vários pontos e aperte Super BOING!'
                : `Borracha quântica ativa! (${stretchCount} ${
                    stretchCount === 1 ? 'interação' : 'interações'
                  }) — Escolha um portal abaixo para mergulhar`}
            </span>
          </div>

          {/* Mobile quick BOING button */}
          <button
            onClick={handleSuperBoing}
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#F98121] px-3 py-1.5 text-[11px] font-extrabold text-white lg:hidden"
          >
            <RotateCcw className="h-3 w-3" />
            <span>BOING!</span>
          </button>
        </div>

        {/* 4 Quantum Dimension Portals */}
        <div className="pointer-events-auto grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <button
                key={portal.id}
                onClick={() => handleWarp(portal.id)}
                className={`group flex flex-col justify-between rounded-[22px] border border-white/12 bg-[#090D16]/80 p-3.5 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 sm:p-4 ${portal.accent}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/8 text-white transition-transform group-hover:scale-110">
                    <Icon className="h-4 w-4 text-[#5EEAD4] group-hover:text-white" />
                  </span>
                  <span className="rounded-full bg-white/8 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white/65">
                    {portal.tag}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display text-sm font-bold text-white sm:text-base">
                    {portal.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/65">{portal.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
