// Rutas centralizadas en minúsculas y con guiones SEO desde /public/assets
// En Vite, todo archivo dentro de public/assets/ se sirve directamente en /assets/<archivo>

export const ASSETS_BASE = '/assets/' as const;

export const ASSETS = {
  logo: `${ASSETS_BASE}candyblush-logo-marca.png`,
  heroPortrait: `${ASSETS_BASE}candyblush-hero-maquillaje-dalinda.png`,
  romasBeautyCard: `${ASSETS_BASE}romas-beauty-tienda-maquillaje.png`,
  academiaCard: `${ASSETS_BASE}academia-candyblush-skincare-coreano.png`,
  quizLeft: `${ASSETS_BASE}skincare-skin1004-centella-limpiador.png`,
  quizRight: `${ASSETS_BASE}skincare-anua-heartleaf-tonico.png`,
  caseCosmetica: `${ASSETS_BASE}caso-exito-cosmetica-piel-latina.png`,
  caseCursos: `${ASSETS_BASE}caso-exito-cursos-maquillaje.png`,
  caseAlianzas: `${ASSETS_BASE}caso-exito-alianzas-eventos.png`,
  candy: `${ASSETS_BASE}candyblush-icono-caramelo.png`,
  searchIcon: `${ASSETS_BASE}icono-buscar-tienda.png`,
  cartIcon: `${ASSETS_BASE}icono-carrito-compras.png`,
  trashIcon: `${ASSETS_BASE}icono-eliminar-producto.png`,
  chevronIcon: `${ASSETS_BASE}icono-desplegar-flecha.png`,
  inStockIcon: `${ASSETS_BASE}icono-stock-disponible.svg`,
  topIcon: `${ASSETS_BASE}icono-producto-destacado.svg`,
  socialIg: `${ASSETS_BASE}icono-red-instagram.png`,
  socialTiktok: `${ASSETS_BASE}icono-red-tiktok.png`,
  socialWhatsapp: `${ASSETS_BASE}icono-red-whatsapp.png`,
  starPink: `${ASSETS_BASE}icono-estrella-rosa.png`,
  starFuchsia: `${ASSETS_BASE}icono-estrella-fucsia.png`,
  glowSerum: `${ASSETS_BASE}skincare-beauty-of-joseon-glow-serum.png`,
  fallbackProduct: `${ASSETS_BASE}fallback-product.svg`,
} as const;

export const BRAND_LOGOS = [
  {
    name: 'Ralph Lauren',
    src: `${ASSETS_BASE}marca-ralph-lauren.svg`,
    alt: 'Logo oficial Ralph Lauren — marca aliada CandyBlush',
  },
  {
    name: 'Yves Saint Laurent',
    src: `${ASSETS_BASE}marca-yves-saint-laurent.svg`,
    alt: 'Logo oficial Yves Saint Laurent Beauty — marca aliada CandyBlush',
  },
  {
    name: 'Laura Mercier',
    src: `${ASSETS_BASE}marca-laura-mercier.svg`,
    alt: 'Logo oficial Laura Mercier — marca aliada CandyBlush',
  },
  {
    name: 'IT Cosmetics',
    src: `${ASSETS_BASE}marca-it-cosmetics.svg`,
    alt: 'Logo oficial IT Cosmetics — marca aliada CandyBlush',
  },
  {
    name: 'Milk Makeup',
    src: `${ASSETS_BASE}marca-milk-makeup.svg`,
    alt: 'Logo oficial Milk Makeup — marca aliada CandyBlush',
  },
  {
    name: 'Morphe',
    src: `${ASSETS_BASE}marca-morphe.svg`,
    alt: 'Logo oficial Morphe — marca aliada CandyBlush',
  },
  {
    name: 'Kayali',
    src: `${ASSETS_BASE}marca-kayali.svg`,
    alt: 'Logo oficial Kayali — marca aliada CandyBlush',
  },
  {
    name: 'SHEIN',
    src: `${ASSETS_BASE}marca-shein.svg`,
    alt: 'Logo oficial SHEIN Beauty — marca aliada CandyBlush',
  },
  {
    name: 'Sol de Janeiro',
    src: `${ASSETS_BASE}marca-sol-de-janeiro.svg`,
    alt: 'Logo oficial Sol de Janeiro — marca aliada CandyBlush',
  },
  {
    name: 'MISSHA',
    src: `${ASSETS_BASE}marca-missha.svg`,
    alt: 'Logo oficial MISSHA — marca aliada CandyBlush',
  },
] as const;

export const FALLBACK_PUBLIC_POOL = [
  `${ASSETS_BASE}fallback-product.svg`,
  `${ASSETS_BASE}skincare-beauty-of-joseon-glow-serum.png`,
  `${ASSETS_BASE}skincare-beauty-of-joseon-protector-solar.png`,
  `${ASSETS_BASE}romas-beauty-perfume-lattafa-yara.png`,
  `${ASSETS_BASE}skincare-aestura-atobarrier-crema.png`,
  `${ASSETS_BASE}candyblush-logo-marca.png`,
] as const;

