import React, { useState } from 'react';
import { Check, Instagram, Mail, MapPin, MessageCircle, Send, Youtube } from 'lucide-react';
import { BRAND_INFO } from '../data/products';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-white/10 bg-[#090C10] text-white">
      {/* Newsletter Banner */}
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#0899AA] via-[#077E8C] to-[#0D2130] p-8 sm:p-10">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFE082]">
                Clube dos Gatinhos Sortudos
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Receba novidades, dicas de wellness felino e ofertas antecipadas
              </h3>
            </div>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md">
                <Check className="h-5 w-5 text-[#FFE082]" />
                <span>Cadastro confirmado! Bem-vindo(a) à família gateira.</span>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletter}
                className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu melhor e-mail..."
                  className="flex-1 rounded-full border border-white/25 bg-black/25 px-5 py-3.5 text-sm text-white placeholder-white/60 outline-none focus:border-[#F98121]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F98121] px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition-all hover:bg-[#FFA252]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Inscrever</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_INFO.logoSealUrl}
              alt="Boutique do Gato"
              className="h-12 w-12 rounded-full border border-[#F98121]/50 object-cover"
            />
            <div>
              <p className="font-display text-lg font-bold">
                Boutique <span className="text-[#F98121]">do Gato</span>
              </p>
              <p className="text-[11px] text-[#17B9CC]">Especializada em Felinos desde 2012</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-white/60">
            Loja pioneira no segmento dos felinos no Brasil. Curadoria internacional premium,
            enriquecimento ambiental e atendimento humano via Concierge Commerce.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href="https://www.instagram.com/boutiquedogato"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:border-[#F98121] hover:text-[#F98121]"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://www.youtube.com/user/BoutiquedoGato"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:border-[#F98121] hover:text-[#F98121]"
            >
              <Youtube className="h-4 w-4" />
            </a>
            <a
              href={`https://api.whatsapp.com/send?l=pt&phone=${BRAND_INFO.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:border-[#0899AA] hover:text-[#17B9CC]"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#F98121]">
            Navegação
          </h4>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li>
              <a href="#showroom-3d" className="hover:text-white">
                Showroom Interativo 3D 360°
              </a>
            </li>
            <li>
              <a href="#black-week" className="hover:text-white">
                Ofertas Black Week
              </a>
            </li>
            <li>
              <a href="#catalogo" className="hover:text-white">
                Catálogo Completo
              </a>
            </li>
            <li>
              <a href="#concierge" className="hover:text-white">
                Concierge Felino
              </a>
            </li>
            <li>
              <a href="#quem-somos" className="hover:text-white">
                Quem Somos • CEO {BRAND_INFO.founder}
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#17B9CC]">
            Atendimento Concierge
          </h4>
          <ul className="space-y-3 text-xs text-white/70">
            <li className="flex items-start gap-2.5">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F98121]" />
              <span>
                WhatsApp: <strong className="text-white">{BRAND_INFO.whatsappDisplay}</strong>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#17B9CC]" />
              <span>{BRAND_INFO.email}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F98121]" />
              <span>{BRAND_INFO.address}</span>
            </li>
            <li className="text-[11px] text-white/50">{BRAND_INFO.hours}</li>
          </ul>
        </div>

        {/* Payment & Trust */}
        <div>
          <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#F98121]">
            Pagamento &amp; Segurança
          </h4>
          <div className="flex flex-wrap gap-2">
            {['PIX 5% OFF', 'Visa', 'Mastercard', 'Amex', 'Elo', 'Até 12x'].map((badge) => (
              <span
                key={badge}
                className="rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/80"
              >
                {badge}
              </span>
            ))}
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-white/50">
            CNPJ: {BRAND_INFO.cnpj}
            <br />
            Loja Protegida • Google Safe Browsing • {BRAND_INFO.reviewsTotal}+ Avaliações Reais
          </p>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 py-6 text-center text-[11px] text-white/45">
        © {new Date().getFullYear()} Boutique do Gato — Reimaginada com React, Three.js &amp; WebGL
        Shaders.
      </div>
    </footer>
  );
};
