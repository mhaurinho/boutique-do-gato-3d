# Boutique do Gato — Experiência 3D WebGL

Reimaginação interativa do e-commerce **Boutique do Gato** (`boutiquedogato.com.br`) construída com **React 18**, **TypeScript**, **Three.js / React Three Fiber**, **Shaders GLSL customizados**, **Framer Motion**, **Lenis Smooth Scroll** e **Tailwind CSS**.

## Destaques da Experiência

- **Hero WebGL com Escultura Felina Interativa**:
  - Shader GLSL volumétrico de fundo que reage ao cursor e pulsa ao interagir com o mascote.
  - Gato 3D em PBR cujos olhos e cabeça acompanham o ponteiro do mouse em tempo real, com piscadas naturais, cauda animada, alternância de pelagem (*Ônix*, *Porcelana* e *Âmbar*) e modo carinho com ondas de ronronar em 3D.
- **Showroom 3D 360°**:
  - Mesa giratória WebGL com `OrbitControls` e modelos 3D procedurais interativos (*Banana Yeowww!*, *Tiki Cat® Grill*, *Arranhador Poste 104 cm*, *Fonte Aqua Porcelain*, *Bioefitech Spray*, *Quebra-Cabeça Nina Ottosson*, *Wanpy Creamy* e *Banheiro Stefanplast*).
- **Faixa Black Week ao Vivo**: cronômetro regressivo e ofertas com selos de desconto.
- **Catálogo Completo (18 Produtos Reais)**: filtros por categoria, busca instantânea, ordenação, efeito *3D Tilt* nos cards e modal com alternância entre foto oficial e inspeção 3D.
- **Concierge Felino Interativo**: curadoria por necessidade do gato com adição de kit em 1 clique.
- **Sacola Lateral Completa**: persistência em `localStorage`, cálculo automático de 5% OFF no PIX, parcelamento em até 12x e checkout via WhatsApp Concierge.

## Como rodar localmente

```bash
npm install
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
```
