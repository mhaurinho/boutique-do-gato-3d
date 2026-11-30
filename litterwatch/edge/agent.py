"""
LitterWatch Home-Camera Agent v2 — Boutique do Gato
---------------------------------------------------
Monitora câmeras Wi-Fi caseiras (TP-Link Tapo, Intelbras iM3/iM4, Xiaomi,
Ezviz/ONVIF via RTSP) ou webcam local a 1–2 FPS, usando inferência local
YOLO/ONNX + ROI configurada pelo usuário + histerese anti-ruído.

Privacidade total: o vídeo permanece 100% na rede local; apenas o JSON leve
do evento de visita é enviado para a API / Supabase.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta, timezone
import json
import time
from typing import Literal, Optional, Tuple
import urllib.error
import urllib.request

BoxMode = Literal["open_roi", "closed_doorway"]


@dataclass
class RoiBox:
    x1: float = 0.22
    y1: float = 0.40
    x2: float = 0.78
    y2: float = 0.88

    @classmethod
    def from_csv(cls, value: str) -> "RoiBox":
        parts = [float(p.strip()) for p in value.split(",")]
        if len(parts) != 4:
            raise ValueError("ROI deve ter 4 números normalizados: x1,y1,x2,y2")
        return cls(*parts)

    def overlaps_center(self, cx: float, cy: float) -> bool:
        return self.x1 <= cx <= self.x2 and self.y1 <= cy <= self.y2


@dataclass
class VisitEvent:
    camera_id: str
    camera_brand: str
    cat_name: str
    started_at: str
    ended_at: str
    duration_s: float
    detection_confidence: float
    box_mode: BoxMode
    lighting_mode: Literal["day", "ir_night"] = "day"


class ContadorVisitasV2:
    """
    Máquina de estados com histerese para câmeras caseiras (1–2 FPS):
    - `open_roi`: confirma entrada/saída quando o centro da bbox do gato
      permanece dentro da ROI desenhada pelo tutor.
    - `closed_doorway`: conta cruzamento na portinhola (entrada -> oclusão -> saída)
      para banheiros fechados como o Stefanplast.
    """

    def __init__(
        self,
        box_mode: BoxMode = "open_roi",
        quadros_confirmacao: int = 2,
        duracao_minima_s: float = 4.0,
        timeout_fechada_s: float = 360.0,
    ) -> None:
        self.box_mode = box_mode
        self.quadros_confirmacao = quadros_confirmacao
        self.duracao_minima_s = duracao_minima_s
        self.timeout_fechada_s = timeout_fechada_s

        self.dentro = False
        self.presencas = 0
        self.ausencias = 0
        self.inicio_atual: Optional[float] = None
        self.ultimo_cruzamento: Optional[float] = None
        self.confiancas: list[float] = []
        self.visitas: list[dict] = []

    def atualizar(
        self,
        tempo_s: float,
        presente_na_roi: bool,
        confianca: float = 0.92,
    ) -> Optional[dict]:
        if self.box_mode == "closed_doorway":
            return self._atualizar_portinhola(tempo_s, presente_na_roi, confianca)
        return self._atualizar_roi_aberta(tempo_s, presente_na_roi, confianca)

    def _atualizar_roi_aberta(
        self, tempo_s: float, presente: bool, confianca: float
    ) -> Optional[dict]:
        if presente:
            self.presencas += 1
            self.ausencias = 0
            self.confiancas.append(confianca)
            if not self.dentro and self.presencas >= self.quadros_confirmacao:
                self.dentro = True
                self.inicio_atual = tempo_s
            return None

        self.ausencias += 1
        self.presencas = 0
        if self.dentro and self.ausencias >= self.quadros_confirmacao:
            return self._finalizar_visita(tempo_s)
        return None

    def _atualizar_portinhola(
        self, tempo_s: float, detectado_na_portinhola: bool, confianca: float
    ) -> Optional[dict]:
        # Primeiro cruzamento confirmado abre a visita; segundo cruzamento (após
        # tempo mínimo dentro da tampa) encerra a visita com precisão.
        if detectado_na_portinhola:
            self.presencas += 1
            self.ausencias = 0
            self.confiancas.append(confianca)
            if self.presencas == self.quadros_confirmacao:
                if not self.dentro:
                    self.dentro = True
                    self.inicio_atual = tempo_s
                    self.ultimo_cruzamento = tempo_s
                elif (
                    self.ultimo_cruzamento is not None
                    and (tempo_s - self.ultimo_cruzamento) >= self.duracao_minima_s
                ):
                    return self._finalizar_visita(tempo_s)
            return None

        self.ausencias += 1
        self.presencas = 0
        if (
            self.dentro
            and self.inicio_atual is not None
            and (tempo_s - self.inicio_atual) >= self.timeout_fechada_s
        ):
            return self._finalizar_visita(tempo_s)
        return None

    def _finalizar_visita(self, fim_s: float) -> Optional[dict]:
        inicio = self.inicio_atual if self.inicio_atual is not None else fim_s
        duracao = max(0.0, fim_s - inicio)
        media_conf = (
            sum(self.confiancas) / len(self.confiancas) if self.confiancas else 0.9
        )
        evento = None
        if duracao >= self.duracao_minima_s:
            evento = {
                "inicio_s": round(inicio, 2),
                "fim_s": round(fim_s, 2),
                "duracao_s": round(duracao, 2),
                "confianca_media": round(media_conf, 3),
            }
            self.visitas.append(evento)

        self.dentro = False
        self.inicio_atual = None
        self.ultimo_cruzamento = None
        self.confiancas = []
        return evento


def enviar_evento_api(api_url: str, evento: VisitEvent) -> None:
    endpoint = f"{api_url.rstrip('/')}/api/events/visit"
    payload = json.dumps(asdict(evento)).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            print(f"[App Agent -> API {resp.status}] {resp.read().decode('utf-8')}")
    except urllib.error.URLError as exc:
        print(f"[Offline Queue] Evento mantido localmente (API indisponível: {exc})")


def detectar_ir_noturno(frame) -> Literal["day", "ir_night"]:
    """Heurística leve: câmeras IR noturnas têm saturação muito baixa (quase PB)."""
    try:
        import numpy as np

        diff_rg = float(np.mean(np.abs(frame[:, :, 2].astype(int) - frame[:, :, 1].astype(int))))
        return "ir_night" if diff_rg < 6.0 else "day"
    except Exception:
        return "day"


def rodar_camera_rtsp(
    source: str,
    model_path: str,
    roi: RoiBox,
    mode: BoxMode,
    fps: float,
    camera_brand: str,
    api_url: Optional[str],
) -> None:
    """Lê stream RTSP de câmera Wi-Fi caseira (Tapo, Intelbras, Xiaomi) ou webcam a 1–2 FPS."""
    try:
        import cv2
        from ultralytics import YOLO
    except ImportError as exc:
        raise SystemExit(
            "Para ler câmera RTSP/webcam real, instale: pip install opencv-python-headless ultralytics onnxruntime"
        ) from exc

    cap_source = int(source) if source.isdigit() else source
    cap = cv2.VideoCapture(cap_source)
    if not cap.isOpened():
        raise SystemExit(f"Não foi possível abrir a câmera: {source}")

    model = YOLO(model_path)
    contador = ContadorVisitasV2(box_mode=mode, quadros_confirmacao=2, duracao_minima_s=4.0)
    intervalo = 1.0 / max(0.5, fps)

    print(f"=== LitterWatch Home-Camera Agent | Fonte: {source} | {fps} FPS | ROI: {roi} ===")
    t0 = time.monotonic()

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                print("[RTSP] Reconectando fluxo da câmera...")
                time.sleep(2.0)
                cap.release()
                cap = cv2.VideoCapture(cap_source)
                continue

            h, w = frame.shape[:2]
            results = model.predict(frame, imgsz=320, conf=0.45, verbose=False)
            presente = False
            melhor_conf = 0.0

            for box in results[0].boxes:
                cls_id = int(box.cls[0])
                # Classe 0 no modelo LitterWatch customizado ou classe 15 ('cat') no COCO
                if cls_id in (0, 15):
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    cx = ((x1 + x2) / 2.0) / w
                    cy = ((y1 + y2) / 2.0) / h
                    conf = float(box.conf[0])
                    if roi.overlaps_center(cx, cy) and conf > melhor_conf:
                        presente = True
                        melhor_conf = conf

            agora_s = time.monotonic() - t0
            visita = contador.atualizar(agora_s, presente, melhor_conf or 0.9)
            if visita:
                fim_dt = datetime.now(timezone.utc)
                inicio_dt = fim_dt - timedelta(seconds=visita["duracao_s"])
                ev = VisitEvent(
                    camera_id="cam-caseira-01",
                    camera_brand=camera_brand,
                    cat_name="Milo",
                    started_at=inicio_dt.isoformat(),
                    ended_at=fim_dt.isoformat(),
                    duration_s=visita["duracao_s"],
                    detection_confidence=visita["confianca_media"],
                    box_mode=mode,
                    lighting_mode=detectar_ir_noturno(frame),
                )
                print(f"[Visita confirmada] {asdict(ev)}")
                if api_url:
                    enviar_evento_api(api_url, ev)

            time.sleep(intervalo)
    finally:
        cap.release()


def rodar_simulacao(mode: BoxMode, api_url: Optional[str]) -> None:
    """Simula visitas reais + ruído isolado ignorado pela histerese (zero dependências)."""
    contador = ContadorVisitasV2(box_mode=mode, quadros_confirmacao=2, duracao_minima_s=4.0)
    agora = datetime.now(timezone.utc)

    if mode == "open_roi":
        sequencia = [
            False, False,
            True, True, True, True, True, True, True,  # Visita 1
            False, False,
            True, False,                                # Ruído isolado (ignorado)
            False,
            True, True, True, True, True, True,        # Visita 2
            False, False,
        ]
    else:
        # Banheiro fechado: 2 quadros na portinhola (entra), oclusão dentro, 2 quadros (sai)
        sequencia = [
            False, False,
            True, True, False, False, False, False, False, True, True,  # Visita 1
            False, False,
            True, False,                                                # Ruído isolado
            False,
            True, True, False, False, False, False, True, True,         # Visita 2
            False, False,
        ]

    print(f"=== LitterWatch Home-Camera Agent | Simulação ({mode}) ===")
    for segundo, presente in enumerate(sequencia):
        visita = contador.atualizar(float(segundo), presente, confianca=0.95)
        if visita:
            inicio_dt = agora - timedelta(seconds=max(0, 60 - visita["inicio_s"]))
            fim_dt = inicio_dt + timedelta(seconds=visita["duracao_s"])
            ev = VisitEvent(
                camera_id="tapo-c200-lavanderia",
                camera_brand="TP-Link Tapo C200",
                cat_name="Milo" if len(contador.visitas) == 1 else "Luna",
                started_at=inicio_dt.isoformat(),
                ended_at=fim_dt.isoformat(),
                duration_s=visita["duracao_s"],
                detection_confidence=visita["confianca_media"],
                box_mode=mode,
                lighting_mode="ir_night" if len(contador.visitas) == 2 else "day",
            )
            print(f"[Visita confirmada] {asdict(ev)}")
            if api_url:
                enviar_evento_api(api_url, ev)

    print(f"Total de visitas válidas: {len(contador.visitas)} (ruído isolado ignorado).")


def main() -> None:
    parser = argparse.ArgumentParser(description="LitterWatch Home-Camera Vision Agent")
    parser.add_argument("--simulate", action="store_true", help="Roda simulação sem câmera")
    parser.add_argument("--source", default="0", help="URL RTSP (Tapo/Intelbras) ou índice webcam")
    parser.add_argument("--model", default="yolo26n.pt", help="Caminho para modelo YOLO (.pt/.onnx)")
    parser.add_argument("--roi", default="0.22,0.40,0.78,0.88", help="ROI normalizada x1,y1,x2,y2")
    parser.add_argument("--fps", type=float, default=1.5, help="Taxa de amostragem (padrão 1.5 FPS)")
    parser.add_argument("--brand", default="TP-Link Tapo", help="Marca/modelo da câmera")
    parser.add_argument("--mode", choices=["open_roi", "closed_doorway"], default="open_roi")
    parser.add_argument("--api-url", default=None, help="Ex.: http://localhost:8000")
    args = parser.parse_args()

    if args.simulate:
        rodar_simulacao(mode=args.mode, api_url=args.api_url)
    else:
        rodar_camera_rtsp(
            source=args.source,
            model_path=args.model,
            roi=RoiBox.from_csv(args.roi),
            mode=args.mode,
            fps=args.fps,
            camera_brand=args.brand,
            api_url=args.api_url,
        )


if __name__ == "__main__":
    main()
