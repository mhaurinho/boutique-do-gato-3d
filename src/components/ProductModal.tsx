import React, { useState } from 'react';
import { Box, Check, Image as ImageIcon, ShoppingBag, Star, X } from 'lucide-react';
import { Product } from '../types';
import { ProductShowroom3D } from './three/ProductShowroom3D';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant?: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onAddToCart }) => {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);

  if (!product) return null;

  const activeVariant = selectedVariant ?? product.variants?.[0];
  const pixPrice = product.price * 0.95;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-[30px] border border-white/15 bg-[#0F151F] text-white shadow-2xl md:grid-cols-12"
      >
        <button
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#F98121]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Visual Area (Photo <-> Interactive 3D Toggle) */}
        <div className="relative flex flex-col justify-between bg-[#0A0E15] p-5 md:col-span-6">
          <div className="h-[310px] w-full overflow-hidden rounded-2xl bg-white/5 sm:h-[380px]">
            {viewMode === '3d' ? (
              <WebGLErrorBoundary>
                <ProductShowroom3D
                  modelType={product.model3D}
                  accentColor={product.accentColor}
                />
              </WebGLErrorBoundary>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-white p-6">
                <img
                  src={product.image}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              onClick={() => setViewMode('photo')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                viewMode === 'photo'
                  ? 'bg-white text-[#090C10]'
                  : 'bg-white/10 text-white/75 hover:bg-white/15'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Foto Oficial
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                viewMode === '3d'
                  ? 'bg-[#0899AA] text-white'
                  : 'bg-white/10 text-white/75 hover:bg-white/15'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              Inspecionar em 3D 360°
            </button>
          </div>
        </div>

        {/* Right Product Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#0899AA]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#17B9CC]">
                {product.brand}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FFA252]">
                <Star className="h-3.5 w-3.5 fill-[#F98121] text-[#F98121]" />
                {product.rating.toFixed(1)} ({product.reviewsCount})
              </span>
            </div>

            <h3 className="mt-3 font-display text-2xl font-semibold leading-tight text-white">
              {product.name}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-white/75">{product.description}</p>

            {/* Variants if available */}
            {product.variants && product.variants.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/60">
                  Escolha a cor/variação:
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v}
                      onClick={() => setSelectedVariant(v)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-all ${
                        activeVariant === v
                          ? 'border-[#F98121] bg-[#F98121]/20 text-white'
                          : 'border-white/15 bg-white/5 text-white/70 hover:border-white/30'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ul className="mt-5 space-y-2">
              {product.highlights.map((h, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-white/85">
                  <Check className="h-4 w-4 text-[#17B9CC]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            {product.originalPrice && (
              <span className="block text-xs text-white/45 line-through">
                De R$ {product.originalPrice.toFixed(2).replace('.', ',')}
              </span>
            )}
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-white">
                R$ {product.price.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-xs font-semibold text-[#17B9CC]">
                R$ {pixPrice.toFixed(2).replace('.', ',')} no PIX
              </span>
            </div>
            <p className="text-xs text-white/55">ou {product.installments} no cartão</p>

            <button
              onClick={() => {
                onAddToCart(product, activeVariant);
                onClose();
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-[25px] bg-[#F98121] py-4 text-sm font-extrabold text-white shadow-[0_14px_34px_rgba(249,129,33,0.4)] transition-all hover:bg-[#FFA252]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Adicionar à Sacola</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
