import React from 'react';
import { Award, Globe, HeartHandshake, Quote, ShieldCheck, Star } from 'lucide-react';
import { BRAND_INFO, FEATURED_BRANDS, REVIEWS } from '../data/products';

export const AboutAndReviewsSection: React.FC = () => {
  return (
    <>
      {/* Infinite Brands Marquee */}
      <section className="overflow-hidden border-y border-white/10 bg-[#0E141E] py-7">
        <div className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-white/45">
          As Melhores Marcas do Mercado Mundial em um só lugar
        </div>
        <div className="relative flex overflow-hidden">
          <div className="flex animate-marquee gap-12 whitespace-nowrap py-2">
            {[...FEATURED_BRANDS, ...FEATURED_BRANDS].map((brand, idx) => (
              <span
                key={idx}
                className="font-display text-xl font-semibold tracking-tight text-white/65 transition-colors hover:text-[#F98121] sm:text-2xl"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial About + Reviews on Warm Cream Canvas */}
      <section id="quem-somos" className="bg-[#FAF6F0] py-24 text-[#161B22]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Editorial Story */}
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F98121]/12 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#D9640C]">
                <span>Nossa História • Desde Maio de 2012</span>
              </span>

              <h2 className="font-display text-3xl font-bold leading-tight text-[#161B22] sm:text-5xl">
                Não vendemos apenas produtos.{' '}
                <span className="text-[#0899AA] italic">Wellness dos gatos</span> em primeiro lugar.
              </h2>

              <p className="text-base leading-relaxed text-[#4B5563]">
                Nascida no Rio de Janeiro após o trabalho social com o projeto{' '}
                <strong>O Gato Carioca</strong> (2011) e liderada pela CEO &amp; Founder{' '}
                <strong>{BRAND_INFO.founder}</strong> ({BRAND_INFO.founderInstagram}), a{' '}
                <strong>Boutique do Gato</strong> tornou-se a loja pioneira nº 1 do Brasil dedicada
                100% exclusivamente aos felinos.
              </p>

              <p className="text-base leading-relaxed text-[#4B5563]">
                Hoje, com expedição ágil em São Paulo para todo o país, unimos a praticidade do
                e-commerce de ponta ao calor humano de um pet shop de bairro — com cada produto
                testado e aprovado nos nossos próprios gatos antes de chegar à vitrine.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-[#22262C]/8">
                  <p className="font-display text-3xl font-bold text-[#F98121]">2012</p>
                  <p className="text-xs font-semibold text-slate-600">Pioneira no segmento felino</p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm border border-[#22262C]/8">
                  <p className="font-display text-3xl font-bold text-[#0899AA]">12+</p>
                  <p className="text-xs font-semibold text-slate-600">Feiras internacionais</p>
                </div>
                <div className="col-span-2 rounded-2xl bg-white p-4 shadow-sm border border-[#22262C]/8 sm:col-span-1">
                  <p className="font-display text-3xl font-bold text-[#161B22]">
                    {BRAND_INFO.reviewsTotal}+
                  </p>
                  <p className="text-xs font-semibold text-slate-600">Avaliações reais</p>
                </div>
              </div>
            </div>

            {/* Right 4 Pillars Bento */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  icon: Globe,
                  title: 'Curadoria Internacional',
                  desc: 'Bagagem de 12 feiras mundiais trazendo o que há de mais inovador na Alemanha, EUA e Europa.',
                  bg: 'bg-[#090C10] text-white',
                  iconColor: 'text-[#17B9CC]',
                },
                {
                  icon: HeartHandshake,
                  title: 'Concierge Commerce',
                  desc: 'Atendimento consultivo pelo WhatsApp para ajudar no manejo, adaptação e saúde do seu bichano.',
                  bg: 'bg-white text-[#161B22] border border-[#22262C]/10',
                  iconColor: 'text-[#F98121]',
                },
                {
                  icon: Award,
                  title: 'Testado na Pele (e nos Pelos)',
                  desc: 'Só vendemos aquilo em que acreditamos e que passou no crivo exigente dos nossos gatos.',
                  bg: 'bg-white text-[#161B22] border border-[#22262C]/10',
                  iconColor: 'text-[#0899AA]',
                },
                {
                  icon: ShieldCheck,
                  title: 'Responsabilidade & Posse',
                  desc: 'Compromisso contínuo com enriquecimento ambiental, educação gateira e bem-estar felino.',
                  bg: 'bg-gradient-to-br from-[#0899AA] to-[#056F7C] text-white',
                  iconColor: 'text-[#FFE082]',
                },
              ].map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <div key={i} className={`rounded-[25px] p-6 shadow-md ${pillar.bg}`}>
                    <Icon className={`h-7 w-7 ${pillar.iconColor}`} />
                    <h3 className="mt-4 font-display text-xl font-semibold">{pillar.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed opacity-80">{pillar.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verified Customer Reviews */}
          <div className="mt-24">
            <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0899AA]">
                  Comunidade Gateira Verificada
                </span>
                <h3 className="mt-2 font-display text-3xl font-bold text-[#161B22] sm:text-4xl">
                  Amada por {BRAND_INFO.reviewsTotal}+ tutores pelo Brasil
                </h3>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold shadow-sm border border-[#22262C]/10">
                <span className="text-[#F98121]">★★★★★</span>
                <span>4.98 / 5.0 média real</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {REVIEWS.slice(0, 3).map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-col justify-between rounded-[25px] border border-[#22262C]/8 bg-white p-6 shadow-[0_12px_32px_rgba(15,23,42,0.05)]"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex gap-0.5 text-[#F98121]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-[#F98121]" />
                        ))}
                      </div>
                      <Quote className="h-6 w-6 text-[#0899AA]/25" />
                    </div>
                    <p className="text-sm leading-relaxed text-[#374151]">&ldquo;{rev.text}&rdquo;</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-sm font-bold text-[#161B22]">{rev.author}</p>
                      <p className="text-[11px] text-slate-500">
                        {rev.city} • {rev.date}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#FAF6F0] px-3 py-1 text-[10px] font-bold text-[#0899AA]">
                      {rev.productTag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
