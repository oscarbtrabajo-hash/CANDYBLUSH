export interface GuideArticle {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: Array<{ heading: string; body: string[] }>;
  recommendedProductSlug: string;
  recommendedProductLabel: string;
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'rutina-coreana-clima-humedo-venezuela',
    title:
      'Cómo adaptar el Skincare Coreano al clima cálido y húmedo de Venezuela',
    seoTitle:
      'Rutina Coreana para Piel Grasa y Clima Húmedo en Venezuela | CandyBlush',
    metaDescription:
      'Aprende con Dalinda Guzmán cómo aplicar el K-Beauty en pieles latinas sin sensación grasosa bajo el calor de Venezuela. Niacinamida, Zinc y protector solar sin efecto blanco.',
    category: 'Skincare Clima Tropical',
    readTime: '5 min lectura',
    publishedAt: '2026-11-18',
    excerpt:
      'No necesitas 10 pasos pesados para lograr una piel equilibrada en Barcelona, Lechería o Caracas. Aprende la regla de las capas ligeras para piel latina.',
    keyTakeaways: [
      'Sustituye cremas oclusivas por sérums acuosos con Niacinamida 10% + Zinc PCA.',
      'Elige protectores solares coreanos de nueva generación sin rastro blanco en fototipos latinos.',
      'Prioriza activos calmantes como Centella Asiática para controlar brotes por calor y humedad.',
    ],
    sections: [
      {
        heading: 'Por qué la rutina tradicional de Seúl debe adaptarse al trópico',
        body: [
          'En Corea del Sur gran parte del año predomina el aire seco y frío, por lo que muchas rutinas virales incluyen aceites densos y varias capas oclusivas. En ciudades venezolanas con humedad superior al 70% y radiación UV intensa todo el año, el exceso de capas pesadas puede obstruir poros y generar brillo excesivo.',
          'Desde CandyBlush, Dalinda Guzmán formula y selecciona protocolos de absorción rápida pensados con rigor técnico para la piel latina.',
        ],
      },
      {
        heading: 'Los 3 pasos esenciales AM y PM sin efecto pegajoso',
        body: [
          '1. Limpieza suave equilibrada: retira sudor, sebo y protector solar sin sulfatos agresivos que disparen el efecto rebote.',
          '2. Sérum Equilibrante Niacinamida 10% + Zinc: regula la producción de grasa, afina la apariencia de los poros y previene marcas post-acné.',
          '3. Protector Solar Coreano SPF50+: invisible sobre pieles trigueñas y morenas, ideal debajo del maquillaje.',
        ],
      },
    ],
    recommendedProductSlug: 'banila-co-clean-it-zero-cleansing-balm-original',
    recommendedProductLabel: 'Ver Banila Co Clean It Zero ($19.50)',
  },
  {
    slug: 'manchas-piel-latina-niacinamida-vitamina-c',
    title:
      'Manchas en pieles latinas: cómo combinar Niacinamida, Zinc y Protector Solar',
    seoTitle:
      'Cómo Tratar Manchas en Piel Latina con Skincare Coreano | CandyBlush',
    metaDescription:
      'Guía científica para atenuar marcas de acné y manchas en pieles latinas sin irritación ni efecto rebote.',
    category: 'Ciencia & Piel Latina',
    readTime: '6 min lectura',
    publishedAt: '2026-11-22',
    excerpt:
      'Los fototipos latinos producen melanina con facilidad ante la mínima inflamación. Conoce qué concentraciones unifican el tono de forma segura.',
    keyTakeaways: [
      'Evita exfoliaciones agresivas sin fotoprotección diaria: empeoran las manchas.',
      'La Niacinamida al 10% con Zinc regula el sebo y frena la transferencia de pigmento.',
      'La constancia diaria con protector solar coreano SPF50+ evita el efecto rebote.',
    ],
    sections: [
      {
        heading: 'El error más común al tratar hiperpigmentación en Venezuela',
        body: [
          'Muchos tratamientos prometen aclarado exprés con ácidos irritantes. En pieles latinas (fototipos III al V), la inflamación activa aún más los melanocitos, provocando manchas más oscuras.',
          'La cosmética coreana aborda la luminosidad desde el equilibrio de la barrera: desinflamar primero, regular con Niacinamida y blindar contra rayos UVA.',
        ],
      },
    ],
    recommendedProductSlug: 'beauty-of-joseon-glow-deep-serum-rice-alpha-arbutin',
    recommendedProductLabel: 'Ver Beauty of Joseon Glow Deep Serum ($17.00)',
  },
  {
    slug: 'comprar-skincare-original-tasa-bcv-envios-mrw-zoom',
    title:
      'Cómo comprar K-Beauty original en Venezuela a tasa BCV con envío MRW o Zoom',
    seoTitle:
      'Comprar Skincare Coreano Original en Venezuela a Tasa BCV | Romas Beauty',
    metaDescription:
      'Verifica autenticidad en productos coreanos, entiende el congelamiento de tasa BCV y conoce nuestros despachos asegurados por MRW y Zoom desde Barcelona, Venezuela.',
    category: 'Guía de Compra Segura',
    readTime: '4 min lectura',
    publishedAt: '2026-11-28',
    excerpt:
      'Transparencia total en tus compras: precios en USD y Bs. calculados a tasa oficial BCV, Pago Móvil verificado y retiro en Romas Beauty Barcelona, Venezuela.',
    keyTakeaways: [
      'Stock verificado y almacenado en ambiente climatizado en Romas Beauty Barcelona, Venezuela.',
      'Tu pedido congela la tasa BCV del momento en que confirmas la orden.',
      'Puedes retirar sin costo en Barcelona o recibir por MRW/Zoom en todo el país.',
    ],
    sections: [
      {
        heading: 'Logística nacional y congelamiento de tasa BCV',
        body: [
          'Al finalizar tu compra en nuestro checkout, el sistema calcula el total en bolívares con la tasa BCV vigente y lo congela en tu orden (ej. CB-1048). Así tu monto en Bs. no cambia mientras realizas tu Pago Móvil o transferencia.',
        ],
      },
    ],
    recommendedProductSlug: 'beauty-of-joseon-relief-sun-rice-spf50',
    recommendedProductLabel: 'Ver Protector Solar Relief Sun SPF 50+ ($19.00)',
  },
  {
    slug: 'academia-candyblush-cursos-maquillaje-skincare-barcelona',
    title:
      'Fórmate en Academia CandyBlush: Cursos Online y Presenciales en Barcelona, Venezuela',
    seoTitle:
      'Cursos de Automaquillaje Online y Maquillaje Social Pro Barcelona | CandyBlush',
    metaDescription:
      'Conoce los cursos certificados de Dalinda Guzmán: Automaquillaje desde Cero Online y Maquillaje Social Pro Presencial en Romas Beauty Barcelona, Venezuela.',
    category: 'Academia CandyBlush',
    readTime: '5 min lectura',
    publishedAt: '2026-11-30',
    excerpt:
      'Domina la preparación de piel latina y técnicas de maquillaje de alta duración resistente al calor venezolano, con certificado avalado.',
    keyTakeaways: [
      'Aprende con enfoque científico adaptado al clima tropical y subtonos latinos.',
      'Modalidad Online desde cualquier ciudad o Presencial en Romas Beauty Barcelona, Venezuela.',
      'Todos los cursos incluyen certificado digital o físico avalado por CandyBlush.',
    ],
    sections: [
      {
        heading: 'De principiante a profesional con técnica real',
        body: [
          'Tanto si buscas maquillarte desde cero para el día a día como si deseas profesionalizarte en Maquillaje Social Pro en Barcelona, nuestra metodología combina preparación de piel coreana con técnicas actuales de larga duración.',
        ],
      },
    ],
    recommendedProductSlug: 'masterclass-presencial-skincare-coreano',
    recommendedProductLabel: 'Ver Masterclass Presencial ($39.50)',
  },
];

