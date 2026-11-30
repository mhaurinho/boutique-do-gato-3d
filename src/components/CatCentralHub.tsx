import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Box,
  Calendar,
  Camera,
  CheckCircle2,
  Download,
  Droplets,
  ExternalLink,
  Gamepad2,
  HeartPulse,
  Home,
  MessageCircle,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Syringe,
  Trophy,
  Utensils,
  Wifi,
} from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { Product } from '../types';
import { LitterWatchSection } from './LitterWatchSection';
import { ProductShowroom3D } from './three/ProductShowroom3D';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

export type CentralModule = 'overview' | 'cameras' | 'gigi' | 'health' | 'pantry' | 'store3d';

interface CatCentralHubProps {
  products: Product[];
  cartCount: number;
  initialModule?: CentralModule;
  onOpenCart: () => void;
  onAddToCart: (product: Product, variant?: string) => void;
  onAddKit: (items: Product[]) => void;
  onOpenProductModal: (product: Product) => void;
  onBackToStore: () => void;
  onOpenUniverse: () => void;
}

interface CentralCat {
  id: string;
  name: string;
  breed: string;
  ageLabel: string;
  weightKg: number;
  litterVisitsToday: number;
  waterDrinksToday: number;
  mealsToday: number;
  status: 'estavel' | 'atencao';
  accent: string;
}

interface CareRecord {
  id: string;
  catName: string;
  title: string;
  category: 'vacina' | 'vermifugo' | 'exame';
  dueDate: string;
  done: boolean;
}

interface PantryItem {
  id: string;
  productId: string;
  label: string;
  remainingPct: number;
  estimatedDaysLeft: number;
  consumptionNote: string;
}

const DEFAULT_CATS: CentralCat[] = [
  {
    id: 'milo',
    name: 'Milo',
    breed: 'SRD Laranja',
    ageLabel: '4 anos',
    weightKg: 4.8,
    litterVisitsToday: 3,
    waterDrinksToday: 6,
    mealsToday: 3,
    status: 'estavel',
    accent: '#F98121',
  },
  {
    id: 'luna',
    name: 'Luna',
    breed: 'Siamês Seal Point',
    ageLabel: '7 anos',
    weightKg: 3.9,
    litterVisitsToday: 2,
    waterDrinksToday: 4,
    mealsToday: 2,
    status: 'atencao',
    accent: '#17B9CC',
  },
];

const DEFAULT_CARE: CareRecord[] = [
  {
    id: 'c1',
    catName: 'Milo',
    title: 'Vacina Quádrupla Felina (V4)',
    category: 'vacina',
    dueDate: '18 Dez',
    done: false,
  },
  {
    id: 'c2',
    catName: 'Luna',
    title: 'Check-up Renal (Ureia / Creatinina)',
    category: 'exame',
    dueDate: '05 Dez',
    done: false,
  },
  {
    id: 'c3',
    catName: 'Milo & Luna',
    title: 'Antipulgas / Vermífugo mensal',
    category: 'vermifugo',
    dueDate: 'Concluído',
    done: true,
  },
];

const DEFAULT_PANTRY: PantryItem[] = [
  {
    id: 'p1',
    productId: 'cats-best-original',
    label: "Areia Cat's Best Original 4,3 kg",
    remainingPct: 14,
    estimatedDaysLeft: 4,
    consumptionNote: '44/50 visitas registradas pela câmera da caixa',
  },
  {
    id: 'p2',
    productId: 'tiki-cat-grill-atum-caranguejo',
    label: 'Ração Úmida Tiki Cat® Grill',
    remainingPct: 28,
    estimatedDaysLeft: 6,
    consumptionNote: 'Essencial para meta de hidratação da Luna',
  },
  {
    id: 'p3',
    productId: 'wanpy-creamy-renal',
    label: 'Wanpy Creamy Saúde Renal (5 sachês)',
    remainingPct: 40,
    estimatedDaysLeft: 9,
    consumptionNote: 'Suporte diário preventivo para felinos 7+',
  },
  {
    id: 'p4',
    productId: 'bioefitech-500ml',
    label: 'Bioefitech Eliminador 500 ml',
    remainingPct: 68,
    estimatedDaysLeft: 25,
    consumptionNote: 'Higienização semanal da caixa Stefanplast',
  },
];

