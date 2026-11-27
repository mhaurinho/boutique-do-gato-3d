import React, { useEffect, useState } from 'react';
import { Flame, Plus, Sparkles, Timer } from 'lucide-react';
import { Product } from '../types';

interface BlackWeekBannerProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export const BlackWeekBanner: React.FC<BlackWeekBannerProps> = ({
  products,
  onAddToCart,
  onSelectProduct,
}) => {
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 38, seconds: 42 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { days: Math.max(0, prev.days - 1), hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const flashDeals = products.filter((p) => p.isBlackWeek);

  return (
    <section
      id="black-week"
      className="relative overflow-hidden bg-gradient-to-br from-[#F98121] via-[#E56A0D] to-[#C84E06] py-16 text-white"
    >
      {/* Decorative geometric background rings */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#0899AA]/35 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Live Countdown */}
        <div className="mb-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#090C10]/25 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] backdrop-blur-md">
              <Flame className="h-4 w-4 text-[#FFE082]" />
              <span>Ofertas Relâmpago • Black Week</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Preços especiais por tempo limitado
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/90 sm:text-base">
              Seleção exclusiva de rações úmidas <strong>Tiki Cat®</strong> e areias biodegradáveis{' '}
              <strong>Cat&apos;s Best</strong> com até <strong>24% OFF</strong>.
            </p>
          </div>

          {/* Countdown Blocks */}
          <div className="flex items-center gap-2.5 rounded-[25px] bg-[#090C10]/30 p-3 backdrop-blur-md border border-white/20">
            <Timer className="ml-1 hidden h-5 w-5 text-[#FFE082] sm:block" />
            {[
              { label: 'DIAS', value: timeLeft.days },
              { label: 'HRS', value: timeLeft.hours },
              { label: 'MIN', value: timeLeft.minutes },
              { label: 'SEG', value: timeLeft.seconds },
            ].map((t) => (
              <div
                key={t.label}
                className="flex min-w-[54px] flex-col items-center rounded-2xl bg-[#090C10]/70 px-3 py-2"
              >
                <span className="font-mono text-xl font-black text-white">
                  {String(t.value).padStart(2, '0')}
                </span>
                <span className="text-[9px] font-bold tracking-widest text-[#FFA252]">
                  {t.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Deals Horizontal Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {flashDeals.map((product) => (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[25px] bg-[#090C10]/85 p-4 backdrop-blur-xl border border-white/15 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_50px_rgba(9,12,16,0.45)]"
            >
              <div>
                <div className="relative mb-3 aspect-square overflow-hidden rounded-2xl bg-white p-3">
                  <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#F98121] px-2.5 py-1 text-[11px] font-black text-white shadow">
                    -{product.discountPercent}%
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    onClick={() => onSelectProduct(product)}
                    className="h-full w-full cursor-pointer object-contain transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                <p className="text-[11px] font-bold uppercase tracking-wider text-[#17B9CC]">
                  {product.brand}
                </p>
                <h3
                  onClick={() => onSelectProduct(product)}
                  className="mt-1 line-clamp-2 cursor-pointer text-sm font-bold leading-snug text-white group-hover:text-[#FFA252]"
                >
                  {product.name}
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10">
                <div className="flex items-baseline gap-2">
                  {product.originalPrice && (
                    <span className="text-xs text-white/45 line-through">
                      R$ {product.originalPrice.toFixed(2).replace('.', ',')}
                    </span>
                  )}
                  <span className="text-lg font-extrabold text-[#FFA252]">
                    R$ {product.price.toFixed(2).replace('.', ',')}
                  </span>
                </div>
                <p className="text-[11px] text-white/55">{product.installments}</p>

                <button
                  onClick={() => onAddToCart(product)}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-extrabold text-[#090C10] transition-all hover:bg-[#17B9CC] hover:text-white active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Garantir Oferta</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-white/85">
          <Sparkles className="h-4 w-4" />
          <span>Estoque sujeito à disponibilidade — expedição prioritária de São Paulo para todo o Brasil.</span>
        </div>
      </div>
    </section>
  );
};
