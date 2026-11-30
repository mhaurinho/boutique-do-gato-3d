# Central Boutique do Gato (Boutique OS) — Super-App Felino + Câmeras IA

> **Proposta:** Uma **Central completa para tutores de gatos** unindo em um único produto:
> 1. **Câmeras Caseiras IA (Multi-Estação):** Caixa de Areia (*LitterWatch*), Fonte de Água (*HydraWatch*) e Comedouro (*NutriWatch*) em câmeras Wi-Fi (**TP-Link Tapo, Intelbras, Xiaomi, Ezviz**) ou **celular antigo** a 1–2 FPS.
> 2. **Gatos, Vacinas & Prontuário:** cadastro multi-gato, carteira de vacinas/vermífugos e Dossiê Vet completo em 1 clique.
> 3. **Despensa Inteligente:** estimativa automática de estoque de *Cat's Best*, *Tiki Cat*, *Wanpy* e *Bioefitech* com reposição em 1 clique no PIX.
> 4. **Vitrine & Showroom 3D Boutique do Gato:** e-commerce 3D (`boutique-do-gato-3d`) embutido na mesma experiência e sacola.
>
> **Posicionamento Ético:** Monitoramento comportamental para apoio à observação do tutor. **Não realiza diagnóstico veterinário.**

---

## 1. Por que Software-First + Câmeras Caseiras?

- **Zero custo de hardware/estoque/ANATEL:** qualquer câmera Wi-Fi de R\$ 120–160 (ou celular parado na gaveta) vira uma estação inteligente.
- **Processamento a 1–2 FPS (Margem SaaS > 80%):** visitas à caixa duram 30–120s; não há necessidade de processar 30 FPS nem enviar vídeo contínuo para a nuvem.
- **Flywheel Boutique do Gato:**
  - **Plano Grátis:** 1 câmera + 1 gato + 7 dias (aquisição orgânica para toda a base de clientes).
  - **LitterWatch Plus (R\$ 19,90/mês no anual):** multi-gato (Re-ID), histórico 90 dias, alertas no WhatsApp, relatório para veterinário + 5% OFF extra em areias.
  - **Clube Cat's Best:** assinantes de entrega mensal de areia **ganham o LitterWatch Plus grátis**.

---

## 2. Arquitetura do Fluxo (1–2 FPS Local + Nuvem Leve)

```text
[Câmera Wi-Fi Caseira (Tapo / Intelbras / Xiaomi / ONVIF)]    OU    [Celular Antigo (PWA / App)]
                         │ RTSP (substream 360p/480p)                        │ Câmera local
                         ▼                                                   ▼
      [Agente Local / App Background (1–2 FPS • ONNX Runtime • YOLO26n + ByteTrack + ROI)]
      • Vídeo 100% na rede local (privacidade total)
      • Histerese de confirmação anti-ruído (ContadorVisitasV2)
      • Só envia JSON da visita + 1 snapshot/clipe curto (10s)
                         │
                         ▼
       [FastAPI + Supabase (PostgreSQL + Auth + Realtime + pgvector)]
       • Re-ID multi-gato (embeddings DINOv2 em pgvector)
       • Baseline comportamental individual (14–30 dias)
       • Contador de visitas para reposição automática Cat's Best
                         │
            ┌────────────┴────────────┐
            ▼                         ▼
[App Mobile / Web Boutique]   [WhatsApp Concierge Boutique]
• Editor de ROI na câmera     • Alerta comportamental ético
• Timeline + gráfico 7–90d    • Reposição Cat's Best em 1 clique (PIX)
• Relatório PDF p/ Vet        • Curadoria preventiva de hidratação
```

---

## 3. Dois Modos de Detecção (Caixa Aberta e Fechada)

| Modo | Caixa | Estratégia de CV |
| :--- | :--- | :--- |
| **`open_roi`** | Bandeja / Caixa aberta | Usuário desenha a ROI retangular/poligonal da caixa na tela. YOLO + ByteTrack confirmam entrada/saída com histerese (`quadros_confirmacao = 2`). |
| **`closed_doorway`** | Banheiro Fechado (ex.: Stefanplast) | Usuário posiciona a ROI na **área da portinhola**. O detector rastreia o cruzamento de entrada e o cruzamento de saída (ou oclusão temporizada) sem precisar enxergar dentro da tampa. |

---

## 4. Como rodar o Agente RTSP / Webcam localmente

```bash
# 1. Instalar dependências
pip install -r litterwatch/requirements.txt

# 2. Subir a API FastAPI (porta 8000)
uvicorn litterwatch.api.main:app --reload --port 8000

# 3. Modo simulação (sem câmera)
python litterwatch/edge/agent.py --simulate --api-url http://localhost:8000

# 4. Modo câmera Wi-Fi real (ex.: TP-Link Tapo substream leve)
python litterwatch/edge/agent.py \
  --source "rtsp://usuario:senha@192.168.1.50:554/stream2" \
  --roi 0.22,0.40,0.78,0.88 \
  --fps 1.5 \
  --mode open_roi \
  --api-url http://localhost:8000

# 5. Modo webcam local (índice 0)
python litterwatch/edge/agent.py --source 0 --fps 1.5 --roi 0.22,0.40,0.78,0.88
```
