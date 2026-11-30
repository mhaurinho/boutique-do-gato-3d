export interface BlenderDemoFrame {
  id: string;
  file: string;
  split: 'train' | 'val' | 'test';
  estado: 'fora' | 'proximo' | 'dentro';
  imageUrl: string;
  yoloPredUrl?: string;
  /** Exact normalized YOLO coordinates from litterwatch-dados-sinteticos/metadata.csv */
  bbox: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  caption: string;
  isNoiseStep?: boolean;
}

/**
 * Curated 12-frame playback sequence built from the REAL Blender 3.6 synthetic
 * renders & YOLO26n test predictions of mhaurinho/litterwatch-dados-sinteticos.
 * Demonstrates: entry hysteresis (2 frames) -> visit confirmation -> isolated 1-frame noise ignored!
 */
export const BLENDER_DEMO_SEQUENCE: BlenderDemoFrame[] = [
  {
    id: 'step-01',
    file: 'litterwatch_014.png',
    split: 'val',
    estado: 'fora',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_014.png',
    bbox: { x: 0.3041, y: 0.4186, w: 0.1746, h: 0.2195 },
    caption: 'Gato fora da caixa — estado inicial FORA',
  },
  {
    id: 'step-02',
    file: 'litterwatch_030.png',
    split: 'test',
    estado: 'proximo',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_030.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_030.jpg',
    bbox: { x: 0.3508, y: 0.4446, w: 0.1979, h: 0.2067 },
    caption: 'Gato próximo à borda — ainda fora da ROI da caixa',
  },
  {
    id: 'step-03',
    file: 'litterwatch_022.png',
    split: 'test',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_022.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_022.jpg',
    bbox: { x: 0.483, y: 0.444, w: 0.2451, h: 0.2541 },
    caption: '1º quadro dentro da caixa — Histerese 1/2 (aguardando confirmação)',
  },
  {
    id: 'step-04',
    file: 'litterwatch_046.png',
    split: 'test',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_046.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_046.jpg',
    bbox: { x: 0.5369, y: 0.4698, w: 0.2108, h: 0.2559 },
    caption: '2º quadro consecutivo dentro — ENTRADA CONFIRMADA (Histerese 2/2)',
  },
  {
    id: 'step-05',
    file: 'litterwatch_059.png',
    split: 'test',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_059.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_059.jpg',
    bbox: { x: 0.5444, y: 0.4643, w: 0.2741, h: 0.2349 },
    caption: 'Permanência na caixa — cronometrando duração da visita',
  },
  {
    id: 'step-06',
    file: 'litterwatch_000.png',
    split: 'train',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_000.png',
    bbox: { x: 0.5368, y: 0.4401, w: 0.2292, h: 0.2313 },
    caption: 'Gato permanece dentro da caixa (pelagem variada no dataset Blender)',
  },
  {
    id: 'step-07',
    file: 'litterwatch_052.png',
    split: 'test',
    estado: 'proximo',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_052.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_052.jpg',
    bbox: { x: 0.6694, y: 0.5408, w: 0.2254, h: 0.2774 },
    caption: '1º quadro saindo da caixa — confirmando saída (1/2)',
  },
  {
    id: 'step-08',
    file: 'litterwatch_019.png',
    split: 'val',
    estado: 'fora',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_019.png',
    bbox: { x: 0.296, y: 0.4135, w: 0.1353, h: 0.2211 },
    caption: '2º quadro fora — VISITA CONFIRMADA E REGISTRADA!',
  },
  {
    id: 'step-09',
    file: 'litterwatch_004.png',
    split: 'train',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_004.png',
    bbox: { x: 0.4843, y: 0.4481, w: 0.1563, h: 0.2437 },
    caption: 'Detecção isolada de 1 quadro (teste de ruído) — Histerese 1/2',
    isNoiseStep: true,
  },
  {
    id: 'step-10',
    file: 'litterwatch_032.png',
    split: 'test',
    estado: 'proximo',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_032.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_032.jpg',
    bbox: { x: 0.3578, y: 0.4247, w: 0.1721, h: 0.2183 },
    caption: 'Voltou a ficar fora — RUÍDO ISOLADO IGNORADO sem falso positivo!',
  },
  {
    id: 'step-11',
    file: 'litterwatch_001.png',
    split: 'train',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_001.png',
    bbox: { x: 0.5173, y: 0.447, w: 0.2529, h: 0.2209 },
    caption: 'Nova entrada detectada (1/2) — pronto para próximo ciclo',
  },
  {
    id: 'step-12',
    file: 'litterwatch_022.png',
    split: 'test',
    estado: 'dentro',
    imageUrl: '/assets/litterwatch-blender/frames/litterwatch_022.png',
    yoloPredUrl: '/assets/litterwatch-blender/predicoes/litterwatch_022.jpg',
    bbox: { x: 0.483, y: 0.444, w: 0.2451, h: 0.2541 },
    caption: 'Entrada confirmada (2/2) — loop contínuo do dataset Blender',
  },
];

export const BLENDER_MODEL_METRICS = {
  repoUrl: 'https://github.com/mhaurinho/litterwatch-dados-sinteticos',
  datasetSize: '60 cenas sintéticas Blender 3.6 (320×320)',
  modelName: 'YOLO26n (Ultralytics • CPU)',
  map50Val: '0,942',
  map50Test: '0,636',
  resultsChartUrl: '/assets/litterwatch-blender/results.png',
};
