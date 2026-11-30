import React, { useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import { CheckCircle2 } from 'lucide-react';
import { PRODUCTS } from './data/products';
import { CartItem, Product } from './types';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BlackWeekBanner } from './components/BlackWeekBanner';
import { Showroom3DSection } from './components/Showroom3DSection';
import { LitterWatchSection } from './components/LitterWatchSection';
import { CatCentralHub, CentralModule } from './components/CatCentralHub';
import { QuantumUniverseIntro, UniverseDestination } from './components/QuantumUniverseIntro';
import { CatalogSection } from './components/CatalogSection';
import { ConciergeSection } from './components/ConciergeSection';
import { AboutAndReviewsSection } from './components/AboutAndReviewsSection';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';

export function App() {
  const [viewMode, setViewMode] = useState<'universe' | 'store' | 'central'>(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash;
      if (h === '#central') return 'central';
      if (h === '#loja' || h === '#litterwatch' || h === '#showroom-3d' || h === '#catalogo') {
        return 'store';
      }
    }
    return 'universe';
  });
  const [centralModule, setCentralModule] = useState<CentralModule>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [active3DProduct, setActive3DProduct] = useState<Product>(PRODUCTS[0]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('boutique-do-gato-cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  // Smooth scrolling via Lenis for premium editorial feel
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('boutique-do-gato-cart', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const addToCart = (product: Product, variant?: string) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [...prev, { product, quantity: 1, variant }];
    });
    showToast(`${product.name} adicionado à sacola!`);
  };

  const addKitToCart = (kitItems: Product[]) => {
    kitItems.forEach((item) => addToCart(item));
    showToast(`Kit Concierge (${kitItems.length} itens) adicionado à sacola!`);
    setCartOpen(true);
  };

  const updateCartQty = (productId: string, delta: number, variant?: string) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string, variant?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  };

  const handleInspect3D = (product: Product) => {
    setActive3DProduct(product);
    const el = document.getElementById('showroom-3d');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const featured3DProducts = useMemo(() => {
    const ids = [
      'clube-cats-best-litterwatch',
      'banana-yeowww',
      'tiki-cat-grill-atum-caranguejo',
      'arranhador-poste-104',
      'fonte-aqua-porcelain',
      'bioefitech-500ml',
      'nina-ottosson-buggin-out',
      'wanpy-creamy-skin-coat',
      'banheiro-fechado-stefanplast',
    ];
    return ids
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, []);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const openCentral = (mod: CentralModule = 'overview') => {
    setCentralModule(mod);
    setViewMode('central');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStore = () => {
    setViewMode('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openUniverse = () => {
    setViewMode('universe');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterDimension = (dest: UniverseDestination) => {
    switch (dest) {
      case 'store':
        openStore();
        break;
      case 'central-overview':
        openCentral('overview');
        break;
      case 'central-cameras':
        openCentral('cameras');
        break;
      case 'central-gigi':
        openCentral('gigi');
        break;
    }
  };

  return (
    <div className="min-h-screen bg-[#090C10] text-white">
      {viewMode === 'universe' ? (
        <QuantumUniverseIntro onEnterDimension={handleEnterDimension} />
      ) : viewMode === 'central' ? (
        <CatCentralHub
          products={PRODUCTS}
          cartCount={totalCartCount}
          initialModule={centralModule}
          onOpenCart={() => setCartOpen(true)}
          onAddToCart={addToCart}
          onAddKit={addKitToCart}
          onOpenProductModal={(p) => setModalProduct(p)}
          onBackToStore={openStore}
          onOpenUniverse={openUniverse}
        />
      ) : (
        <>
          <Navbar
            cartCount={totalCartCount}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenCart={() => setCartOpen(true)}
            onOpenCentral={() => openCentral('overview')}
            onOpenUniverse={openUniverse}
          />

          <main>
            <HeroSection onOpenCentral={() => openCentral('overview')} />

            <BlackWeekBanner
              products={PRODUCTS}
              onAddToCart={(p) => addToCart(p)}
              onSelectProduct={(p) => setModalProduct(p)}
            />

            <Showroom3DSection
              featuredProducts={featured3DProducts}
              activeProduct={active3DProduct}
              onSelectActive={(p) => setActive3DProduct(p)}
              onAddToCart={(p) => addToCart(p)}
            />

            <LitterWatchSection
              products={PRODUCTS}
              onAddToCart={addToCart}
              onAddKit={addKitToCart}
            />

            <CatalogSection
              products={PRODUCTS}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              onAddToCart={(p) => addToCart(p)}
              onInspect3D={handleInspect3D}
              onOpenModal={(p) => setModalProduct(p)}
            />

            <ConciergeSection
              products={PRODUCTS}
              onAddKit={addKitToCart}
              onAddSingle={(p) => addToCart(p)}
            />

            <AboutAndReviewsSection />
          </main>

          <Footer />
        </>
      )}

      <ProductModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToCart={addToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={() => setCart([])}
      />

      {/* Floating Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#17B9CC]/50 bg-[#090C10]/95 px-5 py-3 text-xs font-bold text-white shadow-[0_14px_40px_rgba(0,0,0,0.6)] backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-[#17B9CC]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
