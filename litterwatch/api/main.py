"""
LitterWatch App Backend API (FastAPI) — Boutique do Gato
--------------------------------------------------------
Recebe eventos leves (1–2 FPS) de câmeras Wi-Fi caseiras (Tapo, Intelbras,
Xiaomi, Ezviz) ou celulares antigos, detecta anomalias comportamentais por gato,
calcula reposição da areia Cat's Best e gera relatório para o veterinário.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="LitterWatch App API — Boutique do Gato",
    version="2.1.0",
    description="Backend Software-First para monitoramento felino em câmeras caseiras.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class VisitPayload(BaseModel):
    camera_id: str
    camera_brand: str = "TP-Link Tapo"
    cat_name: str
    started_at: str
    ended_at: str
    duration_s: float = Field(ge=0)
    detection_confidence: float = Field(ge=0, le=1)
    box_mode: Literal["open_roi", "closed_doorway"] = "open_roi"
    lighting_mode: Literal["day", "ir_night"] = "day"


CAT_BASELINES: dict[str, dict] = {
    "Milo": {"daily_visits": 3.1, "avg_duration_s": 74.0},
    "Luna": {"daily_visits": 2.9, "avg_duration_s": 62.0},
}

VISITS_STORE: list[dict] = []
LITTER_STATE = {
    "product_id": "cats-best-original",
    "product_name": "Cat's Best Original 4,3 kg",
    "visits_since_change": 44,
    "threshold_visits": 50,
}


def avaliar_anomalia(
    cat_name: str, duration_s: float, visitas_hoje: int
) -> tuple[bool, Optional[str]]:
    base = CAT_BASELINES.get(cat_name, {"daily_visits": 3.0, "avg_duration_s": 72.0})
    if visitas_hoje >= int(base["daily_visits"] * 2):
        return (
            True,
            f"Aumento súbito de frequência ({visitas_hoje} visitas hoje vs. média de {base['daily_visits']:.1f}/dia). "
            "Observe sinais de desconforto urinário e consulte um médico-veterinário.",
        )
    if duration_s >= base["avg_duration_s"] * 2.2:
        return (
            True,
            f"Permanência prolongada ({duration_s:.0f}s vs. média de {base['avg_duration_s']:.0f}s). "
            "Pode indicar esforço; monitore de perto e considere avaliação veterinária.",
        )
    return False, None


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "litterwatch-app-api", "version": "2.1.0"}


@app.post("/api/events/visit")
def registrar_visita(payload: VisitPayload) -> dict:
    visitas_cat = [v for v in VISITS_STORE if v["cat_name"] == payload.cat_name]
    visitas_hoje = len(visitas_cat) + 1
    is_anomaly, anomaly_reason = avaliar_anomalia(
        payload.cat_name, payload.duration_s, visitas_hoje
    )

    record = {
        **payload.model_dump(),
        "id": f"vis-{len(VISITS_STORE) + 1:04d}",
        "is_anomaly": is_anomaly,
        "anomaly_reason": anomaly_reason,
        "received_at": datetime.now(timezone.utc).isoformat(),
    }
    VISITS_STORE.insert(0, record)
    LITTER_STATE["visits_since_change"] += 1

    needs_litter = LITTER_STATE["visits_since_change"] >= LITTER_STATE["threshold_visits"]
    return {
        "saved": True,
        "visit": record,
        "ethical_notice": "Alertas comportamentais não substituem diagnóstico veterinário.",
        "replenishment": {
            **LITTER_STATE,
            "should_notify_whatsapp": needs_litter,
            "recommended_hydration_products": [
                "fonte-aqua-porcelain",
                "tiki-cat-grill-atum-caranguejo",
                "wanpy-creamy-renal",
            ]
            if is_anomaly
            else [],
        },
    }


@app.get("/api/dashboard")
def dashboard() -> dict:
    return {
        "cats": CAT_BASELINES,
        "recent_visits": VISITS_STORE[:20],
        "litter_status": LITTER_STATE,
    }


@app.get("/api/cats/{cat_name}/vet-report")
def gerar_relatorio_vet(cat_name: str) -> dict:
    visitas = [v for v in VISITS_STORE if v["cat_name"].lower() == cat_name.lower()]
    avg_dur = (
        round(sum(v["duration_s"] for v in visitas) / len(visitas), 1) if visitas else 0.0
    )
    anomalies = [v for v in visitas if v["is_anomaly"]]
    return {
        "cat_name": cat_name,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_recorded_visits": len(visitas),
        "avg_duration_s": avg_dur,
        "anomaly_events": len(anomalies),
        "disclaimer": (
            "Relatório comportamental gerado pelo LitterWatch App (Boutique do Gato). "
            "Uso exclusivo de apoio à triagem clínica pelo médico-veterinário."
        ),
        "visits": visitas[:30],
    }
