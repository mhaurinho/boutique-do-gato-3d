import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Box,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Film,
  Lock,
  MessageCircle,
  Moon,
  Move,
  PackageCheck,
  Pause,
  Play,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Video,
  VideoOff,
  Waves,
  Wifi,
  Zap,
} from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { BLENDER_DEMO_SEQUENCE, BLENDER_MODEL_METRICS } from '../data/blenderDemoFrames';
import { Product } from '../types';
import { ProductShowroom3D } from './three/ProductShowroom3D';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

interface LitterWatchSectionProps {
  products: Product[];
  onAddToCart: (product: Product, variant?: string) => void;
  onAddKit: (items: Product[]) => void;
}

type WatchTab = 'live' | 'connect' | 'plans';
type BoxMode = 'open_roi' | 'closed_doorway';
type StageView = 'blender' | 'vision' | 'webcam' | '3d';
type CameraBrandId = 'tapo' | 'intelbras' | 'ezviz' | 'smartphone';
type FsmStage =
  | 'AGUARDANDO'
  | 'CONFIRMANDO_ENTRADA_1_2'
  | 'CONFIRMANDO_ENTRADA_2_2'
  | 'DENTRO_DA_CAIXA'
  | 'CONFIRMANDO_SAIDA_1_2'
  | 'VISITA_CONFIRMADA'
  | 'RUIDO_IGNORADO';

interface RoiNorm {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface CatProfile {
  id: 'milo' | 'luna';
  name: string;
  breed: string;
  reidMatch: number;
  baselineVisits: number;
  baselineDurationS: number;
  weeklyVisits: { day: string; count: number }[];
}

interface RecordedVisit {
  id: string;
  catId: 'milo' | 'luna';
  catName: string;
  timeLabel: string;
  durationS: number;
  confidence: number;
  cameraLabel: string;
  lightingMode: 'day' | 'ir_night';
  isAnomaly?: boolean;
  note: string;
}

const CAMERA_BRANDS: {
  id: CameraBrandId;
  label: string;
  models: string;
  rtspTemplate: (ip: string) => string;
  tip: string;
}[] = [
  {
    id: 'tapo',
    label: 'TP-Link Tapo',
    models: 'C100, C200, C210, C225',
    rtspTemplate: (ip) => `rtsp://usuario:senha@${ip}:554/stream2`,
    tip: 'Ative "Conta da Câmera" no app Tapo em Configurações Avançadas. O /stream2 (360p) economiza Wi-Fi e é perfeito para IA a 1,5 FPS.',
  },
  {
    id: 'intelbras',
    label: 'Intelbras',
    models: 'iM3, iM4, iMC, Mibo Cam',
    rtspTemplate: (ip) => `rtsp://admin:chave@${ip}:554/cam/realmonitor?channel=1&subtype=1`,
    tip: 'Use a chave de acesso da etiqueta da câmera e subtype=1 (substream leve) para rodar no celular antigo ou PC sem pesar a rede.',
  },
  {
    id: 'ezviz',
    label: 'Xiaomi / Ezviz / ONVIF',
    models: 'C6N, Mi 360, genéricas ONVIF',
    rtspTemplate: (ip) => `rtsp://admin:codigo@${ip}:554/h264_stream`,
    tip: 'Qualquer câmera Wi-Fi compatível com RTSP ou ONVIF é descoberta automaticamente na mesma rede local pelo app.',
  },
  {
    id: 'smartphone',
    label: 'Celular Antigo',
    models: 'Qualquer Android ou iPhone na tomada',
    rtspTemplate: () => 'on-device://camera-traseira (ONNX Local)',
    tip: 'Sem comprar câmera nenhuma! Abra o LitterWatch no celular antigo em um suporte apontado para a caixa e rode a IA 100% no próprio aparelho.',
  },
];

const INITIAL_CATS: CatProfile[] = [
  {
    id: 'milo',
    name: 'Milo',
    breed: 'SRD Laranja • 4 anos',
    reidMatch: 98.4,
    baselineVisits: 3.1,
    baselineDurationS: 74,
    weeklyVisits: [
      { day: 'Seg', count: 3 },
      { day: 'Ter', count: 3 },
      { day: 'Qua', count: 4 },
      { day: 'Qui', count: 3 },
      { day: 'Sex', count: 3 },
      { day: 'Sáb', count: 3 },
      { day: 'Hoje', count: 3 },
    ],
  },
  {
    id: 'luna',
    name: 'Luna',
    breed: 'Siamês Seal Point • 7 anos',
    reidMatch: 97.9,
    baselineVisits: 2.9,
    baselineDurationS: 62,
    weeklyVisits: [
      { day: 'Seg', count: 3 },
      { day: 'Ter', count: 2 },
      { day: 'Qua', count: 3 },
      { day: 'Qui', count: 3 },
      { day: 'Sex', count: 3 },
      { day: 'Sáb', count: 3 },
      { day: 'Hoje', count: 2 },
    ],
  },
];

const INITIAL_VISITS: RecordedVisit[] = [
  {
    id: 'v-103',
    catId: 'milo',
    catName: 'Milo',
    timeLabel: '09:42',
    durationS: 68,
    confidence: 0.96,
    cameraLabel: 'Tapo C200 • Lavanderia',
    lightingMode: 'day',
    note: 'Visita regular confirmada dentro da ROI (1,5 FPS)',
  },
  {
    id: 'v-102',
    catId: 'luna',
    catName: 'Luna',
    timeLabel: '07:18',
    durationS: 59,
    confidence: 0.95,
    cameraLabel: 'Tapo C200 • Lavanderia',
    lightingMode: 'ir_night',
    note: 'Visita regular detectada em Visão Noturna IR',
  },
  {
    id: 'v-101',
    catId: 'milo',
    catName: 'Milo',
    timeLabel: '04:05',
    durationS: 81,
    confidence: 0.94,
    cameraLabel: 'Tapo C200 • Lavanderia',
    lightingMode: 'ir_night',
    note: 'Visita noturna dentro do padrão individual',
  },
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const LitterWatchSection: React.FC<LitterWatchSectionProps> = ({
  products,
  onAddToCart,
  onAddKit,
}) => {
  const [activeTab, setActiveTab] = useState<WatchTab>('live');
  const [stageView, setStageView] = useState<StageView>('blender');
  const [boxMode, setBoxMode] = useState<BoxMode>('open_roi');
  const [nightIR, setNightIR] = useState(false);

  // Real Blender + YOLO26n Demo Player state
  const [blenderIdx, setBlenderIdx] = useState(2); // Start on real test frame litterwatch_022 (cat inside box!)
  const [blenderPlaying, setBlenderPlaying] = useState(false);
  const [showRawYoloPred, setShowRawYoloPred] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const blenderFsmRef = useRef({ dentro: false, presencas: 0, ausencias: 0 });

  // Interactive ROI editor state (normalized 0..1 coordinates)
  const [roi, setRoi] = useState<RoiNorm>({ x1: 0.21, y1: 0.41, x2: 0.79, y2: 0.85 });
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    type: 'move' | 'resize';
    startX: number;
    startY: number;
    initial: RoiNorm;
  } | null>(null);

  // Live Browser Webcam state
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [webcamStatus, setWebcamStatus] = useState<'idle' | 'active' | 'error'>('idle');
  const [webcamError, setWebcamError] = useState<string | null>(null);

  // RTSP Setup Wizard state
  const [selectedBrand, setSelectedBrand] = useState<CameraBrandId>('tapo');
  const [cameraIp, setCameraIp] = useState('192.168.1.50');
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Multi-cat telemetry & simulation state
  const [cats, setCats] = useState<CatProfile[]>(INITIAL_CATS);
  const [selectedCatId, setSelectedCatId] = useState<'milo' | 'luna'>('milo');
  const [visits, setVisits] = useState<RecordedVisit[]>(INITIAL_VISITS);
  const [litterVisitsCount, setLitterVisitsCount] = useState(44);
  const litterThreshold = 50;

  const [fsmStage, setFsmStage] = useState<FsmStage>('CONFIRMANDO_ENTRADA_1_2');
  const [isSimulating, setIsSimulating] = useState(false);
  const [liveConfidence, setLiveConfidence] = useState(0);
  const [ignoredNoiseCount, setIgnoredNoiseCount] = useState(1);
  const timersRef = useRef<number[]>([]);

  const selectedCat = useMemo(
    () => cats.find((c) => c.id === selectedCatId) ?? cats[0],
    [cats, selectedCatId]
  );

  const brandConfig = useMemo(
    () => CAMERA_BRANDS.find((b) => b.id === selectedBrand) ?? CAMERA_BRANDS[0],
    [selectedBrand]
  );

  const clubeProduct = useMemo(
    () => products.find((p) => p.id === 'clube-cats-best-litterwatch'),
    [products]
  );
  const appPlusProduct = useMemo(
    () => products.find((p) => p.id === 'litterwatch-app-plus'),
    [products]
  );
  const catsBestProduct = useMemo(
    () => products.find((p) => p.id === 'cats-best-original'),
    [products]
  );
  const hydrationKitProducts = useMemo(
    () =>
      ['fonte-aqua-porcelain', 'tiki-cat-grill-atum-caranguejo', 'wanpy-creamy-renal']
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [products]
  );

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWebcamStatus('idle');
  };

