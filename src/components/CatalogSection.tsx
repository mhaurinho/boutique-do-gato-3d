import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { CategoryId, Product } from '../types';
import { ProductCard3D } from './ProductCard3D';

interface CatalogSectionProps {
  products: Product[];
  searchQuery: string;
  onClearSearch: () => void;
  onAddToCart: (product: Product) => void;
  onInspect3D: (product: Product) => void;
  onOpenModal: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  searchQuery,
  onClearSearch,
  onAddToCart,
  onInspect3D,
  onOpenModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('todos');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = selectedCategory === 'todos' || p.category === selectedCategory;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'discount')
      return [...list].sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section id="catalogo" className="bg-[#FAF6F0] py-24 text-[#161B22]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0899AA]/12 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#0899AA]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Curadoria Boutique do Gato</span>
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#161B22] sm:text-5xl">
              Catálogo Completo para Gatinhos Sortudos
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#4B5563] sm:text-base">
              Passe o mouse nos cards para interação tátil 3D ou clique no ícone de cubo para
              inspecionar qualquer item em nossa mesa giratória WebGL.
            </p>
          </div>

          {/* Sort dropdown */}
          <div className="flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-full border border-[#22262C]/15 bg-white px-4 py-2.5 shadow-sm md:self-auto">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#0899AA]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="whitespace-nowrap bg-transparent pr-1 text-xs font-bold text-[#161B22] outline-none"
            >
              <option value="featured">Ordenar: Curadoria</option>
              <option value="discount">Maior Desconto</option>
              <option value="price-asc">Menor Preço</option>
              <option value="price-desc">Maior Preço</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mb-8 flex flex-wrap gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-[25px] px-5 py-2.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#0899AA] text-white shadow-[0_10px_24px_rgba(8,153,170,0.3)]'
                    : 'border border-[#22262C]/10 bg-white text-[#22262C] hover:border-[#F98121] hover:text-[#F98121]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Active search notice */}
        {searchQuery && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-[#0899AA]/30 bg-[#0899AA]/10 px-5 py-3 text-sm">
            <span>
              Mostrando <strong>{filteredProducts.length}</strong> resultado(s) para{' '}
              <strong>&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              onClick={onClearSearch}
              className="text-xs font-extrabold text-[#0899AA] underline hover:text-[#F98121]"
            >
              Limpar busca
            </button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard3D
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onInspect3D={onInspect3D}
                onOpenModal={onOpenModal}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[30px] border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="font-display text-2xl font-semibold text-[#161B22]">
              Nenhum produto encontrado
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Tente outro termo ou explore todas as categorias da Boutique do Gato.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('todos');
                onClearSearch();
              }}
              className="mt-5 rounded-full bg-[#F98121] px-6 py-3 text-xs font-extrabold text-white"
            >
              Ver Catálogo Completo
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
