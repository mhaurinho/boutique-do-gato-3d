import React from 'react';
import { motion } from 'framer-motion';
import { Check, Move3d, ShoppingBag, Sparkles, ZoomIn } from 'lucide-react';
import { Product } from '../types';
import { ProductShowroom3D } from './three/ProductShowroom3D';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

interface Showroom3DSectionProps {
  featuredProducts: Product[];
  activeProduct: Product;
  onSelectActive: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const Showroom3DSection: React.FC<Showroom3DSectionProps> = ({
  featuredProducts,
  activeProduct,
  onSelectActive,
  onAddToCart,
}) => {
  const pixPrice = activeProduct.price * 0.95;

  return (
    <section
      id="showroom-3d"
      className="relative overflow-hidden bg-[#090C10] py-24 text-white noise-overlay"
    >
      {/* Ambient radial glow matching active product */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[140px] transition-colors duration-700"
        style={{ backgroundColor: activeProduct.accentColor }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0899AA]/40 bg-[#0899AA]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#17B9CC]">
              <Move3d className="h-3.5 w-3.5" />
              <span>Atelier Interativo WebGL</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              Inspecione nossos ícones em{' '}
              <span className="text-gradient-warm inline-block pr-2 italic">3D 360°</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            Gire, aproxime e explore cada detalhe dos produtos mais amados pelos tutores brasileiros
            em nossa mesa giratória WebGL em tempo real.
          </p>
        </div>

        {/* Main Interactive Stage */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 3D Canvas Viewport */}
          <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#0D121A] shadow-[0_30px_80px_rgba(0,0,0,0.6)] lg:col-span-7">
            <div className="h-[430px] w-full sm:h-[520px]">
              <WebGLErrorBoundary>
                <ProductShowroom3D
                  modelType={activeProduct.model3D}
                  accentColor={activeProduct.accentColor}
                />
              </WebGLErrorBoundary>
            </div>

            {/* Viewport HUD Hints */}
            <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full bg-black/55 px-3.5 py-1.5 text-[11px] font-semibold text-white/85 backdrop-blur-md border border-white/10">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeProduct.accentColor }}
              />
              <span>{activeProduct.brand} • Modelo Interativo</span>
            </div>

            <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/65">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 backdrop-blur-md border border-white/10">
                <Move3d className="h-3.5 w-3.5 text-[#F98121]" />
                Arraste para girar 360°
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 backdrop-blur-md border border-white/10">
                <ZoomIn className="h-3.5 w-3.5 text-[#17B9CC]" />
                Scroll para aproximar
              </span>
            </div>
          </div>

          {/* Product Details + Selector Panel */}
          <motion.div
            key={activeProduct.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col justify-between rounded-[30px] border border-white/10 bg-[#111722]/90 p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              {/* Real Product Thumbnail + Brand */}
              <div className="mb-5 flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white p-2 shadow-lg">
                  <img
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#F98121]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFA252]">
                    {activeProduct.categoryLabel}
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-white">
                    {activeProduct.name}
                  </h3>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-white/75">{activeProduct.description}</p>

              {/* Highlights */}
              <ul className="mt-5 space-y-2.5">
                {activeProduct.highlights.map((hl, idx) => (
                  <li key={idx} className="flex items-center gap-2.5 text-sm text-white/90">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0899AA]/20 text-[#17B9CC]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pricing & CTA */}
            <div className="mt-8 border-t border-white/10 pt-6">
              <div className="flex items-end justify-between">
                <div>
                  {activeProduct.originalPrice && (
                    <span className="block text-xs text-white/45 line-through">
                      R$ {activeProduct.originalPrice.toFixed(2).replace('.', ',')}
                    </span>
                  )}
                  <span className="font-display text-3xl font-bold text-white">
                    R$ {activeProduct.price.toFixed(2).replace('.', ',')}
                  </span>
                  <span className="block text-xs font-semibold text-[#17B9CC]">
                    R$ {pixPrice.toFixed(2).replace('.', ',')} no PIX (5% OFF) •{' '}
                    {activeProduct.installments}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onAddToCart(activeProduct)}
                className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-[25px] bg-gradient-to-r from-[#F98121] to-[#E56A0D] py-4 text-sm font-extrabold text-white shadow-[0_14px_34px_rgba(249,129,33,0.35)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Adicionar à Sacola</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Selector Strip for All 3D Showcase Icons */}
        <div className="mt-8">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white/50">
            <Sparkles className="h-3.5 w-3.5 text-[#F98121]" />
            <span>Escolha um ícone da curadoria para girar em 3D</span>
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {featuredProducts.map((item) => {
              const isSelected = item.id === activeProduct.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectActive(item)}
                  className={`flex shrink-0 items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#F98121] bg-[#F98121]/15 shadow-[0_0_24px_rgba(249,129,33,0.22)]'
                      : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                  }`}
                >
                  <div className="h-11 w-11 overflow-hidden rounded-xl bg-white p-1">
                    <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                  </div>
                  <div className="max-w-[165px]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#17B9CC]">
                      {item.brand}
                    </p>
                    <p className="truncate text-xs font-bold text-white">{item.name}</p>
                    <p className="text-[11px] font-semibold text-[#FFA252]">
                      R$ {item.price.toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