  const startWebcam = async () => {
    setWebcamError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setWebcamStatus('error');
      setWebcamError('Seu navegador não suporta acesso direto à câmera (getUserMedia).');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setWebcamStatus('active');
    } catch {
      setWebcamStatus('error');
      setWebcamError(
        'Permissão de câmera não concedida ou nenhuma webcam disponível neste aparelho. Você ainda pode testar o Editor de ROI no Simulador.'
      );
    }
  };

  useEffect(() => {
    if (stageView === 'webcam' && activeTab === 'live') {
      void startWebcam();
    } else {
      stopWebcam();
    }
  }, [stageView, activeTab]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      stopWebcam();
    };
  }, []);

  // Advance real Blender + YOLO26n playback at ~1.5 FPS when playing
  const currentBlenderFrame = BLENDER_DEMO_SEQUENCE[blenderIdx] ?? BLENDER_DEMO_SEQUENCE[0];

  const evaluateBlenderStep = (idx: number) => {
    const frame = BLENDER_DEMO_SEQUENCE[idx];
    if (!frame) return;
    const presente = frame.estado === 'dentro';
    const st = blenderFsmRef.current;

    if (presente) {
      st.presencas += 1;
      st.ausencias = 0;
      if (!st.dentro && st.presencas === 1) {
        setFsmStage('CONFIRMANDO_ENTRADA_1_2');
      } else if (!st.dentro && st.presencas >= 2) {
        st.dentro = true;
        setFsmStage('CONFIRMANDO_ENTRADA_2_2');
      } else {
        setFsmStage('DENTRO_DA_CAIXA');
      }
    } else {
      const wasPendingSingle = !st.dentro && st.presencas === 1;
      st.ausencias += 1;
      st.presencas = 0;

      if (wasPendingSingle) {
        setFsmStage('RUIDO_IGNORADO');
        setIgnoredNoiseCount((n) => n + 1);
      } else if (st.dentro && st.ausencias === 1) {
        setFsmStage('CONFIRMANDO_SAIDA_1_2');
      } else if (st.dentro && st.ausencias >= 2) {
        st.dentro = false;
        setFsmStage('VISITA_CONFIRMADA');
        const now = new Date();
        const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`;
        setCats((prev) =>
          prev.map((c) => {
            if (c.id !== selectedCatId) return c;
            const updated = [...c.weeklyVisits];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              count: updated[updated.length - 1].count + 1,
            };
            return { ...c, weeklyVisits: updated };
          })
        );
        setVisits((prev) => [
          {
            id: `v-bl-${Date.now()}`,
            catId: selectedCatId,
            catName: selectedCatId === 'milo' ? 'Milo' : 'Luna',
            timeLabel,
            durationS: 64,
            confidence: 0.94,
            cameraLabel: `Blender 3.6 • YOLO26n`,
            lightingMode: 'day',
            note: `Visita confirmada na demo real Blender (${frame.file})`,
          },
          ...prev.slice(0, 7),
        ]);
        setLitterVisitsCount((v) => v + 1);
      } else {
        setFsmStage('AGUARDANDO');
      }
    }
  };

  useEffect(() => {
    if (!blenderPlaying || stageView !== 'blender' || activeTab !== 'live') return;
    const id = window.setInterval(() => {
      setBlenderIdx((prev) => {
        const next = (prev + 1) % BLENDER_DEMO_SEQUENCE.length;
        if (next === 0) {
          blenderFsmRef.current = { dentro: false, presencas: 0, ausencias: 0 };
        }
        evaluateBlenderStep(next);
        return next;
      });
    }, 950);
    return () => window.clearInterval(id);
  }, [blenderPlaying, stageView, activeTab, selectedCatId]);

  const handleToggleBlenderPlay = () => {
    if (!blenderPlaying) {
      blenderFsmRef.current = { dentro: false, presencas: 0, ausencias: 0 };
      setBlenderIdx(0);
      setFsmStage('AGUARDANDO');
      setBlenderPlaying(true);
    } else {
      setBlenderPlaying(false);
    }
  };

  const handleStepBlender = (delta: number) => {
    setBlenderPlaying(false);
    const next = (blenderIdx + delta + BLENDER_DEMO_SEQUENCE.length) % BLENDER_DEMO_SEQUENCE.length;
    setBlenderIdx(next);
    evaluateBlenderStep(next);
  };

  // ROI Drag / Resize Handlers
  const handleRoiPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    type: 'move' | 'resize'
  ) => {
    e.stopPropagation();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      initial: { ...roi },
    };
  };

  const handleRoiPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !stageContainerRef.current) return;
    const rect = stageContainerRef.current.getBoundingClientRect();
    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    const init = dragRef.current.initial;

    if (dragRef.current.type === 'move') {
      const w = init.x2 - init.x1;
      const h = init.y2 - init.y1;
      const nx1 = clamp(init.x1 + dx, 0.04, 0.96 - w);
      const ny1 = clamp(init.y1 + dy, 0.12, 0.94 - h);
      setRoi({ x1: nx1, y1: ny1, x2: nx1 + w, y2: ny1 + h });
    } else {
      const nx2 = clamp(init.x2 + dx, init.x1 + 0.16, 0.96);
      const ny2 = clamp(init.y2 + dy, init.y1 + 0.16, 0.94);
      setRoi({ ...init, x2: nx2, y2: ny2 });
    }
  };

  const handleRoiPointerUp = () => {
    dragRef.current = null;
  };

  const roiCsv = `${roi.x1.toFixed(2)},${roi.y1.toFixed(2)},${roi.x2.toFixed(2)},${roi.y2.toFixed(2)}`;
  const rtspUrl = brandConfig.rtspTemplate(cameraIp || '192.168.1.50');
  const cliCommand =
    selectedBrand === 'smartphone'
      ? `python litterwatch/edge/agent.py --source 0 --fps 1.5 --roi ${roiCsv} --mode ${boxMode}`
      : `python litterwatch/edge/agent.py --source "${rtspUrl}" --brand "${brandConfig.label}" --fps 1.5 --roi ${roiCsv} --mode ${boxMode}`;

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const clearSimTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scheduleStep = (delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  };

  const todayCount = selectedCat.weeklyVisits[selectedCat.weeklyVisits.length - 1]?.count ?? 0;
  const hasUrinaryAlert = todayCount >= 6;
  const litterPct = Math.min(100, Math.round((litterVisitsCount / litterThreshold) * 100));

  const catVisits = useMemo(
    () => visits.filter((v) => v.catId === selectedCat.id),
    [visits, selectedCat.id]
  );

  const avgDurationDisplay = useMemo(() => {
    if (catVisits.length === 0) return selectedCat.baselineDurationS;
    return Math.round(catVisits.reduce((acc, v) => acc + v.durationS, 0) / catVisits.length);
  }, [catVisits, selectedCat.baselineDurationS]);

  const simulateNormalVisit = () => {
    if (isSimulating) return;
    clearSimTimers();
    if (stageView === '3d') setStageView('vision');
    setIsSimulating(true);
    setFsmStage('CONFIRMANDO_ENTRADA_1_2');
    setLiveConfidence(0.91);

    scheduleStep(700, () => {
      setFsmStage('CONFIRMANDO_ENTRADA_2_2');
      setLiveConfidence(0.95);
    });

    scheduleStep(1400, () => {
      setFsmStage('DENTRO_DA_CAIXA');
      setLiveConfidence(0.96);
    });

    scheduleStep(2600, () => {
      setFsmStage('CONFIRMANDO_SAIDA_1_2');
      setLiveConfidence(0.89);
    });

    scheduleStep(3300, () => {
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const durationS = Math.round(selectedCat.baselineDurationS + (Math.random() * 14 - 7));

      setFsmStage('VISITA_CONFIRMADA');
      setLiveConfidence(0);
      setCats((prev) =>
        prev.map((c) => {
          if (c.id !== selectedCat.id) return c;
          const updated = [...c.weeklyVisits];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            count: updated[updated.length - 1].count + 1,
          };
          return { ...c, weeklyVisits: updated };
        })
      );
      setVisits((prev) => [
        {
          id: `v-${Date.now()}`,
          catId: selectedCat.id,
          catName: selectedCat.name,
          timeLabel,
          durationS,
          confidence: 0.96,
          cameraLabel: `${brandConfig.label} • 1,5 FPS`,
          lightingMode: nightIR ? 'ir_night' : 'day',
          note:
            boxMode === 'closed_doorway'
              ? 'Cruzamento de entrada e saída na portinhola confirmado'
              : `Presença confirmada na ROI [${roiCsv}]`,
        },
        ...prev.slice(0, 7),
      ]);
      setLitterVisitsCount((v) => v + 1);
      setIsSimulating(false);

      scheduleStep(2200, () => setFsmStage('AGUARDANDO'));
    });
  };

  const simulateNoiseFrame = () => {
    if (isSimulating) return;
    clearSimTimers();
    if (stageView === '3d') setStageView('vision');
    setIsSimulating(true);
    setFsmStage('CONFIRMANDO_ENTRADA_1_2');
    setLiveConfidence(0.62);

    scheduleStep(750, () => {
      setFsmStage('RUIDO_IGNORADO');
      setLiveConfidence(0);
      setIgnoredNoiseCount((n) => n + 1);
      setIsSimulating(false);
      scheduleStep(2200, () => setFsmStage('AGUARDANDO'));
    });
  };

  const simulateUrinarySpike = () => {
    if (isSimulating) return;
    clearSimTimers();
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setCats((prev) =>
      prev.map((c) => {
        if (c.id !== selectedCat.id) return c;
        const updated = [...c.weeklyVisits];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          count: Math.max(6, updated[updated.length - 1].count + 3),
        };
        return { ...c, weeklyVisits: updated };
      })
    );

    setVisits((prev) => [
      {
        id: `v-alert-${Date.now()}`,
        catId: selectedCat.id,
        catName: selectedCat.name,
        timeLabel,
        durationS: 174,
        confidence: 0.97,
        cameraLabel: `${brandConfig.label} • 1,5 FPS`,
        lightingMode: nightIR ? 'ir_night' : 'day',
        isAnomaly: true,
        note: 'Rajada de idas à caixa fora do padrão individual — Alerta enviado no WhatsApp',
      },
      ...prev.slice(0, 7),
    ]);
    setLitterVisitsCount((v) => v + 3);
  };

  const handleExportVetReport = () => {
    const lines = [
      `RELATÓRIO COMPORTAMENTAL — LITTERWATCH APP (BOUTIQUE DO GATO)`,
      `=============================================================`,
      `Gato: ${selectedCat.name} (${selectedCat.breed})`,
      `Câmera configurada: ${brandConfig.label} (1,5 FPS • Processamento local)`,
      `Visitas hoje: ${todayCount} (média individual: ${selectedCat.baselineVisits.toFixed(1)}/dia)`,
      `Duração média recente: ${avgDurationDisplay}s (baseline: ${selectedCat.baselineDurationS}s)`,
      `Status comportamental: ${
        hasUrinaryAlert
          ? 'ATENÇÃO — Aumento fora do padrão individual (recomenda-se avaliação veterinária)'
          : 'Dentro do padrão individual'
      }`,
      ``,
      `ÚLTIMOS EVENTOS REGISTRADOS:`,
      ...catVisits.map(
        (v) =>
          `- [${v.timeLabel}] ${v.durationS}s | Confiança ${(v.confidence * 100).toFixed(0)}% | ${
            v.lightingMode === 'ir_night' ? 'IR Noturno' : 'Dia'
          } | ${v.note}`
      ),
      ``,
      `AVISO ÉTICO:`,
      `O LitterWatch realiza monitoramento comportamental em câmeras domésticas para apoiar o tutor.`,
      `Este relatório NÃO substitui consulta, exame clínico ou diagnóstico médico-veterinário.`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-vet-litterwatch-${selectedCat.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fsmBadgeInfo = useMemo(() => {
    switch (fsmStage) {
      case 'AGUARDANDO':
        return { label: 'FORA DA ROI • MONITORANDO 1,5 FPS', tone: 'border-white/15 bg-white/5 text-white/75' };
      case 'CONFIRMANDO_ENTRADA_1_2':
        return { label: 'HISTERESE 1/2 • VERIFICANDO DETECÇÃO', tone: 'border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FCD34D]' };
      case 'CONFIRMANDO_ENTRADA_2_2':
        return { label: 'HISTERESE 2/2 • ENTRADA CONFIRMADA', tone: 'border-[#17B9CC]/70 bg-[#17B9CC]/20 text-[#67E8F9]' };
      case 'DENTRO_DA_CAIXA':
        return {
          label:
            boxMode === 'closed_doorway'
              ? 'DENTRO DO STEFANPLAST • CRONOMETRANDO'
              : 'DENTRO DA ROI • CRONOMETRANDO',
          tone: 'border-[#F98121]/70 bg-[#F98121]/20 text-[#FFB878]',
        };
      case 'CONFIRMANDO_SAIDA_1_2':
        return { label: 'SAÍDA DETECTADA • CONFIRMANDO 1/2', tone: 'border-[#17B9CC]/60 bg-[#17B9CC]/15 text-[#67E8F9]' };
      case 'VISITA_CONFIRMADA':
        return { label: 'VISITA REGISTRADA • APP ATUALIZADO', tone: 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300' };
      case 'RUIDO_IGNORADO':
        return { label: 'RUÍDO ISOLADO IGNORADO (1/2)', tone: 'border-purple-400/60 bg-purple-500/20 text-purple-200' };
    }
  }, [fsmStage, boxMode]);

  const catPresentVisual =
    fsmStage === 'CONFIRMANDO_ENTRADA_1_2' ||
    fsmStage === 'CONFIRMANDO_ENTRADA_2_2' ||
    fsmStage === 'DENTRO_DA_CAIXA';

  return (
    <section
      id="litterwatch"
      className="relative overflow-hidden border-y border-white/10 bg-[#080C12] py-24 text-white"
    >
      {/* Ambient Boutique Tech Glow */}
      <div className="pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-[#0899AA]/14 blur-[130px]" />
      <div className="pointer-events-none absolute -right-24 bottom-12 h-96 w-96 rounded-full bg-[#F98121]/12 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#17B9CC]/45 bg-[#17B9CC]/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#5EEAD4]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>App Oficial Boutique do Gato • Zero Hardware Extra</span>
            </div>

            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              LitterWatch <span className="text-gradient-brand">App</span> — IA na sua Câmera Caseira
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              Use a câmera Wi-Fi que você já tem em casa (ou um{' '}
              <strong className="text-white">celular antigo</strong>) para monitorar visitas à caixa
              de areia 24h. Desenhe a zona da caixa em 10 segundos, processe a{' '}
              <strong className="text-[#5EEAD4]">1,5 FPS com privacidade local</strong> e receba
              alertas comportamentais + aviso de troca da areia{' '}
              <strong className="text-[#FFB878]">Cat&apos;s Best</strong>.
            </p>
          </div>

          {/* Single-line Tab Switcher */}
          <div className="inline-flex shrink-0 self-start rounded-full border border-white/12 bg-white/5 p-1.5 backdrop-blur-md lg:self-auto">
            {(
              [
                { id: 'live', label: 'Monitor & ROI', icon: Activity },
                { id: 'connect', label: 'Conectar Câmera', icon: Wifi },
                { id: 'plans', label: "Planos & Clube", icon: Smartphone },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#F98121] text-white shadow-[0_8px_24px_rgba(249,129,33,0.35)]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Home-Camera Compatibility Strip */}
        <div className="mb-8 flex flex-wrap items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
          <span className="font-extrabold uppercase tracking-[0.16em] text-[#5EEAD4]">
            Compatível com:
          </span>
          {['TP-Link Tapo (C100/C200)', 'Intelbras (iM3/iM4)', 'Xiaomi Mi 360', 'Ezviz / ONVIF', 'Celular Antigo (Android/iOS)'].map(
            (name) => (
              <span
                key={name}
                className="rounded-full border border-white/10 bg-[#0E1520] px-3 py-1 font-semibold text-white/85"
              >
                {name}
              </span>
            )
          )}
        </div>

        {/* ================================================================
            TAB 1: LIVE HOME-CAMERA MONITOR + INTERACTIVE ROI EDITOR + WEBCAM
        ================================================================ */}
        {activeTab === 'live' && (
          <motion.div
            key="tab-live"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 gap-7 lg:grid-cols-12"
          >
            {/* LEFT 7 COLS: INTERACTIVE CAMERA STAGE + ROI EDITOR */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              <div className="overflow-hidden rounded-[28px] border border-white/12 bg-[#0E1520] shadow-2xl">
                {/* Top Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => setStageView('blender')}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                        stageView === 'blender'
                          ? 'bg-[#F98121] text-white shadow-[0_6px_18px_rgba(249,129,33,0.35)]'
                          : 'bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <Film className="h-3.5 w-3.5" />
                      <span>Demo Blender</span>
                    </button>
                    <button
                      onClick={() => {
                        setBlenderPlaying(false);
                        setStageView('vision');
                      }}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                        stageView === 'vision'
                          ? 'bg-[#0899AA] text-white'
                          : 'bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Editor ROI</span>
                    </button>
                    <button
                      onClick={() => {
                        setBlenderPlaying(false);
                        setStageView('webcam');
                      }}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                        stageView === 'webcam'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <Video className="h-3.5 w-3.5" />
                      <span>Webcam</span>
                    </button>
                    <button
                      onClick={() => {
                        setBlenderPlaying(false);
                        setStageView('3d');
                      }}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                        stageView === '3d'
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>Cena 3D</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {stageView === 'blender' && (
                      <>
                        {currentBlenderFrame.yoloPredUrl && (
                          <button
                            onClick={() => setShowRawYoloPred((v) => !v)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              showRawYoloPred
                                ? 'border-[#F98121]/70 bg-[#F98121]/20 text-[#FFB878]'
                                : 'border-white/15 bg-white/5 text-white/75 hover:text-white'
                            }`}
                          >
                            {showRawYoloPred ? 'Saída Real YOLO26n' : 'Frame Blender + BBox'}
                          </button>
                        )}
                        <button
                          onClick={() => setShowMetricsModal((v) => !v)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#17B9CC]/45 bg-[#17B9CC]/10 px-2.5 py-1 text-[11px] font-bold text-[#5EEAD4] hover:bg-[#0899AA] hover:text-white"
                        >
                          <BarChart3 className="h-3 w-3" />
                          <span>mAP50: {BLENDER_MODEL_METRICS.map50Val}</span>
                        </button>
                      </>
                    )}
                    {stageView === 'vision' && (
                      <>
                        <div className="inline-flex rounded-full border border-white/10 bg-[#090C10] p-0.5 text-[11px] font-bold">
                          <button
                            onClick={() => setBoxMode('open_roi')}
                            className={`rounded-full px-2.5 py-1 transition-all ${
                              boxMode === 'open_roi'
                                ? 'bg-white/15 text-[#FFB878]'
                                : 'text-white/55 hover:text-white'
                            }`}
                          >
                            Caixa Aberta
                          </button>
                          <button
                            onClick={() => setBoxMode('closed_doorway')}
                            className={`rounded-full px-2.5 py-1 transition-all ${
                              boxMode === 'closed_doorway'
                                ? 'bg-white/15 text-[#5EEAD4]'
                                : 'text-white/55 hover:text-white'
                            }`}
                          >
                            Stefanplast
                          </button>
                        </div>

                        <button
                          onClick={() => setNightIR((v) => !v)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            nightIR
                              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                              : 'border-white/15 bg-white/5 text-white/75 hover:text-white'
                          }`}
                        >
                          {nightIR ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
                          <span>{nightIR ? 'IR' : 'Dia'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Viewport Stage */}
                <div
                  ref={stageContainerRef}
                  className="relative h-[370px] w-full select-none overflow-hidden sm:h-[410px]"
                >
                  {stageView === '3d' ? (
                    <WebGLErrorBoundary>
                      <ProductShowroom3D modelType="litterwatch" accentColor="#17B9CC" />
                    </WebGLErrorBoundary>
                  ) : stageView === 'blender' ? (
                    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0F17] p-4">
                      {/* Real Blender 3.6 Frame + Exact YOLO Bounding Box + Litter Box ROI */}
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2 rounded-full border border-[#F98121]/45 bg-[#090C10]/85 px-3 py-1 font-mono backdrop-blur-md">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-[#F98121]" />
                          <span className="text-white">
                            BLENDER 3.6 + YOLO26n • QUADRO {blenderIdx + 1}/{BLENDER_DEMO_SEQUENCE.length}
                          </span>
                        </div>
                        <span className="rounded-full border border-white/15 bg-[#090C10]/85 px-3 py-1 font-mono text-[#5EEAD4]">
                          {currentBlenderFrame.file} ({currentBlenderFrame.estado.toUpperCase()})
                        </span>
                      </div>

                      {/* Centered Square Real Blender Render with Exact Normalized Overlays */}
                      <div className="relative mx-auto my-2 aspect-square h-[265px] overflow-hidden rounded-2xl border border-white/15 bg-[#12161E] shadow-2xl sm:h-[295px]">
                        <img
                          src={
                            showRawYoloPred && currentBlenderFrame.yoloPredUrl
                              ? currentBlenderFrame.yoloPredUrl
                              : currentBlenderFrame.imageUrl
                          }
                          alt={`Render real Blender ${currentBlenderFrame.file}`}
                          className="h-full w-full object-cover"
                        />

                        {/* Litter Box ROI Zone + Real YOLO BBox Overlay (hidden when viewing raw Ultralytics output) */}
                        {!(showRawYoloPred && currentBlenderFrame.yoloPredUrl) && (
                          <>
                            {/* Blue Litter Box ROI (label at bottom-left so it never overlaps top bbox pill) */}
                            <div
                              style={{ left: '28%', top: '34%', width: '44%', height: '34%' }}
                              className="pointer-events-none absolute rounded-lg border-2 border-dashed border-[#17B9CC]/90 bg-[#17B9CC]/10"
                            >
                              <span className="absolute -bottom-5 left-0 whitespace-nowrap rounded bg-[#090C10]/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#5EEAD4]">
                                ROI CAIXA
                              </span>
                            </div>

                            {/* Exact Real YOLO BBox from metadata.csv */}
                            <div
                              style={{
                                left: `${(currentBlenderFrame.bbox.x - currentBlenderFrame.bbox.w / 2) * 100}%`,
                                top: `${(currentBlenderFrame.bbox.y - currentBlenderFrame.bbox.h / 2) * 100}%`,
                                width: `${currentBlenderFrame.bbox.w * 100}%`,
                                height: `${currentBlenderFrame.bbox.h * 100}%`,
                              }}
                              className={`pointer-events-none absolute rounded-md border-2 transition-all duration-300 ${
                                currentBlenderFrame.estado === 'dentro'
                                  ? 'border-[#F98121] bg-[#F98121]/15 shadow-[0_0_16px_rgba(249,129,33,0.45)]'
                                  : 'border-emerald-400 bg-emerald-400/10'
                              }`}
                            >
                              <span
                                className={`absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-[#090C10] ${
                                  currentBlenderFrame.estado === 'dentro'
                                    ? 'bg-[#F98121]'
                                    : 'bg-emerald-400'
                                }`}
                              >
                                gato • {currentBlenderFrame.estado}
                              </span>
                            </div>
                          </>
                        )}

                        {/* Optional Real Training Metrics Overlay */}
                        {showMetricsModal && (
                          <div className="absolute inset-0 z-20 flex flex-col justify-between bg-[#090C10]/95 p-3 backdrop-blur-md">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-extrabold text-[#5EEAD4]">
                                Curvas Reais de Treino (YOLO26n)
                              </span>
                              <button
                                onClick={() => setShowMetricsModal(false)}
                                className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white"
                              >
                                Fechar
                              </button>
                            </div>
                            <img
                              src={BLENDER_MODEL_METRICS.resultsChartUrl}
                              alt="Métricas reais YOLO26n"
                              className="my-1.5 max-h-[195px] w-full rounded-lg bg-white object-contain p-1"
                            />
                            <div className="flex items-center justify-between text-[10px] text-white/75">
                              <span>
                                Val mAP50: <strong className="text-white">{BLENDER_MODEL_METRICS.map50Val}</strong> • Teste:{' '}
                                <strong className="text-[#FFB878]">{BLENDER_MODEL_METRICS.map50Test}</strong>
                              </span>
                              <a
                                href={BLENDER_MODEL_METRICS.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-[#5EEAD4] hover:underline"
                              >
                                <span>GitHub</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bottom Real-Time Caption + FSM State */}
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10.5px] font-bold ${fsmBadgeInfo.tone}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{fsmBadgeInfo.label}</span>
                        </span>
                        <span className="truncate text-[11px] text-white/75">
                          {currentBlenderFrame.caption}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-4 transition-colors duration-500 ${
                        nightIR
                          ? 'bg-[radial-gradient(circle_at_50%_40%,#112921_0%,#050B09_75%)]'
                          : 'bg-[radial-gradient(circle_at_50%_40%,#162436_0%,#090E16_75%)]'
                      }`}
                    >
                      {/* LIVE WEBCAM BACKGROUND WHEN IN WEBCAM MODE */}
                      {stageView === 'webcam' && (
                        <div className="absolute inset-0 z-0 flex items-center justify-center bg-[#06090F]">
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={`h-full w-full object-cover ${
                              webcamStatus === 'active' ? 'opacity-90' : 'opacity-0'
                            }`}
                          />
                          {webcamStatus !== 'active' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                              <VideoOff className="h-9 w-9 text-white/40" />
                              <p className="mt-3 max-w-sm text-xs leading-relaxed text-white/75">
                                {webcamError ??
                                  'Solicitando acesso à câmera do aparelho para testar o enquadramento e a ROI ao vivo...'}
                              </p>
                              <button
                                onClick={() => void startWebcam()}
                                className="mt-4 rounded-full bg-[#0899AA] px-4 py-2 text-xs font-bold text-white hover:bg-[#17B9CC]"
                              >
                                Tentar abrir câmera novamente
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* SIMULATED HOME CAMERA SCENE */}
                      {stageView === 'vision' && (
                        <>
                          <div
                            className="pointer-events-none absolute inset-0 opacity-20"
                            style={{
                              backgroundImage:
                                'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                              backgroundSize: '36px 36px',
                            }}
                          />
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
                            <svg viewBox="0 0 520 260" className="h-auto w-full max-w-[500px] drop-shadow-2xl">
                              <ellipse cx="260" cy="222" rx="185" ry="20" fill="#000000" opacity="0.45" />
                              {boxMode === 'closed_doorway' ? (
                                <g>
                                  <rect
                                    x="122"
                                    y="78"
                                    width="276"
                                    height="126"
                                    rx="24"
                                    fill={nightIR ? '#1C3B2F' : '#CBD5E1'}
                                  />
                                  <rect
                                    x="122"
                                    y="148"
                                    width="276"
                                    height="56"
                                    rx="14"
                                    fill={nightIR ? '#132A22' : '#475569'}
                                  />
                                  <rect
                                    x="210"
                                    y="102"
                                    width="100"
                                    height="84"
                                    rx="12"
                                    fill={nightIR ? '#0C1F19' : '#1E293B'}
                                    opacity="0.9"
                                  />
                                  <text
                                    x="260"
                                    y="94"
                                    textAnchor="middle"
                                    fontSize="9.5"
                                    fontFamily="monospace"
                                    fill={nightIR ? '#6EE7B7' : '#0F172A'}
                                    fontWeight="700"
                                  >
                                    BANHEIRO STEFANPLAST • PORTINHOLA
                                  </text>
                                </g>
                              ) : (
                                <g>
                                  <polygon
                                    points="118,128 402,128 382,206 138,206"
                                    fill={nightIR ? '#19352B' : '#334155'}
                                    stroke={nightIR ? '#34D399' : '#64748B'}
                                    strokeWidth="2"
                                  />
                                  <polygon
                                    points="134,136 386,136 372,172 148,172"
                                    fill={nightIR ? '#254D3E' : '#C2A67C'}
                                    opacity="0.88"
                                  />
                                </g>
                              )}

                              {catPresentVisual && (
                                <g>
                                  <g
                                    opacity={
                                      boxMode === 'closed_doorway' && fsmStage === 'DENTRO_DA_CAIXA'
                                        ? 0.36
                                        : 0.96
                                    }
                                  >
                                    <ellipse
                                      cx="260"
                                      cy="152"
                                      rx="44"
                                      ry="28"
                                      fill={nightIR ? '#A7F3D0' : '#F98121'}
                                    />
                                    <circle
                                      cx="236"
                                      cy="120"
                                      r="20"
                                      fill={nightIR ? '#A7F3D0' : '#F98121'}
                                    />
                                    <polygon
                                      points="220,108 226,88 236,104"
                                      fill={nightIR ? '#A7F3D0' : '#F98121'}
                                    />
                                    <polygon
                                      points="238,104 248,88 253,109"
                                      fill={nightIR ? '#A7F3D0' : '#F98121'}
                                    />
                                    <path
                                      d="M300 146 Q326 120 314 100"
                                      stroke={nightIR ? '#A7F3D0' : '#F98121'}
                                      strokeWidth="8"
                                      fill="none"
                                      strokeLinecap="round"
                                    />
                                  </g>
                                  <rect
                                    x="204"
                                    y="80"
                                    width="124"
                                    height="104"
                                    rx="6"
                                    fill="rgba(249,129,33,0.12)"
                                    stroke="#F98121"
                                    strokeWidth="2.5"
                                  />
                                  <rect x="204" y="62" width="154" height="19" rx="4" fill="#F98121" />
                                  <text
                                    x="210"
                                    y="75"
                                    fontSize="10"
                                    fontFamily="monospace"
                                    fill="#090C10"
                                    fontWeight="800"
                                  >
                                    {`gato:${selectedCat.name} ${(liveConfidence * 100).toFixed(0)}%`}
                                  </text>
                                </g>
                              )}
                            </svg>
                          </div>
                        </>
                      )}

                      {/* INTERACTIVE DRAGGABLE & RESIZABLE ROI OVERLAY (Works on BOTH Simulator AND Live Webcam!) */}
                      <div
                        onPointerDown={(e) => handleRoiPointerDown(e, 'move')}
                        onPointerMove={handleRoiPointerMove}
                        onPointerUp={handleRoiPointerUp}
                        style={{
                          left: `${roi.x1 * 100}%`,
                          top: `${roi.y1 * 100}%`,
                          width: `${(roi.x2 - roi.x1) * 100}%`,
                          height: `${(roi.y2 - roi.y1) * 100}%`,
                        }}
                        className="absolute z-20 cursor-move rounded-xl border-2 border-dashed border-[#17B9CC] bg-[#17B9CC]/10 shadow-[0_0_0_1px_rgba(23,185,204,0.3)] transition-colors hover:bg-[#17B9CC]/15"
                      >
                        <div className="pointer-events-none absolute -top-6 left-0 flex items-center gap-1.5 rounded-md bg-[#090C10]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#5EEAD4]">
                          <Move className="h-3 w-3" />
                          <span>
                            {boxMode === 'closed_doorway' ? 'ZONA PORTINHOLA' : 'ZONA CAIXA (ARRASTE)'}
                          </span>
                        </div>

                        {/* Bottom-Right Resize Handle */}
                        <div
                          onPointerDown={(e) => handleRoiPointerDown(e, 'resize')}
                          onPointerMove={handleRoiPointerMove}
                          onPointerUp={handleRoiPointerUp}
                          title="Arraste para redimensionar a ROI"
                          className="absolute -bottom-2 -right-2 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded-md border border-[#090C10] bg-[#17B9CC] text-[#090C10] shadow-md"
                        >
                          <span className="h-2 w-2 rounded-sm bg-[#090C10]" />
                        </div>
                      </div>

                      {/* Top HUD Overlay */}
                      <div className="pointer-events-none relative z-30 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#090C10]/85 px-3 py-1 font-mono backdrop-blur-md">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                          <span className="text-white/90">
                            {stageView === 'webcam'
                              ? 'CÂMERA LOCAL • ONNX 1,5 FPS'
                              : `${brandConfig.label.toUpperCase()} • RTSP 1,5 FPS`}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#090C10]/85 px-3 py-1 font-mono text-[#5EEAD4] backdrop-blur-md">
                          <Lock className="h-3 w-3" />
                          <span>ROI: [{roiCsv}]</span>
                        </div>
                      </div>

                      {/* Bottom FSM Status Bar */}
                      <div className="pointer-events-none relative z-30 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold backdrop-blur-md ${fsmBadgeInfo.tone}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{fsmBadgeInfo.label}</span>
                        </span>

                        <span className="rounded-full border border-white/10 bg-[#090C10]/85 px-3 py-1.5 font-mono text-[11px] text-white/70 backdrop-blur-md">
                          Ruídos ignorados: <strong className="text-white">{ignoredNoiseCount}</strong>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Simulation / Blender Playback Action Bar */}
                <div className="border-t border-white/10 bg-[#0A1018] px-5 py-4">
                  {stageView === 'blender' ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={handleToggleBlenderPlay}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F98121] px-4 py-2 text-xs font-extrabold text-white shadow-[0_8px_22px_rgba(249,129,33,0.35)] transition-all hover:bg-[#FFA252]"
                          >
                            {blenderPlaying ? (
                              <>
                                <Pause className="h-3.5 w-3.5 fill-current" />
                                <span>Pausar Demo Real</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>Rodar Sequência Blender (1,5 FPS)</span>
                              </>
                            )}
                          </button>

                          <div className="inline-flex items-center rounded-full border border-white/15 bg-white/5 p-0.5">
                            <button
                              onClick={() => handleStepBlender(-1)}
                              aria-label="Quadro anterior"
                              className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <span className="px-2 font-mono text-[11px] font-bold text-white/80">
                              {blenderIdx + 1}/{BLENDER_DEMO_SEQUENCE.length}
                            </span>
                            <button
                              onClick={() => handleStepBlender(1)}
                              aria-label="Próximo quadro"
                              className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <a
                          href={BLENDER_MODEL_METRICS.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5EEAD4] hover:underline"
                        >
                          <span>Dataset Blender + YOLO26n no GitHub</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>

                      {/* Clickable Real Blender Filmstrip */}
                      <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {BLENDER_DEMO_SEQUENCE.map((frame, idx) => {
                          const active = idx === blenderIdx;
                          return (
                            <button
                              key={frame.id}
                              onClick={() => {
                                setBlenderPlaying(false);
                                setBlenderIdx(idx);
                                evaluateBlenderStep(idx);
                              }}
                              title={`${frame.file} (${frame.estado})`}
                              className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                                active
                                  ? 'scale-105 border-[#F98121] shadow-[0_0_12px_rgba(249,129,33,0.45)]'
                                  : 'border-white/10 opacity-70 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={frame.imageUrl}
                                alt={frame.file}
                                className="h-full w-full object-cover"
                              />
                              <span
                                className={`absolute bottom-0 inset-x-0 text-center font-mono text-[8px] font-extrabold uppercase text-white ${
                                  frame.estado === 'dentro'
                                    ? 'bg-[#F98121]/90'
                                    : frame.estado === 'proximo'
                                    ? 'bg-[#0899AA]/90'
                                    : 'bg-slate-800/90'
                                }`}
                              >
                                {frame.estado}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          onClick={simulateNormalVisit}
                          disabled={isSimulating}
                          className="inline-flex items-center gap-2 rounded-full bg-[#F98121] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_22px_rgba(249,129,33,0.35)] transition-all hover:bg-[#FFA252] disabled:opacity-50"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Simular Visita ({selectedCat.name})</span>
                        </button>

                        <button
                          onClick={simulateNoiseFrame}
                          disabled={isSimulating}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-white/85 transition-colors hover:border-[#17B9CC] hover:text-white disabled:opacity-50"
                        >
                          <Zap className="h-3.5 w-3.5 text-[#17B9CC]" />
                          <span>Testar Ruído (1 quadro)</span>
                        </button>

                        <button
                          onClick={simulateUrinarySpike}
                          disabled={isSimulating}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/20 disabled:opacity-50"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Simular Alerta Urinário</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Events Stream */}
              <div className="rounded-[24px] border border-white/10 bg-[#0E1520]/85 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#17B9CC]">
                    Eventos da Câmera (Local → App)
                  </h3>
                  <span className="text-[11px] text-white/55">
                    Histórico de <strong className="text-white">{selectedCat.name}</strong>
                  </span>
                </div>
                <div className="space-y-2.5">
                  {catVisits.slice(0, 4).map((v) => (
                    <div
                      key={v.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs ${
                        v.isAnomaly
                          ? 'border-amber-400/45 bg-amber-500/10'
                          : 'border-white/8 bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-white/10 px-2 py-1 font-mono text-[11px] font-bold text-white">
                          {v.timeLabel}
                        </span>
                        <div>
                          <p className="font-bold text-white">
                            {v.catName} • {v.durationS}s
                            <span className="ml-2 text-[11px] font-normal text-[#5EEAD4]">
                              {v.cameraLabel}
                            </span>
                          </p>
                          <p className="text-[11px] text-white/65">{v.note}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-white/8 px-2.5 py-1 font-mono text-[10px] font-bold text-white/75">
                        YOLO {(v.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLS: MULTI-CAT TELEMETRY + FLYWHEEL COMMERCE */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              {/* Multi-Cat Selector */}
              <div className="rounded-[24px] border border-white/12 bg-[#0E1520] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/65">
                    Multi-Gato • Re-ID DINOv2
                  </span>
                  <span className="rounded-full bg-[#17B9CC]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#5EEAD4]">
                    {selectedCat.reidMatch}% match
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {cats.map((cat) => {
                    const active = cat.id === selectedCat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCatId(cat.id)}
                        className={`rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#F98121] bg-[#F98121]/15 shadow-[0_8px_24px_rgba(249,129,33,0.18)]'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-base font-bold text-white">
                            {cat.name}
                          </span>
                          <span className="font-mono text-[10px] text-[#5EEAD4]">
                            {cat.reidMatch}%
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-white/60">{cat.breed}</p>
                      </button>
                    );
                  })}
                </div>

                {/* 3 KPI Tiles */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border border-white/8 bg-[#090C10]/80 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                      Visitas Hoje
                    </p>
                    <p
                      className={`mt-1 text-xl font-extrabold ${
                        hasUrinaryAlert ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {todayCount}
                    </p>
                    <p className="text-[10px] text-white/50">
                      média {selectedCat.baselineVisits.toFixed(1)}/dia
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-[#090C10]/80 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                      Duração Média
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-[#5EEAD4]">
                      {avgDurationDisplay}s
                    </p>
                    <p className="text-[10px] text-white/50">
                      base {selectedCat.baselineDurationS}s
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-[#090C10]/80 p-3">
                    <p className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-white/55">
                      Consumo IA
                    </p>
                    <p className="mt-1 whitespace-nowrap text-lg font-extrabold text-[#FFB878]">1,5 FPS</p>
                    <p className="text-[10px] text-emerald-400">100% Local</p>
                  </div>
                </div>

                {/* 7-Day Frequency Bar Chart */}
                <div className="mt-4 rounded-2xl border border-white/8 bg-[#090C10]/80 p-4">
                  <div className="mb-3 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-white/80">Frequência — Últimos 7 dias</span>
                    <span className="text-white/50">Baseline: {selectedCat.baselineVisits}/dia</span>
                  </div>
                  <div className="flex h-24 items-end justify-between gap-2 pt-2">
                    {selectedCat.weeklyVisits.map((bar, idx) => {
                      const heightPct = Math.min(100, Math.round((bar.count / 7) * 100));
                      const spike = bar.count >= 6;
                      const isToday = idx === selectedCat.weeklyVisits.length - 1;
                      return (
                        <div key={bar.day} className="flex flex-1 flex-col items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold text-white/75">
                            {bar.count}
                          </span>
                          <div className="flex h-16 w-full items-end">
                            <div
                              style={{ height: `${Math.max(16, heightPct)}%` }}
                              className={`w-full rounded-t-lg transition-all duration-500 ${
                                spike
                                  ? 'bg-gradient-to-t from-amber-600 to-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                                  : isToday
                                  ? 'bg-gradient-to-t from-[#F98121] to-[#FFB878]'
                                  : 'bg-gradient-to-t from-[#0899AA]/65 to-[#17B9CC]'
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[10px] font-bold ${
                              isToday ? 'text-white' : 'text-white/50'
                            }`}
                          >
                            {bar.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Ethical Behavioral Alert & Vet Report Card */}
              <div
                className={`rounded-[24px] border p-5 transition-all ${
                  hasUrinaryAlert
                    ? 'border-amber-400/55 bg-gradient-to-br from-amber-500/15 to-[#0E1520]'
                    : 'border-emerald-400/30 bg-[#0E1520]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {hasUrinaryAlert ? (
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  ) : (
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        hasUrinaryAlert ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {hasUrinaryAlert
                        ? `Atenção Comportamental — ${selectedCat.name}`
                        : `Padrão Estável — ${selectedCat.name}`}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                      {hasUrinaryAlert
                        ? `Detectamos ${todayCount} visitas hoje (acima da média de ${selectedCat.baselineVisits}/dia). Observe sinais de desconforto urinário e consulte um médico-veterinário. O app não faz diagnóstico clínico.`
                        : `Rotina dentro do baseline individual de 30 dias. Alertas comportamentais apoiam o tutor e não substituem avaliação veterinária.`}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button
                        onClick={handleExportVetReport}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[11px] font-bold text-white transition-colors hover:bg-white/20"
                      >
                        <Download className="h-3.5 w-3.5 text-[#5EEAD4]" />
                        <span>Exportar Relatório Vet</span>
                      </button>

                      {hasUrinaryAlert && hydrationKitProducts.length > 0 && (
                        <button
                          onClick={() => onAddKit(hydrationKitProducts)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0899AA] px-3.5 py-2 text-[11px] font-extrabold text-white transition-colors hover:bg-[#17B9CC]"
                        >
                          <Waves className="h-3.5 w-3.5" />
                          <span>Kit Hidratação Preventiva</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Cat's Best Smart Replenishment Card */}
              <div className="rounded-[24px] border border-[#F98121]/35 bg-gradient-to-br from-[#F98121]/12 via-[#0E1520] to-[#0E1520] p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#FFB878]">
                      Reposição Inteligente Boutique
                    </p>
                    <h4 className="mt-0.5 text-sm font-bold text-white">
                      Medidor de Areia Cat&apos;s Best Original
                    </h4>
                  </div>
                  <span className="rounded-full bg-[#F98121]/20 px-3 py-1 font-mono text-xs font-extrabold text-[#FFB878]">
                    {litterVisitsCount}/{litterThreshold} visitas
                  </span>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${litterPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#0899AA] via-[#17B9CC] to-[#F98121] transition-all duration-500"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-white/70">
                    {litterPct >= 90
                      ? 'Hora da troca chegando! Repor com 5% OFF no PIX.'
                      : 'Calculado automaticamente pelas visitas da sua câmera.'}
                  </p>
                  {catsBestProduct && (
                    <button
                      onClick={() => onAddToCart(catsBestProduct)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F98121] px-4 py-2 text-[11px] font-extrabold text-white shadow-[0_6px_18px_rgba(249,129,33,0.35)] transition-all hover:bg-[#FFA252]"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      <span>Repor Cat&apos;s Best (R$ 90,25 PIX)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================================================================
            TAB 2: CONNECT HOME CAMERA (RTSP / ONVIF / OLD SMARTPHONE)
        ================================================================ */}
        {activeTab === 'connect' && (
          <motion.div
            key="tab-connect"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >
            {/* Interactive RTSP Connector Wizard */}
            <div className="rounded-[28px] border border-white/12 bg-[#0E1520] p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#5EEAD4]">
                    Onboarding em 30 segundos
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white">
                    Conecte sua Câmera Wi-Fi Caseira ou Celular Antigo
                  </h3>
                  <p className="mt-1 text-xs text-white/70">
                    Escolha o modelo abaixo para gerar automaticamente o fluxo RTSP leve (1,5 FPS)
                    já com a ROI que você ajustou na aba anterior.
                  </p>
                </div>

                {selectedBrand !== 'smartphone' && (
                  <div className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-white/15 bg-[#090C10] px-3.5 py-2">
                    <span className="whitespace-nowrap text-[11px] font-bold text-white/60">IP Local:</span>
                    <input
                      type="text"
                      value={cameraIp}
                      onChange={(e) => setCameraIp(e.target.value)}
                      className="w-32 bg-transparent font-mono text-xs font-bold text-[#5EEAD4] outline-none"
                      placeholder="192.168.1.50"
                    />
                  </div>
                )}
              </div>

              {/* Brand Cards */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CAMERA_BRANDS.map((brand) => {
                  const active = brand.id === selectedBrand;
                  return (
                    <button
                      key={brand.id}
                      onClick={() => setSelectedBrand(brand.id)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[#F98121] bg-[#F98121]/15'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                      }`}
                    >
                      <p className="font-display text-base font-bold text-white">{brand.label}</p>
                      <p className="mt-1 text-[11px] text-white/60">{brand.models}</p>
                    </button>
                  );
                })}
              </div>

              {/* Generated RTSP & Command Preview */}
              <div className="mt-6 rounded-2xl border border-[#17B9CC]/30 bg-[#090C10] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                    Fluxo detectado ({brandConfig.label})
                  </span>
                  <button
                    onClick={() => void handleCopyCommand()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#0899AA]"
                  >
                    {copiedCmd ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedCmd ? 'Copiado!' : 'Copiar comando do Agente'}</span>
                  </button>
                </div>

                <p className="mt-2 break-all font-mono text-xs text-[#FFB878]">{rtspUrl}</p>
                <pre className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-[#0E1520] p-3 font-mono text-[11px] text-white/85">
                  {cliCommand}
                </pre>
                <p className="mt-3 text-xs leading-relaxed text-white/70">{brandConfig.tip}</p>
              </div>
            </div>

            {/* 4 Software-First Pillars */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Lock,
                  badge: 'Privacidade Local',
                  title: 'Vídeo nunca sobe 24/7',
                  desc: 'A IA lê 1,5 FPS direto na sua Wi-Fi (ou no celular antigo). Só o JSON da visita e um alerta opcional vão para o seu painel.',
                  accent: 'text-[#5EEAD4] border-[#17B9CC]/30',
                },
                {
                  icon: Zap,
                  badge: 'Custo quase zero',
                  title: '1–2 FPS é o ponto ótimo',
                  desc: 'Visitas felinas duram 30–120s. Rodar YOLO ONNX em substream 360p consome pouca bateria/CPU e mantém o app acessível.',
                  accent: 'text-[#FFB878] border-[#F98121]/30',
                },
                {
                  icon: Sparkles,
                  badge: 'Qualquer Caixa',
                  title: 'Aberta ou Stefanplast',
                  desc: 'Desenhe a ROI sobre a bandeja aberta ou sobre a portinhola do banheiro fechado — a máquina de estados filtra falsos positivos.',
                  accent: 'text-[#5EEAD4] border-[#17B9CC]/30',
                },
                {
                  icon: MessageCircle,
                  badge: 'Ecossistema Boutique',
                  title: 'WhatsApp + Relatório Vet',
                  desc: 'Baseline de 30 dias em Supabase + Re-ID multi-gato. Dispara alertas éticos no WhatsApp e reposição Cat’s Best em 1 clique.',
                  accent: 'text-[#FFB878] border-[#F98121]/30',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className={`rounded-[24px] border bg-[#0E1520] p-6 ${card.accent}`}
                  >
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/8">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] opacity-85">
                      {card.badge}
                    </p>
                    <h4 className="mt-1.5 font-display text-lg font-bold text-white">{card.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-white/75">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ================================================================
            TAB 3: SAAS PLANS & CLUBE CAT'S BEST
        ================================================================ */}
        {activeTab === 'plans' && (
          <motion.div
            key="tab-plans"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-3"
          >
            {/* Tier 1: Free */}
            <div className="flex flex-col justify-between rounded-[28px] border border-white/12 bg-[#0E1520] p-7">
              <div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white/80">
                  Para testar hoje mesmo
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-white">
                  LitterWatch Grátis
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Comece sem cartão de crédito usando a câmera Wi-Fi que você já tem ou um celular
                  antigo apontado para a caixa.
                </p>
                <div className="mt-5">
                  <span className="text-3xl font-extrabold text-white">R$ 0</span>
                  <span className="ml-1.5 text-xs text-white/60">/ mês para sempre</span>
                </div>
                <ul className="mt-5 space-y-2.5 text-xs text-white/80">
                  {[
                    '1 câmera caseira (Tapo, Intelbras, Xiaomi) ou celular antigo',
                    'Monitoramento de 1 gato + histórico de 7 dias',
                    'Editor de ROI + filtro anti-ruído com privacidade local',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#17B9CC]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={`https://api.whatsapp.com/send?l=pt&phone=${BRAND_INFO.whatsappNumber}&text=${encodeURIComponent(
                  'Olá! Quero acesso ao Beta Grátis do LitterWatch App da Boutique do Gato para conectar minha câmera caseira.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-[22px] border border-[#17B9CC]/60 bg-[#17B9CC]/15 py-3.5 text-xs font-extrabold text-[#5EEAD4] transition-all hover:bg-[#0899AA] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Entrar no Beta Grátis (WhatsApp)</span>
              </a>
            </div>

            {/* Tier 2: Clube Cat's Best + App Plus Free (Hero Offer) */}
            {clubeProduct && (
              <div className="relative flex flex-col justify-between rounded-[28px] border-2 border-[#F98121] bg-gradient-to-b from-[#F98121]/15 via-[#0E1520] to-[#0E1520] p-7 shadow-[0_20px_55px_rgba(249,129,33,0.18)]">
                <span className="absolute -top-3.5 right-6 rounded-full bg-[#F98121] px-4 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  Mais Escolhido • App Grátis
                </span>
                <div>
                  <span className="rounded-full bg-[#17B9CC]/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5EEAD4]">
                    Areia Alemã + Monitoramento Completo
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-white">
                    Clube Cat&apos;s Best + App Plus
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/80">
                    Assine sua areia biodegradável Cat&apos;s Best mensal na Boutique do Gato e{' '}
                    <strong className="text-white">ganhe o LitterWatch App Plus grátis</strong>{' '}
                    enquanto for assinante.
                  </p>
                  <div className="mt-5">
                    <span className="text-3xl font-extrabold text-[#FFB878]">R$ 95,00</span>
                    <span className="ml-1.5 text-xs text-white/65">/ mês (areia 4,3 kg inclusa)</span>
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-emerald-400">
                    R$ 90,25 no PIX (5% OFF) • Sem fidelidade
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs text-white/85">
                    {clubeProduct.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F98121]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => onAddToCart(clubeProduct, "Clube Cat's Best Original 4,3 kg")}
                  className="mt-7 w-full rounded-[22px] bg-[#F98121] py-3.5 text-xs font-extrabold text-white shadow-[0_12px_28px_rgba(249,129,33,0.4)] transition-all hover:bg-[#FFA252]"
                >
                  Assinar Clube + Ganhar App Plus
                </button>
              </div>
            )}

            {/* Tier 3: LitterWatch Plus Standalone */}
            {appPlusProduct && (
              <div className="flex flex-col justify-between rounded-[28px] border border-[#17B9CC]/35 bg-[#0E1520] p-7">
                <div>
                  <span className="rounded-full bg-[#17B9CC]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#5EEAD4]">
                    Somente Software (Multi-Gato)
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-white">
                    LitterWatch App Plus
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    Para casas com vários gatos ou tutores que querem histórico longo, alertas
                    imediatos no WhatsApp e relatório para o veterinário.
                  </p>
                  <div className="mt-5">
                    <span className="text-3xl font-extrabold text-white">R$ 19,90</span>
                    <span className="ml-1.5 text-xs text-[#5EEAD4]">/ mês no plano anual</span>
                  </div>
                  <p className="mt-1 text-[11px] text-white/55">
                    12x de R$ 19,90 (R$ 238,80/ano) • 33% OFF
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs text-white/80">
                    {appPlusProduct.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#17B9CC]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => onAddToCart(appPlusProduct)}
                  className="mt-7 w-full rounded-[22px] bg-[#0899AA] py-3.5 text-xs font-extrabold text-white transition-all hover:bg-[#17B9CC]"
                >
                  Adicionar Plano Plus Anual à Sacola
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
};
