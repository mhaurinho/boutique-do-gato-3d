import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, PackageCheck, Plus, Sparkles } from 'lucide-react';
import { BRAND_INFO, CONCIERGE_PROFILES } from '../data/products';
import { Product } from '../types';

interface ConciergeSectionProps {
  products: Product[];
  onAddKit: (items: Product[]) => void;
  onAddSingle: (item: Product) => void;
}

export const ConciergeSection: React.FC<ConciergeSectionProps> = ({
  products,
  onAddKit,
  onAddSingle,
}) => {
  const [selectedId, setSelectedId] = useState(CONCIERGE_PROFILES[0].id);

  const activeProfile =
    CONCIERGE_PROFILES.find((p) => p.id === selectedId) ?? CONCIERGE_PROFILES[0];

  const kitProducts = activeProfile.productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const kitTotal = kitProducts.reduce((acc, p) => acc + p.price, 0);
  const kitPixTotal = kitTotal * 0.95;

  return (
    <section
      id="concierge"
      className="relative overflow-hidden bg-[#0B1017] py-24 text-white noise-overlay"
    >
      {/* Dynamic color aura */}
      <div
        className="pointer-events-none absolute -right-28 top-12 h-[420px] w-[420px] rounded-full opacity-20 blur-[130px] transition-colors duration-700"
        style={{ backgroundColor: activeProfile.color }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F98121]/40 bg-[#F98121]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#FFA252]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Concierge Commerce Interativo</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-5xl">
            Qual desafio seu gato vive hoje?{' '}
            <span className="text-gradient-warm italic">Nós montamos a curadoria.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
            Assim como no nosso atendimento consultivo de pet shop de bairro, selecione a necessidade
            do seu bichano para receber um protocolo testado e aprovado pela equipe da Boutique do
            Gato.
          </p>
        </div>

        {/* Profile Selector Pills */}
        <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CONCIERGE_PROFILES.map((profile) => {
            const active = profile.id === activeProfile.id;
            return (
              <button
                key={profile.id}
                onClick={() => setSelectedId(profile.id)}
                className={`group flex flex-col justify-between rounded-[22px] border p-4 text-left transition-all duration-300 ${
                  active
                    ? 'border-[#F98121] bg-gradient-to-br from-[#F98121]/20 to-[#0899AA]/15 shadow-[0_14px_35px_rgba(249,129,33,0.18)]'
                    : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                }`}
              >
                <span className="text-2xl">{profile.emoji}</span>
                <div className="mt-3">
                  <p className="text-sm font-bold text-white">{profile.title}</p>
                  <p className="mt-1 text-[11px] leading-snug text-white/60">{profile.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Curated Recommendation Box */}
        <motion.div
          key={activeProfile.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-[30px] border border-white/12 bg-[#121925]/90 p-6 shadow-2xl sm:p-8"
        >
          <div className="mb-7 flex flex-col justify-between gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#17B9CC]">
                Parecer do Concierge Felino
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                &ldquo;{activeProfile.advice}&rdquo;
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
              <button
                onClick={() => onAddKit(kitProducts)}
                className="inline-flex items-center justify-center gap-2 rounded-[25px] bg-[#F98121] px-6 py-3.5 text-xs font-extrabold text-white shadow-[0_12px_30px_rgba(249,129,33,0.38)] transition-all hover:bg-[#FFA252] active:scale-95"
              >
                <PackageCheck className="h-4 w-4" />
                <span>
                  Adicionar Kit (R$ {kitPixTotal.toFixed(2).replace('.', ',')} no PIX)
                </span>
              </button>

              <a
                href={`https://api.whatsapp.com/send?l=pt&phone=${BRAND_INFO.whatsappNumber}&text=${encodeURIComponent(
                  `Olá! Fiz o Concierge Felino no site para "${activeProfile.title}" e gostaria de tirar uma dúvida sobre meu gato.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[25px] border border-[#0899AA]/55 bg-[#0899AA]/15 px-5 py-3 text-xs font-bold text-[#5EEAD4] transition-colors hover:bg-[#0899AA] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Falar com Especialista no WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Recommended Kit Products */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {kitProducts.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#0B1017]/80 p-4 transition-colors hover:border-[#0899AA]/50"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-2">
                  <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#090C10] text-[10px] font-bold text-[#FFA252]">
                    {idx + 1}
                  </span>
                  <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#17B9CC]">
                    {item.brand}
                  </p>
                  <h4 className="line-clamp-2 text-xs font-bold text-white">{item.name}</h4>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#FFA252]">
                      R$ {item.price.toFixed(2).replace('.', ',')}
                    </span>
                    <button
                      onClick={() => onAddSingle(item)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#F98121]"
                    >
                      <Plus className="h-3 w-3" />
                      Item
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
