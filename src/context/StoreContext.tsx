import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api } from '../lib/api';
import { round2 } from '../lib/currency';
import type { CartItem, Product, StoreSettings } from '../types';

interface StoreContextValue {
  settings: StoreSettings;
  featuredProducts: Product[];
  loadingStore: boolean;
  refreshStore: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotalUsd: number;
  promoCode: string;
  setPromoCode: (code: string) => void;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const DEFAULT_SETTINGS: StoreSettings = {
  id: 'default',
  bcv_rate: 48.5,
  updated_at: new Date().toISOString(),
  pago_movil_bank: 'Banco Mercantil (0105)',
  pago_movil_phone: '0414-7892345',
  pago_movil_id: 'V-26.450.120',
  zelle_email: 'hello@candyblush.com.es',
  zelle_holder: 'Romas Beauty / Dalinda Guzmán',
  pickup_location:
    'Romas Beauty · Barcelona, Anzoátegui, Venezuela',
  shipping_notes:
    'Envíos nacionales asegurados por MRW y Zoom (24 a 72 horas hábiles).',
  whatsapp_number: '584147892345',
};

const CART_STORAGE_KEY = 'cb_romas_cart_v1';
const PROMO_STORAGE_KEY = 'cb_romas_promo_v1';

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loadingStore, setLoadingStore] = useState(true);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCodeState] = useState<string>(() => {
    try {
      return localStorage.getItem(PROMO_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const refreshStore = useCallback(async () => {
    try {
      const data = await api.getStorefront();
      setSettings(data.store_settings);
      setFeaturedProducts(data.featured_products);
    } catch {
      // keep fallback
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota error
    }
  }, [cart]);

  const setPromoCode = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    setPromoCodeState(clean);
    try {
      if (clean) localStorage.setItem(PROMO_STORAGE_KEY, clean);
      else localStorage.removeItem(PROMO_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, openDrawer = true) => {
      if (product.stock <= 0) return;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.product.id === product.id);
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(
            product.stock,
            next[idx].quantity + quantity
          );
          next[idx] = { product, quantity: updatedQty };
          return next;
        }
        return [
          ...prev,
          { product, quantity: Math.min(product.stock, Math.max(1, quantity)) },
        ];
      });
      if (openDrawer) setIsCartDrawerOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.product.id !== productId);
      return prev.map((item) => {
        if (item.product.id !== productId) return item;
        return {
          ...item,
          quantity: Math.min(item.product.stock, Math.max(1, quantity)),
        };
      });
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode('');
  }, [setPromoCode]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotalUsd = useMemo(
    () =>
      round2(
        cart.reduce(
          (acc, item) => acc + item.product.price_usd * item.quantity,
          0
        )
      ),
    [cart]
  );

  const value: StoreContextValue = {
    settings,
    featuredProducts,
    loadingStore,
    refreshStore,
    cart,
    cartCount,
    cartSubtotalUsd,
    promoCode,
    setPromoCode,
    isCartDrawerOpen,
    openCartDrawer: () => setIsCartDrawerOpen(true),
    closeCartDrawer: () => setIsCartDrawerOpen(false),
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
