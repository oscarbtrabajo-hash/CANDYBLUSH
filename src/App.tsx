import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { captureInboundSource } from './lib/tracking';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CasesPage } from './pages/CasesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { GuidesPage } from './pages/GuidesPage';
import { HomePage } from './pages/HomePage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function AppShell() {
  const location = useLocation();

  useEffect(() => {
    captureInboundSource(location.pathname, location.search);

    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.search, location.hash]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAF7F5] text-[#210917]">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tienda" element={<ShopPage />} />
          <Route
            path="/perfumes-arabes"
            element={<ShopPage forcedCategory="perfumes" />}
          />
          <Route
            path="/skincare-coreano"
            element={<ShopPage forcedCategory="skincare" />}
          />
          <Route
            path="/maquillaje"
            element={<ShopPage forcedCategory="maquillaje" />}
          />
          <Route
            path="/cursos"
            element={<ShopPage forcedCategory="cursos" />}
          />
          <Route path="/casos-de-exito" element={<CasesPage />} />
          <Route path="/producto/:slug" element={<ProductDetailPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orden/:orderCode" element={<OrderConfirmationPage />} />
          <Route path="/guias" element={<GuidesPage />} />
          <Route path="/guias/:slug" element={<GuidesPage />} />
          <Route path="/blog" element={<GuidesPage />} />
          <Route path="/blog/:slug" element={<GuidesPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
