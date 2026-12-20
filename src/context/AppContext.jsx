import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { sortProducts } from '../lib/search.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// Cart and toast updates should only invalidate their consumers.
const CatalogueContext = createContext(null);
export const useCatalogue = () => useContext(CatalogueContext);

const CART_KEY = 'lumen-cart';

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

// Keep autoplay running across route changes without invalidating the cart and catalogue.
const CarouselContext = createContext(null);
export const useCarousel = () => useContext(CarouselContext);

function CarouselProvider({ children }) {
  const [slide, setSlide] = useState(0);

  // Featured carousel autoplay.
  useEffect(() => {
    const id = setInterval(() => setSlide((s) => s + 1), 5000);
    return () => clearInterval(id);
  }, []);

  return <CarouselContext.Provider value={{ slide, setSlide }}>{children}</CarouselContext.Provider>;
}

export function AppProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(readCart);
  const [toast, setToast] = useState(null);

  // Load everything the store needs up front so pages never show partial data.
  useEffect(() => {
    async function load() {
      const data = await fetch('/api/storefront').then((r) => r.json());
      setConfig(data.config);
      setProducts(data.products);
      setTestimonials(data.testimonials);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const addToCart = (product, size, quantity) => {
    setCart((current) => {
      const next = current.map((line) => ({ ...line }));
      const line = next.find((l) => l.productId === product.id && l.size === size);
      if (line) line.quantity = Math.min(10, line.quantity + quantity);
      else next.push({ productId: product.id, slug: product.slug, title: product.title, image: product.image, size, price: product.prices[size], quantity });
      return next;
    });
    window.pulse.track('add_to_cart', { productId: product.id, size, quantity });
    showToast(`Added “${product.title}” (${size}) to your cart`);
  };

  const updateQuantity = (productId, size, quantity) => {
    setCart((current) => current.map((l) => (l.productId === productId && l.size === size ? { ...l, quantity: Math.max(1, Math.min(10, quantity)) } : l)));
  };

  const removeLine = (productId, size) => {
    setCart((current) => current.filter((l) => !(l.productId === productId && l.size === size)));
  };

  const clearCart = () => setCart([]);

  const newArrivalIds = useMemo(() => {
    const newest = sortProducts(products, 'newest');
    return new Set(newest.slice(0, 6).map((product) => product.id));
  }, [products]);

  const catalogue = useMemo(() => ({
    config, products, newArrivalIds, testimonials, loading,
  }), [config, products, newArrivalIds, testimonials, loading]);

  const value = {
    config,
    cart, addToCart, updateQuantity, removeLine, clearCart,
    toast, showToast,
  };
  return (
    <AppContext.Provider value={value}>
      <CatalogueContext.Provider value={catalogue}>
        <CarouselProvider>{children}</CarouselProvider>
      </CatalogueContext.Provider>
    </AppContext.Provider>
  );
}