export const PRODUCT_ASSET_OPTIONS = [
  {
    label: 'Lattafa Yara Rosa',
    url: `${ASSETS_BASE}romas-beauty-perfume-lattafa-yara.png`,
  },
  {
    label: 'Lattafa Khamrah',
    url: `${ASSETS_BASE}romas-beauty-perfume-lattafa-khamrah.png`,
  },
  {
    label: 'Armaf Club de Nuit Woman',
    url: `${ASSETS_BASE}romas-beauty-perfume-armaf-club-de-nuit.png`,
  },
  {
    label: 'Beauty of Joseon Glow Deep Serum',
    url: `${ASSETS_BASE}skincare-beauty-of-joseon-glow-serum.png`,
  },
  {
    label: 'Celimax Retinal Shot',
    url: `${ASSETS_BASE}skincare-celimax-retinal-shot.png`,
  },
  {
    label: 'Aestura Atobarrier 365 Cream',
    url: `${ASSETS_BASE}skincare-aestura-atobarrier-crema.png`,
  },
  {
    label: 'Beauty of Joseon Relief Sun',
    url: `${ASSETS_BASE}skincare-beauty-of-joseon-protector-solar.png`,
  },
  {
    label: 'Biodance Bio-Collagen Mask',
    url: `${ASSETS_BASE}skincare-biodance-mascarilla-colageno.png`,
  },
  {
    label: 'Banila Co Clean It Zero',
    url: `${ASSETS_BASE}skincare-banila-co-clean-it-zero.png`,
  },
  {
    label: 'SKIN1004 Centella Foam',
    url: `${ASSETS_BASE}skincare-skin1004-espuma-centella.png`,
  },
  {
    label: 'Anua Heartleaf 77% Toner',
    url: `${ASSETS_BASE}skincare-anua-heartleaf-tonico.png`,
  },
  {
    label: 'COSRX Snail 96 Essence',
    url: `${ASSETS_BASE}skincare-cosrx-snail-mucina-esencia.png`,
  },
  {
    label: 'Paleta Candy Blush Rose',
    url: `${ASSETS_BASE}romas-beauty-tienda-maquillaje.png`,
  },
  {
    label: 'Set Skin Prep Maquillaje',
    url: `${ASSETS_BASE}academia-candyblush-skincare-coreano.png`,
  },
  {
    label: 'Masterclass Presencial Skincare',
    url: `${ASSETS_BASE}academia-masterclass-skincare-coreano.png`,
  },
  {
    label: 'Taller VIP Rutina Facial + Kit',
    url: `${ASSETS_BASE}academia-taller-vip-rutina-facial.png`,
  },
  {
    label: 'Curso Automaquillaje Online',
    url: `${ASSETS_BASE}academia-curso-automaquillaje-online.png`,
  },
  {
    label: 'Curso Química Cosmética',
    url: `${ASSETS_BASE}academia-curso-quimica-cosmetica.png`,
  },
] as const;

export const LEGACY_ASSET_ALIASES: Record<string, string> = {
  '785a3.png': 'candyblush-logo-marca.png',
  '86bd1.png': 'candyblush-hero-maquillaje-dalinda.png',
  'e3b75.png': 'romas-beauty-tienda-maquillaje.png',
  '671e0.png': 'academia-candyblush-skincare-coreano.png',
  'ada44.png': 'skincare-skin1004-centella-limpiador.png',
  '85d18.png': 'skincare-anua-heartleaf-tonico.png',
  'a4a57.png': 'caso-exito-cosmetica-piel-latina.png',
  '97944.png': 'caso-exito-cursos-maquillaje.png',
  '89a37.png': 'caso-exito-alianzas-eventos.png',
  'f3763.png': 'candyblush-icono-caramelo.png',
  '8a832.png': 'icono-buscar-tienda.png',
  'a40c2.png': 'icono-carrito-compras.png',
  'b44d0.png': 'icono-eliminar-producto.png',
  '4a915.png': 'icono-desplegar-flecha.png',
  '88641.svg': 'icono-stock-disponible.svg',
  '7a6c1.svg': 'icono-producto-destacado.svg',
  'b1668.png': 'icono-red-instagram.png',
  '5e290.png': 'icono-red-tiktok.png',
  '93c2f.png': 'icono-red-whatsapp.png',
  'c4db3.png': 'romas-beauty-perfume-lattafa-yara.png',
  '1a26a.png': 'romas-beauty-perfume-lattafa-yara-detalle.png',
  '38628.png': 'romas-beauty-perfume-lattafa-yara-frasco.jpg',
  'd72a4.png': 'romas-beauty-perfume-lattafa-khamrah.png',
  'b6a89.png': 'romas-beauty-perfume-armaf-club-de-nuit.png',
  'b9395.png': 'skincare-beauty-of-joseon-glow-serum.png',
  '68317.png': 'skincare-celimax-retinal-shot.png',
  '0ca8c.png': 'skincare-aestura-atobarrier-crema.png',
  'fdc4b.png': 'skincare-beauty-of-joseon-protector-solar.png',
  'bc737.png': 'skincare-biodance-mascarilla-colageno.png',
  'f838c.png': 'skincare-banila-co-clean-it-zero.png',
  '2fcdb.png': 'skincare-skin1004-espuma-centella.png',
  '784f5.png': 'skincare-cosrx-snail-mucina-esencia.png',
  '3d562.png': 'skincare-anua-heartleaf-tonico-500ml.png',
  '552f2.png': 'academia-masterclass-skincare-coreano.png',
  '781e5.png': 'academia-taller-vip-rutina-facial.png',
  '9d7bf.png': 'academia-curso-automaquillaje-online.png',
  '3e7ec.png': 'academia-curso-quimica-cosmetica.png',
  '0d1cf.png': 'icono-estrella-rosa.png',
  'f3f14.png': 'icono-estrella-fucsia.png',
  'bc13e.png': 'icono-llama-tendencia.png',
  '1f6ac.svg': 'separador-linea-principal.svg',
  '3f1db.svg': 'separador-linea-secundario.svg',
  '4def4.svg': 'separador-fino-marca.svg',
  '6382f.svg': 'separador-tarjeta-producto.svg',
  '2d06a.svg': 'icono-caramelo-vector.svg',
  'ca95f.svg': 'cinta-decorativa-candyblush.svg',
};
