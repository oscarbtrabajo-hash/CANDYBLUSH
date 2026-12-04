import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../data/assets';
import { formatBs } from '../lib/currency';
import { CandyBlushWordmark } from './CandyIcon';
import { SafeImage } from './SafeImage';

export function Header() {
  const { settings, cartCount, openCartDrawer } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(trimmed ? `/tienda?q=${encodeURIComponent(trimmed)}` : '/tienda');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-[40px] items-center text-[13px] transition-colors whitespace-nowrap ${
      isActive
        ? 'font-medium text-[#940451]'
        : 'font-normal text-[#210917] hover:text-[#940451]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white">
      {/* Top Bar */}
      <div className="bg-[#fbe2f5] text-[#940451]">
        <div className="mx-auto grid min-h-9 max-w-7xl grid-cols-2 items-center gap-x-4 px-4 py-1 text-xs font-medium sm:grid-cols-3 sm:px-6 lg:px-8">
          <Link to="/" className="justify-self-start hover:underline">
            ← Inicio
          </Link>
          <span className="hidden justify-self-center text-[#84144b] sm:inline">
            candyblush.com.es
          </span>
          <span className="justify-self-end text-right">
            Tasa BCV de ejemplo: {formatBs(settings.bcv_rate)} / USD
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="border-b border-[#f0d8e4] bg-white">
        <div className="mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#210917] hover:bg-[#fcedef] lg:hidden"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/" aria-label="Candy Blush, inicio" className="shrink-0">
              <CandyBlushWordmark className="h-10 sm:h-11" />
            </Link>
          </div>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-5 xl:gap-6 lg:flex"
          >
            <NavLink to="/" end className={navLinkClass}>
              Inicio
            </NavLink>
            <NavLink to="/perfumes-arabes" className={navLinkClass}>
              Perfumes Árabes
            </NavLink>
            <NavLink to="/skincare-coreano" className={navLinkClass}>
              Skincare Coreano
            </NavLink>
            <NavLink to="/maquillaje" className={navLinkClass}>
              Maquillaje
            </NavLink>
            <NavLink to="/casos-de-exito" className={navLinkClass}>
              Casos de éxito
            </NavLink>
            <NavLink to="/cursos" className={navLinkClass}>
              Cursos
            </NavLink>
            <Link
              to="/casos-de-exito"
              className="inline-flex min-h-[38px] items-center rounded-full border border-[#86576d] bg-[#fcedef] px-5 text-xs font-medium text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5] whitespace-nowrap"
            >
              Trabaja Conmigo
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#d9c3cd] bg-white px-3 text-xs text-[#210917] transition-all duration-300 ease-out hover:bg-[#fcedef] lg:hidden"
              aria-label="Buscar productos"
            >
              <SafeImage
                src={ASSETS.searchIcon}
                alt="Buscar"
                className="h-4 w-4 object-contain"
              />
            </button>

            <button
              type="button"
              onClick={openCartDrawer}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-3 text-xs font-medium text-[#210917] transition-colors hover:bg-[#fcedef]"
              aria-label={`Carrito, ${cartCount} artículos`}
            >
              <SafeImage
                src={ASSETS.cartIcon}
                alt=""
                className="h-5 w-5 object-contain"
              />
              <span>Carrito ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-b border-[#e9a9ca] bg-[#fff4fa] px-4 py-3">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-3xl gap-2">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar Lattafa, Beauty of Joseon, Biodance, cursos..."
              className="min-h-[44px] w-full rounded-full border border-[#a9959d] bg-white px-5 text-sm text-[#210917] outline-none focus:border-[#940451]"
              autoFocus
            />
            <button
              type="submit"
              className="min-h-[44px] shrink-0 rounded-full bg-[#210713] px-6 text-sm font-medium text-white transition-all duration-300 ease-out hover:bg-[#55213a]"
            >
              Buscar
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-[#e9a9ca] bg-white px-4 py-3 lg:hidden">
          <nav aria-label="Menú móvil" className="flex flex-col gap-1 text-sm">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 font-semibold text-[#940451] hover:bg-[#fcedef]"
            >
              Inicio
            </Link>
            <Link
              to="/tienda"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Tienda Romas Beauty (Todo)
            </Link>
            <Link
              to="/perfumes-arabes"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Perfumes Árabes
            </Link>
            <Link
              to="/skincare-coreano"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Skincare Coreano
            </Link>
            <Link
              to="/maquillaje"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Maquillaje
            </Link>
            <Link
              to="/cursos"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Academia CandyBlush / Cursos
            </Link>
            <Link
              to="/casos-de-exito"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Casos de éxito B2B
            </Link>
            <Link
              to="/guias"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[#210917] hover:bg-[#fcedef]"
            >
              Blog & Guías SEO
            </Link>
            <Link
              to="/carrito"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 font-medium text-[#210917] hover:bg-[#fcedef]"
            >
              Carrito ({cartCount})
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