export const CatCentralHub: React.FC<CatCentralHubProps> = ({
  products,
  cartCount,
  initialModule = 'overview',
  onOpenCart,
  onAddToCart,
  onAddKit,
  onOpenProductModal,
  onBackToStore,
  onOpenUniverse,
}) => {
  const [activeModule, setActiveModule] = useState<CentralModule>(initialModule);
  const [gigiEmbeddedActive, setGigiEmbeddedActive] = useState(false);

  useEffect(() => {
    setActiveModule(initialModule);
  }, [initialModule]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeModule]);
  const [cats, setCats] = useState<CentralCat[]>(() => {
    try {
      const saved = localStorage.getItem('boutique-central-cats');
      return saved ? (JSON.parse(saved) as CentralCat[]) : DEFAULT_CATS;
    } catch {
      return DEFAULT_CATS;
    }
  });
  const [careRecords, setCareRecords] = useState<CareRecord[]>(DEFAULT_CARE);
  const [pantry, setPantry] = useState<PantryItem[]>(DEFAULT_PANTRY);
  const [active3DId, setActive3DId] = useState<string>('clube-cats-best-litterwatch');
  const [pawPoints, setPawPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('boutique-central-paws');
      return saved ? Number(saved) || 340 : 340;
    } catch {
      return 340;
    }
  });
  const [lastSyncedMission, setLastSyncedMission] = useState<string>(
    '🙈 Use o banheirinho (Tapo C200 • 09:42)'
  );
  const gigiIframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('boutique-central-paws', String(pawPoints));
    } catch {
      // ignore
    }
  }, [pawPoints]);

  // Listen for real Paw Points earned inside Mundo da Gigi 3D!
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.data && ev.data.type === 'GIGI_PAWS_EARNED' && typeof ev.data.amount === 'number') {
        setPawPoints((p) => p + ev.data.amount);
        setLastSyncedMission(`🎮 ${ev.data.reason ?? 'Mundo da Gigi'} (+${ev.data.amount} Patas)`);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Add Cat mini-form state
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatBreed, setNewCatBreed] = useState('SRD');
  const [newCatAge, setNewCatAge] = useState('2 anos');

  useEffect(() => {
    try {
      localStorage.setItem('boutique-central-cats', JSON.stringify(cats));
    } catch {
      // ignore storage errors
    }
  }, [cats]);

  const featuredStoreProducts = useMemo(() => {
    const ids = [
      'clube-cats-best-litterwatch',
      'litterwatch-app-plus',
      'banheiro-fechado-stefanplast',
      'cats-best-original',
      'fonte-aqua-porcelain',
      'tiki-cat-grill-atum-caranguejo',
      'wanpy-creamy-renal',
      'banana-yeowww',
    ];
    return ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [products]);

  const active3DProduct = useMemo(
    () =>
      featuredStoreProducts.find((p) => p.id === active3DId) ??
      featuredStoreProducts[0] ??
      products[0],
    [featuredStoreProducts, active3DId, products]
  );

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCatName.trim();
    if (!cleanName) return;
    const nextCat: CentralCat = {
      id: `cat-${Date.now()}`,
      name: cleanName,
      breed: newCatBreed.trim() || 'SRD',
      ageLabel: newCatAge.trim() || '2 anos',
      weightKg: 4.1,
      litterVisitsToday: 2,
      waterDrinksToday: 5,
      mealsToday: 3,
      status: 'estavel',
      accent: cats.length % 2 === 0 ? '#F98121' : '#17B9CC',
    };
    setCats((prev) => [...prev, nextCat]);
    setNewCatName('');
    setShowAddCat(false);
  };

  const toggleCareDone = (id: string) => {
    setCareRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleRestockItem = (pantryItem: PantryItem) => {
    const product = products.find((p) => p.id === pantryItem.productId);
    if (product) {
      onAddToCart(product);
      setPantry((prev) =>
        prev.map((p) =>
          p.id === pantryItem.id ? { ...p, remainingPct: 100, estimatedDaysLeft: 30 } : p
        )
      );
    }
  };

  const handleExportFullDossier = () => {
    const lines = [
      'CENTRAL DO GATO — DOSSIÊ COMPLETO (BOUTIQUE DO GATO + LITTERWATCH)',
      '==================================================================',
      '',
      'GATOS MONITORADOS:',
      ...cats.map(
        (c) =>
          `- ${c.name} (${c.breed}, ${c.ageLabel}, ${c.weightKg.toFixed(1)} kg) | Caixa hoje: ${c.litterVisitsToday} visitas | Água hoje: ${c.waterDrinksToday} idas à fonte | Refeições: ${c.mealsToday}`
      ),
      '',
      'CARTEIRA DE SAÚDE & LEMBRETES:',
      ...careRecords.map(
        (r) => `- [${r.done ? 'OK' : 'PENDENTE'}] ${r.catName}: ${r.title} (${r.dueDate})`
      ),
      '',
      'ESTAÇÃO DE CÂMERAS CASEIRAS ATIVAS:',
      '- Zona 1 (LitterWatch): Caixa de Areia — 1,5 FPS local (Privacidade Edge)',
      '- Zona 2 (HydraWatch): Fonte Aqua Porcelain — ingestão hídrica',
      '- Zona 3 (NutriWatch): Comedouro — controle de apetite',
      '',
      'AVISO ÉTICO:',
      'Dados comportamentais gerados para apoio à observação do tutor e triagem veterinária.',
      'Não substitui consulta ou diagnóstico clínico.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dossie-central-boutique-do-gato.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: CentralModule; label: string; badge?: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Visão Geral', icon: Home },
    { id: 'cameras', label: 'Câmeras IA & ROI', badge: 'AO VIVO', icon: Camera },
    { id: 'gigi', label: 'Mundo da Gigi 3D', badge: 'JOGAR', icon: Gamepad2 },
    { id: 'health', label: 'Gatos & Saúde', icon: HeartPulse },
    { id: 'pantry', label: 'Despensa & Clube', badge: '2 BAIXOS', icon: Package },
    { id: 'store3d', label: 'Loja & Showroom 3D', icon: Box },
  ];

  const triggerRealToGameSync = (
    missionLabel: string,
    points: number,
    bridgeEvent: 'LITTERWATCH_VISIT' | 'HYDRAWATCH_DRINK'
  ) => {
    setPawPoints((p) => p + points);
    setLastSyncedMission(`${missionLabel} (+${points} Patas agora)`);
    gigiIframeRef.current?.contentWindow?.postMessage({ type: bridgeEvent }, '*');
  };

  const lowPantryCount = pantry.filter((p) => p.remainingPct <= 30).length;

  return (
    <div className="min-h-screen bg-[#070B10] text-white">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090D14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenUniverse}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F98121]/45 bg-[#F98121]/12 px-3 py-2 text-xs font-extrabold text-[#FFB878] transition-colors hover:bg-[#F98121] hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Portal Quântico</span>
            </button>

            <button
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white/85 transition-colors hover:border-[#F98121] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Vitrine 3D</span>
            </button>

            <div className="h-5 w-px bg-white/15" />

            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 overflow-hidden rounded-full border border-[#F98121]/60 bg-[#F4E6CE]">
                <img
                  src={BRAND_INFO.logoSealUrl}
                  alt="Boutique do Gato"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-tight text-white sm:text-base">
                  Central <span className="text-[#F98121]">Boutique do Gato</span>
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
                  Super-App Felino • Câmeras IA + Saúde + Loja 3D
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportFullDossier}
              className="hidden items-center gap-1.5 rounded-full border border-[#17B9CC]/40 bg-[#17B9CC]/10 px-3.5 py-2 text-xs font-bold text-[#5EEAD4] transition-colors hover:bg-[#0899AA] hover:text-white md:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Dossiê Vet</span>
            </button>

            <a
              href={`https://api.whatsapp.com/send?l=pt&phone=${BRAND_INFO.whatsappNumber}&text=${encodeURIComponent(
                'Olá! Estou usando a Central do Gato da Boutique do Gato e gostaria de falar com o Concierge.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white/85 transition-colors hover:border-[#0899AA] hover:text-white sm:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#5EEAD4]" />
              <span>Concierge</span>
            </a>

            <button
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 rounded-full bg-[#F98121] px-4 py-2 text-xs font-extrabold text-white shadow-[0_8px_24px_rgba(249,129,33,0.35)] transition-all hover:bg-[#FFA252]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Sacola</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#090C10]/85 px-1.5 text-[11px] font-extrabold text-[#FFB878]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Super-App Shell */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Persistent Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-24 space-y-4">
            <nav className="flex gap-2 overflow-x-auto rounded-[24px] border border-white/10 bg-[#0D131D] p-2 lg:flex-col lg:overflow-visible">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                const badgeText =
                  item.id === 'pantry'
                    ? lowPantryCount > 0
                      ? `${lowPantryCount} ${lowPantryCount === 1 ? 'BAIXO' : 'BAIXOS'}`
                      : undefined
                    : item.badge;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveModule(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-xs font-bold transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#F98121] to-[#E66B12] text-white shadow-[0_8px_22px_rgba(249,129,33,0.3)]'
                        : 'text-white/75 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 whitespace-nowrap">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {badgeText && (
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                          active
                            ? 'bg-[#090C10]/30 text-white'
                            : 'bg-[#17B9CC]/20 text-[#5EEAD4]'
                        }`}
                      >
                        {badgeText}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Connected Home Cameras Status Widget */}
            <div className="hidden rounded-[24px] border border-white/10 bg-[#0D131D] p-4 lg:block">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#5EEAD4]">
                  Estações Wi-Fi
                </span>
                <Wifi className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              <div className="mt-3 space-y-2.5 text-xs">
                {[
                  { name: 'Tapo C200 • Caixa', sub: 'LitterWatch • 1,5 FPS', ok: true },
                  { name: 'Intelbras iM3 • Fonte', sub: 'HydraWatch • 1,0 FPS', ok: true },
                  { name: 'Celular Antigo • Pote', sub: 'NutriWatch • Local', ok: true },
                ].map((cam) => (
                  <div
                    key={cam.name}
                    className="flex items-center justify-between rounded-xl border border-white/8 bg-[#080C12] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">{cam.name}</p>
                      <p className="text-[10px] text-white/55">{cam.sub}</p>
                    </div>
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Content Workspace */}
        <main className="lg:col-span-9">
          {/* ==============================================================
              MODULE 1: OVERVIEW (COMMAND CENTER HOME)
          ============================================================== */}
          {activeModule === 'overview' && (
            <motion.div
              key="mod-overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Welcome Hero Banner */}
              <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-gradient-to-br from-[#121D2D] via-[#0D141F] to-[#0B1018] p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#F98121]/15 blur-[90px]" />
                <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#17B9CC]/40 bg-[#17B9CC]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#5EEAD4]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Tudo dos seus gatos em um só lugar</span>
                    </span>
                    <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-4xl">
                      Central de Bem-Estar Felino
                    </h1>
                    <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
                      Suas câmeras caseiras monitoram <strong className="text-white">caixa de areia</strong>,{' '}
                      <strong className="text-[#5EEAD4]">fonte de água</strong> e{' '}
                      <strong className="text-[#FFB878]">comedouro</strong> a 1,5 FPS com privacidade local —
                      conectadas à carteira de vacinas, despensa automática e loja 3D da Boutique do Gato.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => setActiveModule('cameras')}
                      className="inline-flex items-center gap-2 rounded-full bg-[#F98121] px-5 py-3 text-xs font-extrabold text-white shadow-[0_10px_24px_rgba(249,129,33,0.35)] hover:bg-[#FFA252]"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Abrir Câmeras & ROI</span>
                    </button>
                    <button
                      onClick={() => setActiveModule('gigi')}
                      className="inline-flex items-center gap-2 rounded-full border border-[#17B9CC]/50 bg-[#17B9CC]/15 px-5 py-3 text-xs font-extrabold text-[#5EEAD4] hover:bg-[#0899AA] hover:text-white"
                    >
                      <Gamepad2 className="h-4 w-4" />
                      <span>Mundo da Gigi 3D</span>
                    </button>
                    <button
                      onClick={() => setActiveModule('store3d')}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs font-extrabold text-white/85 hover:bg-white/15"
                    >
                      <Box className="h-4 w-4 text-[#FFB878]" />
                      <span>Showroom 3D</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Multi-Zone AI Stations (Caixa + Fonte + Comedouro) */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    icon: Activity,
                    title: 'LitterWatch • Caixa de Areia',
                    metric: `${cats.reduce((a, c) => a + c.litterVisitsToday, 0)} visitas hoje`,
                    sub: 'Tapo C200 • ROI ativa • 0 ruídos falsos',
                    color: 'text-[#FFB878] border-[#F98121]/30',
                    action: () => setActiveModule('cameras'),
                    cta: 'Ver câmera e ROI',
                  },
                  {
                    icon: Droplets,
                    title: 'HydraWatch • Fonte Aqua Porcelain',
                    metric: `${cats.reduce((a, c) => a + c.waterDrinksToday, 0)} idas à água`,
                    sub: 'Intelbras iM3 • Luna abaixo da meta (-20%)',
                    color: 'text-[#5EEAD4] border-[#17B9CC]/30',
                    action: () => setActiveModule('health'),
                    cta: 'Checar hidratação',
                  },
                  {
                    icon: Utensils,
                    title: 'NutriWatch • Comedouro',
                    metric: `${cats.reduce((a, c) => a + c.mealsToday, 0)} refeições hoje`,
                    sub: `Celular Antigo • Apetite normal em ${cats.length} ${
                      cats.length === 1 ? 'gato' : 'gatos'
                    }`,
                    color: 'text-emerald-300 border-emerald-400/30',
                    action: () => setActiveModule('pantry'),
                    cta: 'Ver despensa',
                  },
                ].map((station) => {
                  const Icon = station.icon;
                  return (
                    <div
                      key={station.title}
                      className={`flex flex-col justify-between rounded-[24px] border bg-[#0D131D] p-5 ${station.color}`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/8">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            Online
                          </span>
                        </div>
                        <p className="mt-4 text-xs font-bold text-white/75">{station.title}</p>
                        <p className="mt-1 font-display text-2xl font-bold text-white">
                          {station.metric}
                        </p>
                        <p className="mt-1 text-[11px] text-white/60">{station.sub}</p>
                      </div>
                      <button
                        onClick={station.action}
                        className="mt-4 self-start text-xs font-extrabold underline underline-offset-4 hover:text-white"
                      >
                        {station.cta} →
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Lower 2-Column Split: Cats Pulse + Alerts & Quick Restock */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* Cats Summary */}
                <div className="rounded-[26px] border border-white/10 bg-[#0D131D] p-6 xl:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-white">
                      Seus Gatos Agora ({cats.length})
                    </h2>
                    <button
                      onClick={() => setActiveModule('health')}
                      className="text-xs font-bold text-[#5EEAD4] hover:underline"
                    >
                      Gerenciar perfis & vacinas →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {cats.map((cat) => (
                      <div
                        key={cat.id}
                        className="rounded-2xl border border-white/10 bg-[#080C12] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-display text-lg font-bold text-white">{cat.name}</p>
                            <p className="text-[11px] text-white/60">
                              {cat.breed} • {cat.ageLabel}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                              cat.status === 'atencao'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {cat.status === 'atencao' ? 'Beber + Água' : 'Estável'}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                          <div className="rounded-xl bg-white/[0.04] p-2">
                            <p className="text-white/50">Caixa</p>
                            <p className="mt-0.5 font-extrabold text-white">
                              {cat.litterVisitsToday}x
                            </p>
                          </div>
                          <div className="rounded-xl bg-white/[0.04] p-2">
                            <p className="text-white/50">Água</p>
                            <p className="mt-0.5 font-extrabold text-[#5EEAD4]">
                              {cat.waterDrinksToday}x
                            </p>
                          </div>
                          <div className="rounded-xl bg-white/[0.04] p-2">
                            <p className="text-white/50">Peso</p>
                            <p className="mt-0.5 font-extrabold text-[#FFB878]">
                              {cat.weightKg.toFixed(1)}kg
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Smart Action Feed (Alerts + Restock) */}
                <div className="rounded-[26px] border border-white/10 bg-[#0D131D] p-6 xl:col-span-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                      <Bell className="h-4 w-4 text-[#F98121]" />
                      <span>Ações Inteligentes</span>
                    </h2>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                        <div>
                          <p className="font-bold text-amber-200">
                            Luna bebeu 20% menos água hoje
                          </p>
                          <p className="mt-1 text-white/75">
                            Sugestão do Concierge: oferecer sachê úmido Tiki Cat ou Wanpy Renal para
                            reforçar hidratação.
                          </p>
                        </div>
                      </div>
                    </div>

                    {pantry.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080C12] p-3.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-white">{item.label}</p>
                          <p className="text-[11px] text-[#FFB878]">
                            Restam ~{item.estimatedDaysLeft} dias ({item.remainingPct}%)
                          </p>
                        </div>
                        <button
                          onClick={() => handleRestockItem(item)}
                          className="shrink-0 rounded-full bg-[#F98121] px-3.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#FFA252]"
                        >
                          Repor PIX
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ==============================================================
              MODULE 2: LIVE CAMERAS AI & ROI (EMBEDDED LITTERWATCH ENGINE)
          ============================================================== */}
          {activeModule === 'cameras' && (
            <motion.div
              key="mod-cameras"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-[28px] border border-white/10"
            >
              <LitterWatchSection
                products={products}
                onAddToCart={onAddToCart}
                onAddKit={onAddKit}
              />
            </motion.div>
          )}

          {/* ==============================================================
              MODULE 2.5: MUNDO DA GIGI 3D (TAMAGOTCHI REAL BRIDGE)
          ============================================================== */}
          {activeModule === 'gigi' && (
            <motion.div
              key="mod-gigi"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Top Digital Twin Header & Live Paw Points */}
              <div className="rounded-[28px] border border-[#17B9CC]/35 bg-gradient-to-br from-[#121D2E] via-[#0D141F] to-[#0B1018] p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#F98121]/45 bg-[#F98121]/15 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FFB878]">
                      <Trophy className="h-3.5 w-3.5" />
                      <span>Tamagotchi Real • Câmera Caseira → Mundo 3D</span>
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                      Mundo da Gigi 3D — Gêmeo Digital Interativo
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/75">
                      Cada evento real captado pela câmera da sua casa (caixa de areia, fonte de
                      água e comedouro) completa missões no mundo 3D da <strong className="text-white">Gigi, Valentina e Dexter</strong> e gera{' '}
                      <strong className="text-[#5EEAD4]">Patas de Cashback</strong> para trocar por produtos na Boutique do Gato.
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="rounded-2xl border border-[#F98121]/40 bg-[#080C12] px-4 py-3 text-right">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/55">
                        Saldo de Patas
                      </p>
                      <p className="font-display text-2xl font-extrabold text-[#FFB878]">
                        {pawPoints} 🐾
                      </p>
                      <p className="text-[10px] text-emerald-400">
                        ≈ R$ {(pawPoints / 20).toFixed(2).replace('.', ',')} de desconto
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Camera -> Game Mission Sync Bar */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080C12]/90 px-4 py-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    <span className="font-bold text-white/70">Última sincronia real:</span>
                    <span className="font-mono text-[#5EEAD4]">{lastSyncedMission}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        triggerRealToGameSync(
                          '🙈 Missão "Use o banheirinho" (LitterWatch)',
                          15,
                          'LITTERWATCH_VISIT'
                        )
                      }
                      className="rounded-full bg-[#F98121] px-3.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#FFA252]"
                    >
                      Simular Visita Real (+15 🐾)
                    </button>
                    <button
                      onClick={() =>
                        triggerRealToGameSync(
                          '💧 Meta de Hidratação (HydraWatch)',
                          10,
                          'HYDRAWATCH_DRINK'
                        )
                      }
                      className="rounded-full border border-[#17B9CC]/50 bg-[#17B9CC]/15 px-3.5 py-1.5 text-[11px] font-extrabold text-[#5EEAD4] hover:bg-[#0899AA] hover:text-white"
                    >
                      Simular Água (+10 🐾)
                    </button>
                  </div>
                </div>
              </div>

              {/* Embedded Live Mundo da Gigi 3D World */}
              <div className="overflow-hidden rounded-[28px] border border-white/15 bg-[#0D131D] shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Gamepad2 className="h-4 w-4 text-[#F98121]" />
                    <span>Mundo da Gigi 3D (Ao Vivo)</span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-[#5EEAD4]">
                      mhaurinho/mundo-da-gigi
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href="https://github.com/mhaurinho/mundo-da-gigi"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-white/80 hover:border-white/35 hover:text-white"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href="https://mundo-da-gigi.vercel.app/"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0899AA] px-3.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#17B9CC]"
                    >
                      <span>Abrir em Tela Cheia</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="relative h-[640px] w-full bg-[#060A0F]">
                  {gigiEmbeddedActive ? (
                    <iframe
                      ref={gigiIframeRef}
                      src="https://mundo-da-gigi.vercel.app/"
                      title="Mundo da Gigi 3D — Boutique do Gato"
                      className="h-full w-full border-0"
                      allow="autoplay; fullscreen"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#17283D_0%,#070B12_78%)] px-6 text-center">
                      <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl border border-[#F98121]/45 bg-[#F98121]/15 text-3xl shadow-[0_0_40px_rgba(249,129,33,0.3)]">
                        🐾
                      </span>
                      <h3 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
                        Mundo da Gigi 3D pronto para jogar!
                      </h3>
                      <p className="mt-2 max-w-md text-xs leading-relaxed text-white/75 sm:text-sm">
                        Explore a Boutique do Gato em 3D com Gigi, Valentina e Dexter, complete as
                        missões e sincronize suas Patas com a Central.
                      </p>
                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                          onClick={() => setGigiEmbeddedActive(true)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#F98121] px-6 py-3 text-xs font-extrabold text-white shadow-[0_10px_28px_rgba(249,129,33,0.4)] hover:bg-[#FFA252]"
                        >
                          <Gamepad2 className="h-4 w-4" />
                          <span>▶ Carregar Jogo Aqui na Central</span>
                        </button>
                        <a
                          href="https://mundo-da-gigi.vercel.app/"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-[#17B9CC]/50 bg-[#17B9CC]/15 px-5 py-3 text-xs font-extrabold text-[#5EEAD4] hover:bg-[#0899AA] hover:text-white"
                        >
                          <span>Abrir em Tela Cheia</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==============================================================
              MODULE 3: CATS, VACCINES & CLINICAL DOSSIER
          ============================================================== */}
          {activeModule === 'health' && (
            <motion.div
              key="mod-health"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-white/10 bg-[#0D131D] p-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Meus Gatos, Vacinas & Prontuário
                  </h2>
                  <p className="mt-1 text-xs text-white/70">
                    Centralize vacinas, vermífugos, exames e exporte o dossiê completo com dados das
                    câmeras para o seu médico-veterinário.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => setShowAddCat((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0899AA] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#17B9CC]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Cadastrar Gato</span>
                  </button>
                  <button
                    onClick={handleExportFullDossier}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F98121] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#FFA252]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Exportar Dossiê Vet</span>
                  </button>
                </div>
              </div>

              {showAddCat && (
                <form
                  onSubmit={handleAddCat}
                  className="grid grid-cols-1 gap-3 rounded-[24px] border border-[#17B9CC]/40 bg-[#0D131D] p-5 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Nome do gato (ex.: Chico)"
                    className="rounded-xl border border-white/15 bg-[#080C12] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#17B9CC]"
                  />
                  <input
                    type="text"
                    value={newCatBreed}
                    onChange={(e) => setNewCatBreed(e.target.value)}
                    placeholder="Raça / Pelagem"
                    className="rounded-xl border border-white/15 bg-[#080C12] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#17B9CC]"
                  />
                  <input
                    type="text"
                    value={newCatAge}
                    onChange={(e) => setNewCatAge(e.target.value)}
                    placeholder="Idade (ex.: 3 anos)"
                    className="rounded-xl border border-white/15 bg-[#080C12] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#17B9CC]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#F98121] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#FFA252]"
                  >
                    Salvar na Central
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {cats.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-[24px] border border-white/10 bg-[#0D131D] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: cat.accent }}
                      />
                      <span className="font-mono text-xs text-[#5EEAD4]">
                        {cat.weightKg.toFixed(1)} kg
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-white">{cat.name}</h3>
                    <p className="text-xs text-white/60">
                      {cat.breed} • {cat.ageLabel}
                    </p>
                    <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs text-white/80">
                      <p>Caixa de areia hoje: <strong>{cat.litterVisitsToday} visitas</strong></p>
                      <p>Hidratação na fonte: <strong>{cat.waterDrinksToday} registros</strong></p>
                      <p>Alimentação no pote: <strong>{cat.mealsToday} refeições</strong></p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Care & Vaccines Checklist */}
              <div className="rounded-[26px] border border-white/10 bg-[#0D131D] p-6">
                <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Syringe className="h-5 w-5 text-[#17B9CC]" />
                  <span>Carteira de Vacinas, Vermífugos & Exames</span>
                </h3>
                <div className="space-y-3">
                  {careRecords.map((rec) => (
                    <button
                      key={rec.id}
                      onClick={() => toggleCareDone(rec.id)}
                      className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                        rec.done
                          ? 'border-emerald-500/30 bg-emerald-500/10'
                          : 'border-white/10 bg-[#080C12] hover:border-[#17B9CC]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2
                          className={`h-5 w-5 shrink-0 ${
                            rec.done ? 'text-emerald-400' : 'text-white/25'
                          }`}
                        />
                        <div>
                          <p
                            className={`text-xs font-bold ${
                              rec.done ? 'text-white/60 line-through' : 'text-white'
                            }`}
                          >
                            {rec.title}
                          </p>
                          <p className="text-[11px] text-white/55">{rec.catName}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-[11px] font-bold text-[#5EEAD4]">
                        <Calendar className="h-3 w-3" />
                        <span>{rec.dueDate}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 text-[11px] text-white/55">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>
                    Monitoramento comportamental para apoio ao tutor. Não substitui acompanhamento
                    veterinário.
                  </span>
                </p>
              </div>
            </motion.div>
          )}

          {/* ==============================================================
              MODULE 4: SMART PANTRY & AUTOMATIC REPLENISHMENT
          ============================================================== */}
          {activeModule === 'pantry' && (
            <motion.div
              key="mod-pantry"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="rounded-[26px] border border-white/10 bg-[#0D131D] p-6">
                <h2 className="font-display text-2xl font-bold text-white">
                  Despensa Inteligente & Reposição Boutique
                </h2>
                <p className="mt-1 text-xs text-white/70">
                  Integrada às contagens das suas câmeras: saiba exatamente quando a areia, os
                  sachês e o eliminador estão acabando e reponha com 5% OFF no PIX em 1 clique.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {pantry.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  const low = item.remainingPct <= 30;
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between rounded-[24px] border bg-[#0D131D] p-5 ${
                        low ? 'border-[#F98121]/50' : 'border-white/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-display text-lg font-bold text-white">
                              {item.label}
                            </p>
                            <p className="mt-1 text-xs text-white/60">{item.consumptionNote}</p>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 font-mono text-xs font-extrabold ${
                              low
                                ? 'bg-[#F98121]/20 text-[#FFB878]'
                                : 'bg-[#17B9CC]/20 text-[#5EEAD4]'
                            }`}
                          >
                            {item.remainingPct}%
                          </span>
                        </div>

                        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            style={{ width: `${item.remainingPct}%` }}
                            className={`h-full rounded-full transition-all duration-500 ${
                              low
                                ? 'bg-gradient-to-r from-[#F98121] to-amber-300'
                                : 'bg-gradient-to-r from-[#0899AA] to-[#17B9CC]'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3">
                        <span className="text-xs text-white/70">
                          Previsão: <strong className="text-white">~{item.estimatedDaysLeft} dias</strong>
                        </span>
                        {prod && (
                          <button
                            onClick={() => handleRestockItem(item)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F98121] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#FFA252]"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>
                              Repor (R$ {(prod.price * 0.95).toFixed(2).replace('.', ',')} PIX)
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ==============================================================
              MODULE 5: INTEGRATED 3D SHOWROOM & BOUTIQUE STORE
          ============================================================== */}
          {activeModule === 'store3d' && (
            <motion.div
              key="mod-store3d"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Embedded 3D Showroom Stage */}
                <div className="overflow-hidden rounded-[28px] border border-white/12 bg-[#0D131D] lg:col-span-7">
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#5EEAD4]">
                        Showroom 3D Integrado
                      </p>
                      <h3 className="truncate font-display text-lg font-bold text-white">
                        {active3DProduct.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => onAddToCart(active3DProduct)}
                      className="shrink-0 whitespace-nowrap rounded-full bg-[#F98121] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#FFA252]"
                    >
                      + Sacola (R$ {active3DProduct.price.toFixed(2).replace('.', ',')})
                    </button>
                  </div>
                  <div className="h-[360px] w-full">
                    <WebGLErrorBoundary>
                      <ProductShowroom3D
                        modelType={active3DProduct.model3D}
                        accentColor={active3DProduct.accentColor}
                      />
                    </WebGLErrorBoundary>
                  </div>
                </div>

                {/* Curated Quick Store List */}
                <div className="rounded-[28px] border border-white/12 bg-[#0D131D] p-5 lg:col-span-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-white">
                      Catálogo Boutique 3D
                    </h3>
                    <button
                      onClick={onBackToStore}
                      className="text-xs font-bold text-[#5EEAD4] hover:underline"
                    >
                      Abrir loja completa →
                    </button>
                  </div>

                  <div className="max-h-[345px] space-y-2.5 overflow-y-auto pr-1">
                    {featuredStoreProducts.map((prod) => {
                      const active = prod.id === active3DProduct.id;
                      return (
                        <div
                          key={prod.id}
                          onClick={() => setActive3DId(prod.id)}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 transition-all ${
                            active
                              ? 'border-[#F98121] bg-[#F98121]/12'
                              : 'border-white/8 bg-[#080C12] hover:border-white/25'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-white">{prod.name}</p>
                              <p className="text-[11px] font-extrabold text-[#FFB878]">
                                R$ {prod.price.toFixed(2).replace('.', ',')}
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenProductModal(prod);
                              }}
                              className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold text-white/80 hover:border-white/40"
                            >
                              Detalhes
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(prod);
                              }}
                              className="rounded-full bg-[#0899AA] px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-[#17B9CC]"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
};
