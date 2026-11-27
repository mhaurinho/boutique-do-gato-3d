import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number, variant?: string) => void;
  onRemove: (productId: string, variant?: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 250;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}) => {
  const [orderCompleted, setOrderCompleted] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const pixTotal = subtotal * 0.95;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const buildWhatsAppCheckoutUrl = () => {
    const lines = items.map(
      (i) =>
        `• ${i.quantity}x ${i.product.name}${i.variant ? ` (${i.variant})` : ''} — R$ ${(
          i.product.price * i.quantity
        )
          .toFixed(2)
          .replace('.', ',')}`
    );
    const msg = `Olá Boutique do Gato! Quero finalizar meu pedido da nova loja 3D:\n\n${lines.join(
      '\n'
    )}\n\nTotal: R$ ${subtotal.toFixed(2).replace('.', ',')} (ou R$ ${pixTotal
      .toFixed(2)
      .replace('.', ',')} no PIX)`;
    return `https://api.whatsapp.com/send?l=pt&phone=${BRAND_INFO.whatsappNumber}&text=${encodeURIComponent(
      msg
    )}`;
  };

  const handleSimulatedCheckout = () => {
    setOrderCompleted(true);
    window.setTimeout(() => {
      onClearCart();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0D121A] text-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#F98121]" />
            <h3 className="font-display text-xl font-semibold">Sua Sacola</h3>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-[#FFA252]">
              {items.reduce((a, b) => a + b.quantity, 0)}
            </span>
          </div>
          <button
            onClick={() => {
              setOrderCompleted(false);
              onClose();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 hover:bg-white/15"
            aria-label="Fechar sacola"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && !orderCompleted && (
          <div className="border-b border-white/10 bg-[#121A26] px-6 py-3.5">
            <div className="mb-1.5 flex items-center gap-2 text-xs">
              <Truck className="h-4 w-4 text-[#17B9CC]" />
              {remainingForFreeShipping > 0 ? (
                <span className="text-white/80">
                  Faltam{' '}
                  <strong className="text-[#FFA252]">
                    R$ {remainingForFreeShipping.toFixed(2).replace('.', ',')}
                  </strong>{' '}
                  para <strong>Entrega Expressa Grátis SP</strong>
                </span>
              ) : (
                <span className="font-bold text-[#5EEAD4]">
                  Parabéns! Você desbloqueou Entrega Expressa Grátis!
                </span>
              )}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F98121] to-[#17B9CC] transition-all duration-500"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderCompleted ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-16 w-16 text-[#17B9CC]" />
              <h4 className="mt-4 font-display text-2xl font-bold">Pedido Recebido!</h4>
              <p className="mt-2 text-sm text-white/70">
                Obrigado por confiar na <strong>Boutique do Gato</strong>. Seu gatinho sortudo vai
                amar essa curadoria! Nossa equipe em São Paulo já prepara sua expedição.
              </p>
              <button
                onClick={() => {
                  setOrderCompleted(false);
                  onClose();
                }}
                className="mt-6 rounded-full bg-[#F98121] px-6 py-3 text-xs font-extrabold text-white"
              >
                Continuar Explorando
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-[#F98121]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="mt-4 font-display text-xl font-semibold">Sua sacola está vazia</p>
              <p className="mt-2 max-w-xs text-xs text-white/60">
                Explore o Showroom 3D ou o Concierge Felino para montar o kit perfeito do seu gato.
              </p>
              <button
                onClick={onClose}
                className="mt-6 rounded-full bg-[#0899AA] px-6 py-3 text-xs font-bold text-white"
              >
                Explorar Produtos
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.variant ?? ''}`}
                  className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#17B9CC]">
                          {item.product.brand}
                        </p>
                        <h4 className="line-clamp-2 text-xs font-bold text-white">
                          {item.product.name}
                        </h4>
                        {item.variant && (
                          <p className="text-[10px] text-white/55">Cor: {item.variant}</p>
                        )}
                      </div>
                      <button
                        onClick={() => onRemove(item.product.id, item.variant)}
                        className="text-white/40 hover:text-red-400"
                        aria-label="Remover item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-2 py-0.5">
                        <button
                          onClick={() => onUpdateQty(item.product.id, -1, item.variant)}
                          className="p-1 text-white/75 hover:text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[16px] text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.product.id, 1, item.variant)}
                          className="p-1 text-white/75 hover:text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#FFA252]">
                        R$ {(item.product.price * item.quantity).toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !orderCompleted && (
          <div className="border-t border-white/10 bg-[#0A0E15] p-6">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-white/65">
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between font-bold text-[#17B9CC]">
                <span>Total no PIX (5% OFF)</span>
                <span>R$ {pixTotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <p className="text-[11px] text-white/45">
                ou em até 12x de R$ {((subtotal * 1.11) / 12).toFixed(2).replace('.', ',')} no cartão
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                onClick={handleSimulatedCheckout}
                className="w-full rounded-[25px] bg-[#F98121] py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_12px_28px_rgba(249,129,33,0.4)] transition-all hover:bg-[#FFA252]"
              >
                Finalizar Pedido Express
              </button>

              <a
                href={buildWhatsAppCheckoutUrl()}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-[25px] border border-[#0899AA]/60 bg-[#0899AA]/15 py-3 text-xs font-bold text-[#5EEAD4] transition-colors hover:bg-[#0899AA] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Concluir com Concierge no WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
