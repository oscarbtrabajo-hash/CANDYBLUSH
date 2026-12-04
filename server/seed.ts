import type { DatabaseSchema, Product } from './types.js';

const A = '/assets/';

export function createInitialSeed(): DatabaseSchema {
  const now = new Date().toISOString();

  const products: Product[] = [
    {
      id: 'prod-yara',
      sku: 'CB-PF-101',
      slug: 'perfume-arabe-lattafa-yara-rosa-100ml',
      name: 'Perfume Árabe Lattafa Yara Rosa para Mujer (100 ml)',
      category: 'perfumes',
      item_type: 'physical',
      skin_type: 'No aplica',
      active_ingredients:
        'Orquídea, Heliotropo, Mandarina, Frutas Tropicales, Vainilla, Almizcle y Sándalo',
      short_description:
        'Fragancia femenina dulce-cremosa irresistible con notas tropicales, orquídea y vainilla de larga duración.',
      description:
        'Descubre el perfume árabe Lattafa Yara, una fragancia femenina irresistible. Su combinación de notas de orquídea, heliotropo y mandarina se fusiona con un corazón de frutas tropicales y vainilla, ideal para clima cálido y uso diario.',
      price_usd: 32.0,
      stock: 12,
      is_featured: true,
      is_active: true,
      image_url: `${A}romas-beauty-perfume-lattafa-yara.png`,
      gallery_urls: [`${A}romas-beauty-perfume-lattafa-yara.png`, `${A}romas-beauty-perfume-lattafa-yara-detalle.png`, `${A}romas-beauty-perfume-lattafa-yara-frasco.jpg`],
      seo_title:
        'Perfume Árabe Lattafa Yara Rosa 100 ml ($32.00) | CandyBlush Venezuela',
      meta_description:
        'Compra Lattafa Yara Rosa 100 ml original en Romas Beauty Barcelona, Venezuela o con envío nacional MRW y Zoom. Precio en USD y Bs. a tasa BCV.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-khamrah',
      sku: 'CB-PF-102',
      slug: 'perfume-arabe-lattafa-khamrah-edp-100ml',
      name: 'Perfume Árabe Unisex Lattafa Khamrah Eau de Parfum (100 ml)',
      category: 'perfumes',
      item_type: 'physical',
      skin_type: 'No aplica',
      active_ingredients:
        'Canela, Bergamota, Dátiles, Praliné, Nardos, Vainilla, Tonka, Mirra y Maderas Ambaradas',
      short_description:
        'Perfume árabe unisex cálido y adictivo de proyección intensa con dátiles, praliné y vainilla.',
      description:
        'Lattafa Khamrah, perfume árabe unisex cálido y adictivo. Notas de canela y bergamota dan paso a dátiles, praliné y nardos con un fondo irresistible de vainilla, tonka, mirra y maderas ambaradas.',
      price_usd: 38.0,
      stock: 9,
      is_featured: true,
      is_active: true,
      image_url: `${A}romas-beauty-perfume-lattafa-khamrah.png`,
      gallery_urls: [`${A}romas-beauty-perfume-lattafa-khamrah.png`],
      seo_title:
        'Perfume Árabe Lattafa Khamrah 100 ml ($38.00) | Romas Beauty Venezuela',
      meta_description:
        'Lattafa Khamrah Eau de Parfum 100 ml original en Venezuela. Pago Móvil BCV, Zelle y retiro en Barcelona, Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-armaf',
      sku: 'CB-PF-103',
      slug: 'perfume-arabe-armaf-club-de-nuit-woman-105ml',
      name: 'Perfume Árabe Armaf Club de Nuit Woman EDP (105 ml)',
      category: 'perfumes',
      item_type: 'physical',
      skin_type: 'No aplica',
      active_ingredients:
        'Bergamota, Durazno, Naranja, Rosa, Jazmín, Geranio, Pachulí y Vainilla',
      short_description:
        'Sofisticación floral-frutal atemporal con rosas, cítricos y jazmín de excelente fijación.',
      description:
        'Armaf Club de Nuit Woman: sofisticación floral frutal atemporal. Los cítricos y durazno dan paso a un corazón de rosas y jazmín, perfecto para noches especiales o climas frescos.',
      price_usd: 36.0,
      stock: 11,
      is_featured: true,
      is_active: true,
      image_url: `${A}romas-beauty-perfume-armaf-club-de-nuit.png`,
      gallery_urls: [`${A}romas-beauty-perfume-armaf-club-de-nuit.png`],
      seo_title:
        'Perfume Árabe Armaf Club de Nuit Woman 105 ml ($36.00) | CandyBlush',
      meta_description:
        'Armaf Club de Nuit Woman EDP 105 ml original en Barcelona, Venezuela y toda Venezuela vía MRW y Zoom.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-glow-serum',
      sku: 'CB-SK-201',
      slug: 'beauty-of-joseon-glow-deep-serum-rice-alpha-arbutin',
      name: 'Sérum iluminador: Beauty of Joseon Glow Deep Serum (Rice Alpha Arbutin)',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Agua de Salvado de Arroz 68%, Alfa-Arbutina 2%, Niacinamida, Pantenol',
      short_description:
        'Unifica el tono, atenúa manchas oscuras y devuelve luminosidad sin irritar pieles sensibles.',
      description:
        'Combina agua de salvado de arroz y alfa-arbutina para unificar el tono, atenuar manchas oscuras y devolver luminosidad sin irritar pieles sensibles. Textura acuosa de absorción inmediata ideal para clima tropical.',
      price_usd: 17.0,
      stock: 18,
      is_featured: true,
      is_active: true,
      image_url: `${A}skincare-beauty-of-joseon-glow-serum.png`,
      gallery_urls: [`${A}skincare-beauty-of-joseon-glow-serum.png`, `${A}skincare-beauty-of-joseon-protector-solar.png`],
      seo_title:
        'Beauty of Joseon Glow Deep Serum ($17.00) | Skincare Coreano Venezuela',
      meta_description:
        'Sérum iluminador coreano con Arroz y Alfa-Arbutina para manchas en piel latina. Retiro en Barcelona, Venezuela y envíos MRW/Zoom.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-retinal',
      sku: 'CB-SK-202',
      slug: 'celimax-the-vita-a-retinal-shot-tightening-booster',
      name: 'Sérum antiedad: Celimax The Vita-A Retinal Shot Tightening Booster',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Seca',
      active_ingredients:
        'Retinal Liposomado 0.1%, Complejo de Péptidos Matrixyl, Pantenol, Niacinamida',
      short_description:
        'Tratamiento nocturno intensivo con retinal y péptidos para firmeza, poros y textura refinada.',
      description:
        'Tratamiento intensivo con retinal y péptidos diseñado para mejorar la firmeza, suavizar líneas de expresión y refinar la textura de la piel sin irritación excesiva.',
      price_usd: 24.0,
      stock: 10,
      is_featured: true,
      is_active: true,
      image_url: `${A}skincare-celimax-retinal-shot.png`,
      gallery_urls: [`${A}skincare-celimax-retinal-shot.png`, `${A}skincare-aestura-atobarrier-crema.png`],
      seo_title:
        'Celimax Vita-A Retinal Shot ($24.00) | Antiedad K-Beauty Venezuela',
      meta_description:
        'Compra Celimax The Vita-A Retinal Shot Tightening Booster original en CandyBlush / Romas Beauty Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-biodance',
      sku: 'CB-SK-203',
      slug: 'biodance-bio-collagen-real-deep-mask',
      name: 'Mascarilla nocturna: Biodance Bio-Collagen Real Deep Mask',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Seca / Sensible / Mixta',
      active_ingredients:
        'Colágeno de Bajo Peso Molecular, Ácido Hialurónico Oligo, Probióticos Galactomyces',
      short_description:
        'Mascarilla viral de hidrogel que se vuelve transparente mientras hidrata, rellena poros y aporta efecto glass skin.',
      description:
        'Mascarilla de hidrogel viral que se vuelve transparente mientras actúa, aportando colágeno de bajo peso molecular para minimizar poros, mejorar la elasticidad y dejar la piel jugosa y descansada.',
      price_usd: 19.0,
      stock: 16,
      is_featured: true,
      is_active: true,
      image_url: `${A}skincare-biodance-mascarilla-colageno.png`,
      gallery_urls: [`${A}skincare-biodance-mascarilla-colageno.png`, `${A}skincare-cosrx-snail-mucina-esencia.png`],
      seo_title:
        'Biodance Bio-Collagen Real Deep Mask ($19.00) | CandyBlush Venezuela',
      meta_description:
        'Mascarilla nocturna coreana viral Biodance Bio-Collagen en Barcelona, Venezuela y toda Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-relief-sun',
      sku: 'CB-SK-204',
      slug: 'beauty-of-joseon-relief-sun-rice-spf50',
      name: 'Protector solar diario: Beauty of Joseon Relief Sun Rice SPF 50+',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Extracto de Arroz 30%, Probióticos Fermentados, Niacinamida, Filtros UV SPF50+ PA++++',
      short_description:
        'Protector solar coreano textura crema ligera, rápida absorción y cero efecto blanco en piel latina.',
      description:
        'Protector solar de textura ligera tipo crema hidratante que se absorbe rápido, no deja rastro blanco y aporta antioxidantes gracias al extracto de arroz y probióticos. Ideal para el sol intenso venezolano.',
      price_usd: 19.0,
      stock: 25,
      is_featured: true,
      is_active: true,
      image_url: `${A}skincare-beauty-of-joseon-protector-solar.png`,
      gallery_urls: [`${A}skincare-beauty-of-joseon-protector-solar.png`, `${A}skincare-beauty-of-joseon-glow-serum.png`],
      seo_title:
        'Beauty of Joseon Relief Sun SPF 50+ ($19.00) | Sin Efecto Blanco',
      meta_description:
        'Protector solar coreano Relief Sun Rice SPF 50+ original en Venezuela a tasa oficial BCV.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-aestura',
      sku: 'CB-SK-205',
      slug: 'aestura-atobarrier-365-cream',
      name: 'Crema hidratante: Aestura Atobarrier 365 Cream',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Seca / Sensible',
      active_ingredients:
        'Cápsulas de Ceramidas DermaON, Colesterol, Ácidos Grasos, Escualano',
      short_description:
        'Crema reparadora rica en ceramidas que fortalece la barrera cutánea por horas.',
      description:
        'Crema reparadora rica en ceramidas que fortalece la barrera protectora de la piel y mantiene la hidratación durante horas, ideal para pieles secas o sensibilizadas por activos o clima.',
      price_usd: 32.0,
      stock: 12,
      is_featured: true,
      is_active: true,
      image_url: `${A}skincare-aestura-atobarrier-crema.png`,
      gallery_urls: [`${A}skincare-aestura-atobarrier-crema.png`, `${A}skincare-biodance-mascarilla-colageno.png`],
      seo_title:
        'Aestura Atobarrier 365 Cream ($32.00) | Barrera Cutánea Venezuela',
      meta_description:
        'Crema coreana Aestura Atobarrier 365 con ceramidas para piel seca y sensible en CandyBlush.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-banila',
      sku: 'CB-SK-206',
      slug: 'banila-co-clean-it-zero-cleansing-balm-original',
      name: 'Bálsamo desmaquillante: Banila Co Clean It Zero Cleansing Balm Original',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Seca',
      active_ingredients:
        'Extracto de Acerola, Vitamina C, Vitamina E, Ésteres Botánicos Emulsionables',
      short_description:
        'Textura sorbete que derrite maquillaje waterproof y protector solar sin dejar residuo graso.',
      description:
        'Su textura sorbete se transforma en aceite al contacto con la piel para derretir maquillaje resistente al agua e impurezas sin dejar sensación grasosa. Primer paso ideal de la doble limpieza coreana.',
      price_usd: 19.5,
      stock: 20,
      is_featured: true,
      is_active: true,
      image_url: `${A}skincare-banila-co-clean-it-zero.png`,
      gallery_urls: [`${A}skincare-banila-co-clean-it-zero.png`, `${A}skincare-skin1004-espuma-centella.png`],
      seo_title:
        'Banila Co Clean It Zero Original ($19.50) | Doble Limpieza K-Beauty',
      meta_description:
        'Bálsamo desmaquillante Banila Co Clean It Zero Original en Romas Beauty Barcelona, Venezuela y envíos MRW/Zoom.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-skin1004',
      sku: 'CB-SK-207',
      slug: 'skin1004-madagascar-centella-ampoule-foam',
      name: 'Limpiador acuoso: SKIN1004 Madagascar Centella Ampoule Foam',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Sensible',
      active_ingredients:
        'Centella Asiática de Madagascar 33%, Bicarbonato Ultrafino, Surfactantes de Coco pH 5',
      short_description:
        'Espuma limpiadora de pH balanceado que limpia poros sin resecar ni tirar la piel.',
      description:
        'Segundo paso perfecto tras el bálsamo limpiador. Elimina impurezas y exceso de grasa manteniendo la calma de la barrera cutánea gracias a la Centella Asiática.',
      price_usd: 14.0,
      stock: 22,
      is_featured: false,
      is_active: true,
      image_url: `${A}skincare-skin1004-espuma-centella.png`,
      gallery_urls: [`${A}skincare-skin1004-espuma-centella.png`, `${A}skincare-skin1004-centella-limpiador.png`],
      seo_title:
        'SKIN1004 Centella Ampoule Foam ($14.00) | Limpiador Coreano pH 5',
      meta_description:
        'Limpiador coreano SKIN1004 Madagascar Centella Ampoule Foam en CandyBlush Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-anua',
      sku: 'CB-SK-208',
      slug: 'anua-heartleaf-77-soothing-toner',
      name: 'Tónico calmante: Anua Heartleaf 77% Soothing Toner',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Sensible',
      active_ingredients:
        'Extracto de Houttuynia Cordata (Heartleaf) 77%, Pantenol, Betaína, Centella',
      short_description:
        'Calma rojeces, equilibra el pH y prepara la piel para absorber mejor los sérums.',
      description:
        'Tónico coreano minimalista altamente calmante para pieles con tendencia a brotes, rojeces o sensibilidad al calor tropical.',
      price_usd: 25.0,
      stock: 15,
      is_featured: false,
      is_active: true,
      image_url: `${A}skincare-anua-heartleaf-tonico.png`,
      gallery_urls: [`${A}skincare-anua-heartleaf-tonico.png`],
      seo_title: 'Anua Heartleaf 77% Soothing Toner ($25.00) | CandyBlush',
      meta_description:
        'Tónico calmante coreano Anua Heartleaf 77% original en Barcelona, Venezuela y envíos nacionales MRW/Zoom.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-cosrx',
      sku: 'CB-SK-209',
      slug: 'cosrx-advanced-snail-96-mucin-power-essence',
      name: 'Esencia reparadora: COSRX Advanced Snail 96 Mucin Power Essence',
      category: 'skincare',
      item_type: 'physical',
      skin_type: 'Seca / Sensible / Mixta',
      active_ingredients:
        'Filtrado de Secreción de Caracol 96.3%, Hialuronato de Sodio, Alantoína, Arginina',
      short_description:
        'Hidratación elástica y reparación profunda para devolver jugosidad y suavidad inmediata.',
      description:
        'Esencia icónica coreana que repara la barrera cutánea, mejora cicatrices superficiales y aporta luminosidad natural sin obstruir poros.',
      price_usd: 17.0,
      stock: 19,
      is_featured: false,
      is_active: true,
      image_url: `${A}skincare-cosrx-snail-mucina-esencia.png`,
      gallery_urls: [`${A}skincare-cosrx-snail-mucina-esencia.png`],
      seo_title: 'COSRX Snail 96 Mucin Essence ($17.00) | CandyBlush Venezuela',
      meta_description:
        'Esencia reparadora COSRX Advanced Snail 96 Mucin original en Romas Beauty Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-blush-kit',
      sku: 'CB-MK-401',
      slug: 'paleta-rubor-iluminador-candy-blush-rose',
      name: 'Paleta de Rubor & Iluminador Candy Blush Rose',
      category: 'maquillaje',
      item_type: 'physical',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Pigmentos Minerales Finos, Escualano Vegetal, Vitamina E',
      short_description:
        'Tonos durazno y rosa modulables diseñados para subtonos cálidos y oliva de piel latina.',
      description:
        'Paleta de alta fijación y acabado sedoso seleccionada por Dalinda Guzmán para resistir el clima cálido sin perder intensidad ni marcar textura.',
      price_usd: 18.0,
      stock: 16,
      is_featured: true,
      is_active: true,
      image_url: `${A}romas-beauty-tienda-maquillaje.png`,
      gallery_urls: [`${A}romas-beauty-tienda-maquillaje.png`, `${A}academia-candyblush-skincare-coreano.png`],
      seo_title:
        'Paleta Rubor Candy Blush Rose ($18.00) | Maquillaje Piel Latina',
      meta_description:
        'Paleta de rubor e iluminador Candy Blush para subtonos latinos. Retiro en Barcelona, Venezuela y envíos MRW/Zoom.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'prod-skin-prep-makeup',
      sku: 'CB-MK-402',
      slug: 'kit-brochas-skin-prep-maquillaje-social',
      name: 'Set Esencial Skin Prep & Maquillaje Social Candy Blush',
      category: 'maquillaje',
      item_type: 'kit',
      skin_type: 'Grasa / Mixta / Seca',
      active_ingredients:
        'Brochas Suaves Sintéticas, Tinta Velvet Larga Duración, Bálsamo Pre-Base',
      short_description:
        'Combo práctico para preparar la piel y lograr un maquillaje social luminoso resistente al calor.',
      description:
        'Reúne herramientas esenciales de aplicación y fórmula hidratante previa para evitar que la base se cuartee en clima tropical.',
      price_usd: 26.0,
      stock: 11,
      is_featured: false,
      is_active: true,
      image_url: `${A}academia-candyblush-skincare-coreano.png`,
      gallery_urls: [`${A}academia-candyblush-skincare-coreano.png`, `${A}romas-beauty-tienda-maquillaje.png`],
      seo_title:
        'Set Skin Prep & Maquillaje Social ($26.00) | Romas Beauty Venezuela',
      meta_description:
        'Set de preparación de piel y maquillaje social de larga duración en CandyBlush Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cur-master',
      sku: 'CB-CR-301',
      slug: 'masterclass-presencial-skincare-coreano',
      name: 'Masterclass Presencial de Skincare Coreano',
      category: 'cursos',
      item_type: 'course',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Presencial Barcelona, Venezuela · Doble Limpieza, Activos K-Beauty, Rutina Piel Latina, Certificado',
      short_description:
        'Taller práctico en Barcelona, Venezuela sobre doble limpieza, activos y rutinas K-Beauty adaptadas a la piel latina.',
      description:
        'Taller práctico presencial en Romas Beauty Barcelona, Venezuela dictado por Dalinda Guzmán. Domina la doble limpieza, combinación segura de activos y armado de rutinas K-Beauty adaptadas al clima venezolano.',
      price_usd: 39.5,
      stock: 15,
      is_featured: false,
      is_active: true,
      image_url: `${A}academia-masterclass-skincare-coreano.png`,
      gallery_urls: [`${A}academia-masterclass-skincare-coreano.png`, `${A}academia-candyblush-skincare-coreano.png`],
      seo_title:
        'Masterclass Presencial de Skincare Coreano Barcelona, Venezuela ($39.50) | Academia CandyBlush',
      meta_description:
        'Inscríbete en la Masterclass Presencial de Skincare Coreano en Barcelona, Venezuela con Dalinda Guzmán.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cur-vip',
      sku: 'CB-CR-302',
      slug: 'taller-vip-rutina-facial-kit-coreano',
      name: 'Taller VIP de Rutina Facial + Kit Coreano',
      category: 'cursos',
      item_type: 'course',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Presencial Barcelona, Venezuela · Diagnóstico de Piel, Hidratación Profunda, Neceser + Mascarillas',
      short_description:
        'Sesión personalizada de diagnóstico de piel e hidratación profunda. Incluye neceser y mascarillas coreanas.',
      description:
        'Experiencia presencial VIP en Barcelona, Venezuela con diagnóstico personalizado de tu piel, protocolo de hidratación profunda y kit coreano incluido con neceser y mascarillas.',
      price_usd: 42.0,
      stock: 10,
      is_featured: false,
      is_active: true,
      image_url: `${A}academia-taller-vip-rutina-facial.png`,
      gallery_urls: [`${A}academia-taller-vip-rutina-facial.png`],
      seo_title:
        'Taller VIP de Rutina Facial + Kit Coreano ($42.00) | Barcelona, Venezuela',
      meta_description:
        'Sesión VIP presencial de diagnóstico de piel y rutina facial con kit coreano en Barcelona, Venezuela.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cur-makeup',
      sku: 'CB-CR-303',
      slug: 'curso-online-automaquillaje-desde-cero',
      name: 'Curso Online de Automaquillaje desde Cero',
      category: 'cursos',
      item_type: 'course',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Online · Preparación de Piel, Colorimetría Latina, Maquillaje Social Clima Tropical',
      short_description:
        'Aprende técnicas de preparación de piel, colorimetría y maquillaje social duradero en clima tropical.',
      description:
        'Curso online completo desde cero con Dalinda Guzmán. Aprende skin prep pre-maquillaje, selección de subtono latino y look social resistente al calor y humedad.',
      price_usd: 20.5,
      stock: 50,
      is_featured: false,
      is_active: true,
      image_url: `${A}academia-curso-automaquillaje-online.png`,
      gallery_urls: [`${A}academia-curso-automaquillaje-online.png`],
      seo_title:
        'Curso Online de Automaquillaje desde Cero ($20.50) | Academia CandyBlush',
      meta_description:
        'Aprende automaquillaje online desde cero con enfoque en piel latina y clima tropical.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cur-chem',
      sku: 'CB-CR-304',
      slug: 'curso-online-quimica-cosmetica-y-piel',
      name: 'Curso Online de Química Cosmética y Piel',
      category: 'cursos',
      item_type: 'course',
      skin_type: 'Grasa / Mixta / Seca / Sensible',
      active_ingredients:
        'Online · Orden de Aplicación, Lectura de INCI, Armado de Rutina sin Gastar de Más',
      short_description:
        'Domina el orden de aplicación, lectura de ingredientes y arma tu rutina ideal sin gastar de más.',
      description:
        'Curso online especializado en ciencia cosmética aplicada: aprende a leer etiquetas INCI, combinar activos sin irritación y diseñar rutinas efectivas.',
      price_usd: 25.0,
      stock: 50,
      is_featured: false,
      is_active: true,
      image_url: `${A}academia-curso-quimica-cosmetica.png`,
      gallery_urls: [`${A}academia-curso-quimica-cosmetica.png`],
      seo_title:
        'Curso Online de Química Cosmética y Piel ($25.00) | CandyBlush',
      meta_description:
        'Domina la lectura de ingredientes cosméticos y diseña rutinas efectivas con Dalinda Guzmán.',
      created_at: now,
      updated_at: now,
    },
  ];

  return {
    next_order_number: 1048,
    store_settings: {
      id: 'default',
      bcv_rate: 48.5,
      updated_at: now,
      pago_movil_bank: 'Banco Mercantil (0105)',
      pago_movil_phone: '0414-7892345',
      pago_movil_id: 'V-26.450.120',
      zelle_email: 'hello@candyblush.com.es',
      zelle_holder: 'Romas Beauty / Dalinda Guzmán',
      pickup_location:
        'Romas Beauty · Barcelona, Anzoátegui, Venezuela',
      shipping_notes:
        'Envíos nacionales asegurados por MRW y Zoom (24 a 72 horas hábiles). Despachos desde Barcelona, Venezuela de lunes a viernes a las 2:00 PM. Envío gratis desde $80 USD o en cursos online.',
      whatsapp_number: '584147892345',
    },
    products,
    orders: [
      {
        id: 'ord-seed-1',
        order_code: 'CB-1046',
        lineType: 'producto',
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        customer_name: 'Valeria Mendoza',
        customer_id_doc: 'V-27.340.812',
        customer_email: 'valeria.mendoza@ejemplo.com',
        customer_whatsapp: '0412-5550192',
        delivery_method: 'national_shipping',
        shipping_city: 'Lechería, Anzoátegui',
        shipping_agency_or_address: 'MRW Agencia CC Plaza Mayor, Lechería',
        payment_method: 'pago_movil',
        payment_reference: '004819',
        subtotal_usd: 36.0,
        discount_usd: 0,
        promo_code: null,
        shipping_cost_usd: 5.0,
        total_usd: 41.0,
        bcv_rate_applied: 46.85,
        total_bs: 1920.85,
        payment_status: 'verified',
        order_status: 'shipped_or_ready',
        accepted_terms: true,
        source_page: '/guias/rutina-coreana-clima-humedo-venezuela',
      },
      {
        id: 'ord-seed-2',
        order_code: 'CB-1047',
        lineType: 'producto',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        customer_name: 'Camila Salazar',
        customer_id_doc: 'V-29.118.404',
        customer_email: 'camila.salazar@ejemplo.com',
        customer_whatsapp: '0424-9123401',
        delivery_method: 'pickup',
        shipping_city: 'Barcelona, Anzoátegui',
        shipping_agency_or_address:
          'Retiro en Romas Beauty: Barcelona, Anzoátegui, Venezuela',
        payment_method: 'efectivo_tienda',
        payment_reference: 'Pago en tienda al retirar',
        subtotal_usd: 51.5,
        discount_usd: 0,
        promo_code: null,
        shipping_cost_usd: 0,
        total_usd: 51.5,
        bcv_rate_applied: 48.5,
        total_bs: 2497.75,
        payment_status: 'cash_on_pickup',
        order_status: 'preparing',
        accepted_terms: true,
        source_page: '/tienda?categoria=perfumes',
      },
      {
        id: 'ord-seed-3',
        order_code: 'CB-1048',
        lineType: 'curso',
        created_at: new Date(Date.now() - 43200000).toISOString(),
        customer_name: 'Sofía Martínez',
        customer_id_doc: 'V-28.450.210',
        customer_email: 'sofia.martinez@ejemplo.com',
        customer_whatsapp: '0414-7788990',
        delivery_method: 'pickup',
        shipping_city: 'Barcelona, Anzoátegui',
        shipping_agency_or_address:
          'Reserva Academia CandyBlush (Sin envío físico)',
        payment_method: 'pago_movil',
        payment_reference: '918273',
        subtotal_usd: 39.5,
        discount_usd: 0,
        promo_code: null,
        shipping_cost_usd: 0,
        total_usd: 39.5,
        bcv_rate_applied: 48.5,
        total_bs: 1915.75,
        payment_status: 'verified',
        order_status: 'completed',
        accepted_terms: true,
        source_page: '/cursos?source=manychat&interest=cursos',
      },
    ],
    order_items: [
      {
        id: 'oi-seed-1',
        order_id: 'ord-seed-1',
        product_id: 'prod-glow-serum',
        product_name_snapshot:
          'Sérum iluminador: Beauty of Joseon Glow Deep Serum (Rice Alpha Arbutin)',
        unit_price_usd_snapshot: 17.0,
        quantity: 1,
        line_total_usd: 17.0,
        lineType: 'producto',
      },
      {
        id: 'oi-seed-2',
        order_id: 'ord-seed-1',
        product_id: 'prod-relief-sun',
        product_name_snapshot:
          'Protector solar diario: Beauty of Joseon Relief Sun Rice SPF 50+',
        unit_price_usd_snapshot: 19.0,
        quantity: 1,
        line_total_usd: 19.0,
        lineType: 'producto',
      },
      {
        id: 'oi-seed-3',
        order_id: 'ord-seed-2',
        product_id: 'prod-yara',
        product_name_snapshot:
          'Perfume Árabe Lattafa Yara Rosa para Mujer (100 ml)',
        unit_price_usd_snapshot: 32.0,
        quantity: 1,
        line_total_usd: 32.0,
        lineType: 'producto',
      },
      {
        id: 'oi-seed-4',
        order_id: 'ord-seed-2',
        product_id: 'prod-banila',
        product_name_snapshot:
          'Bálsamo desmaquillante: Banila Co Clean It Zero Cleansing Balm Original',
        unit_price_usd_snapshot: 19.5,
        quantity: 1,
        line_total_usd: 19.5,
        lineType: 'producto',
      },
      {
        id: 'oi-seed-5',
        order_id: 'ord-seed-3',
        product_id: 'curso-masterclass-skincare',
        product_name_snapshot:
          'Masterclass Presencial de Skincare Coreano',
        unit_price_usd_snapshot: 39.5,
        quantity: 1,
        line_total_usd: 39.5,
        lineType: 'curso',
      },
    ],
    leads: [
      {
        id: 'lead-seed-1',
        lineType: 'b2b',
        name: 'Mariana Rojas',
        email: 'mariana.estetica@ejemplo.com',
        whatsapp: '0414-3889012',
        skin_interest: 'B2B / Media Kit - Aura Estética Barcelona, Venezuela',
        source_page: '/#casos-exito',
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'lead-seed-2',
        lineType: 'curso',
        name: 'Gabriela Contreras',
        email: 'gabriela.c@ejemplo.com',
        whatsapp: '0412-8877665',
        skin_interest: 'Lista de espera · Masterclass Maquillaje Social Pro',
        source_page: '/cursos',
        created_at: new Date(Date.now() - 36000000).toISOString(),
      },
    ],
  };
}