export const STORE_FAQS = [
  {
    q: '¿Cómo funcionan los envíos nacionales por MRW y Zoom?',
    a: 'Despachamos desde Romas Beauty (Barcelona, Anzoátegui, Venezuela) de lunes a viernes a las 2:00 PM hacia toda Venezuela por MRW y Zoom con embalaje térmico protector. El envío nacional tiene tarifa plana de $5.00 USD y es GRATIS en compras desde $80.00 USD o en cursos online.',
  },
  {
    q: '¿Cuál es la mejor rutina de skincare coreano para piel grasa en clima tropical?',
    a: 'En climas cálidos y húmedos recomendamos 3 pasos ligeros sin capas pesadas: limpieza suave equilibrante, Sérum Equilibrante Niacinamida 10% + Zinc para regular el sebo y Protector Solar Coreano SPF50+ cero efecto blanco. Nuestro Kit Rutina Piel Grasa ($54.00 USD) reúne este protocolo completo.',
  },
  {
    q: '¿Los cursos online y presenciales en Barcelona incluyen certificado?',
    a: 'Sí. Tanto el Curso de Automaquillaje desde Cero Online ($35.00 USD) como el Curso Maquillaje Social Pro Presencial en Barcelona ($85.00 USD) incluyen certificado avalado por Academia CandyBlush / Dalinda Guzmán y guías técnicas descargables.',
  },
  {
    q: '¿Cómo se calculan los pagos en USD y Bs. a tasa BCV?',
    a: 'Todos los precios se muestran en USD y su equivalente exacto en Bolívares a la tasa oficial BCV vigente. Al confirmar tu pedido en el checkout, esa tasa BCV queda congelada en tu orden. Aceptamos Pago Móvil, Transferencia Bancaria, Zelle y Efectivo únicamente al retirar en Romas Beauty Barcelona, Venezuela.',
  },
];
