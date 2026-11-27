import React, { useRef, useState } from 'react';
import { Box, Plus, Star } from 'lucide-react';
import { Product } from '../types';

interface ProductCard3DProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onInspect3D: (product: Product) => void;
  onOpenModal: (product: Product) => void;
}

export const ProductCard3D: React.FC<ProductCard3DProps> = ({
  product,
  onAddToCart,
  onInspect3D,
  onOpenModal,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 10,
      rotateY: (x - 0.5) * 10,
      glareX: x * 100,
      glareY: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 0.18s ease-out',
      }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-[25px] border border-[#22262C]/10 bg-white p-4 shadow-[0_12px_35px_rgba(15,23,42,0.06)] hover:shadow-[0_24px_60px_rgba(8,153,170,0.16)]"
    >
      {/* Dynamic cursor glare */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(249,129,33,0.11), transparent 58%)`,
        }}
      />

      <div>
        {/* Image Frame */}
        <div
          onClick={() => onOpenModal(product)}
          className="relative mb-4 aspect-square cursor-pointer overflow-hidden rounded-[20px] bg-[#FAF6F0] p-4"
        >
          {product.badge && (
            <span
              className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow ${
                product.isBlackWeek ? 'bg-[#F98121]' : 'bg-[#0899AA]'
              }`}
            >
              {product.badge}
            </span>
          )}

          {/* Quick 3D Inspect Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect3D(product);
            }}
            title="Explorar em 3D"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#090C10]/85 text-white opacity-90 shadow-md transition-all hover:scale-110 hover:bg-[#F98121]"
          >
            <Box className="h-4 w-4" />
          </button>

          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
          />
        </div>

        {/* Brand & Rating */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0899AA]">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#22262C]/70">
            <Star className="h-3.5 w-3.5 fill-[#F98121] text-[#F98121]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Product Name */}
        <h3
          onClick={() => onOpenModal(product)}
          className="mt-1.5 line-clamp-2 cursor-pointer font-display text-lg font-semibold leading-snug text-[#161B22] transition-colors group-hover:text-[#0899AA]"
        >
          {product.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
          {product.description}
        </p>
      </div>

      {/* Price & CTA */}
      <div className="mt-5 border-t border-[#22262C]/8 pt-4">
        <div className="flex items-end justify-between">
          <div>
            {product.originalPrice && (
              <span className="block text-xs text-slate-400 line-through">
                R$ {product.originalPrice.toFixed(2).replace('.', ',')}
              </span>
            )}
            <span className="text-xl font-extrabold text-[#161B22]">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </span>
            <span className="block text-[11px] text-slate-500">{product.installments}</span>
          </div>

          <button
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F98121] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(249,129,33,0.3)] transition-all hover:bg-[#0899AA] hover:shadow-[0_8px_20px_rgba(8,153,170,0.35)] active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Adicionar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
