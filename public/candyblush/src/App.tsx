import { useEffect, useRef, useState, type ReactNode } from 'react'
import './fonts.css'

const rate = 48.5
const usd = (n: number) => `$${n.toFixed(2)} USD`
const bs = (n: number) => `Bs. ${(n * rate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const assets = '/assets/'
type Item = { id: string; name: string; price: number; image: string; category: string; skin: string[]; description: string }
const products: Item[] = [
  { id: 'yara', name: 'Perfume Árabe Lattafa Yara Rosa para Mujer (100 ml)', price: 32, image: 'c4db3.png', category: 'Perfumes', skin: [], description: 'Descubre el perfume árabe Lattafa Yara, una fragancia femenina irresistible. Su combinación de notas de orquídea, heliotropo y mandarina se fusiona con un corazón de frutas tropicales y vainilla.' },
  { id: 'khamrah', name: 'Perfume Árabe Unisex Lattafa Khamrah Eau de Parfum (100 ml)', price: 38, image: 'd72a4.png', category: 'Perfumes', skin: [], description: 'Lattafa Khamrah, perfume árabe unisex cálido y adictivo. Notas de canela y bergamota dan paso a dátiles, praliné y nardos con un fondo irresistible de vainilla, tonka, mirra y maderas ambaradas.' },
  { id: 'armaf', name: 'Perfume Árabe Armaf Club de Nuit Woman EDP (105 ml)', price: 36, image: 'b6a89.png', category: 'Perfumes', skin: [], description: 'Armaf Club de Nuit Woman: sofisticación floral frutal atemporal. Los cítricos y durazno dan paso a un corazón de rosas y jazmín, perfecto para noches especiales o climas frescos.' },
  { id: 'glow', name: 'Sérum iluminador: Beauty of Joseon Glow Deep Serum (Rice + Alpha Arbutin)', price: 17, image: 'b9395.png', category: 'Skincare', skin: ['Grasa/Mixta', 'Seca'], description: 'Combina agua de salvado de arroz y alfa-arbutina para unificar el tono, atenuar manchas oscuras y devolver luminosidad sin irritar pieles sensibles.' },
  { id: 'retinal', name: 'Sérum antiedad: Celimax The Vita-A Retinal Shot Tightening Booster', price: 24, image: '68317.png', category: 'Skincare', skin: ['Grasa/Mixta', 'Seca'], description: 'Tratamiento intensivo con retinal y péptidos diseñado para mejorar la firmeza, suavizar líneas de expresión y refinar la textura de la piel.' },
  { id: 'aestura', name: 'Crema hidratante: Aestura Atobarrier 365 Cream', price: 32, image: '0ca8c.png', category: 'Skincare', skin: ['Seca', 'Sensible'], description: 'Crema reparadora rica en ceramidas que fortalece la barrera protectora de la piel y mantiene la hidratación durante horas, ideal para pieles secas o sensibilizadas.' },
  { id: 'relief', name: 'Protector solar diario: Beauty of Joseon Relief Sun Rice SPF 50+', price: 19, image: 'fdc4b.png', category: 'Skincare', skin: ['Grasa/Mixta', 'Seca', 'Sensible'], description: 'Protector solar de textura ligera tipo crema hidratante que se absorbe rápido, no deja rastro blanco y aporta antioxidantes gracias al extracto de arroz y probióticos.' },
  { id: 'biodance', name: 'Mascarilla nocturna: Biodance Bio-Collagen Real Deep Mask', price: 19, image: 'bc737.png', category: 'Skincare', skin: ['Seca', 'Sensible'], description: 'Mascarilla de hidrogel viral que se vuelve transparente mientras actúa, aportando colágeno de bajo peso molecular para minimizar poros, mejorar la elasticidad y dejar la piel jugosa y descansada.' },
  { id: 'banila', name: 'Bálsamo desmaquillante: Banila Co Clean It Zero Cleansing Balm Original', price: 19.5, image: 'f838c.png', category: 'Skincare', skin: ['Grasa/Mixta', 'Seca'], description: 'Su textura sorbete se transforma en aceite al contacto con la piel para derritir maquillaje resistente al agua e impurezas sin dejar sensación grasosa.' },
]
const courses: Item[] = [
  { id: 'master', name: 'Masterclass Presencial de Skincare Coreano', price: 39.5, image: '552f2.png', description: 'Taller práctico en Maturín sobre doble limpieza, activos y rutinas K-Beauty adaptadas a la piel latina.' },
  { id: 'vip', name: 'Taller VIP de Rutina Facial + Kit Coreano', price: 42, image: '781e5.png', description: 'Sesión personalizada de diagnóstico de piel e hidratación profunda. Incluye neceser y mascarillas coreanas.' },
  { id: 'makeup', name: 'Curso Online de Automaquillaje desde Cero', price: 20.5, image: '9d7bf.png', description: 'Aprende técnicas de preparación de piel, colorimetría y maquillaje social duradero en clima tropical.' },
  { id: 'chem', name: 'Curso Online de Química Cosmética y Piel', price: 25, image: '3e7ec.png', description: 'Domina el orden de aplicación, lectura de ingredientes y arma tu rutina ideal sin gastar de más.' },
].map(item => ({ ...item, category: 'Academia', skin: [] }))
const all = [...products, ...courses]
const routes = ['inicio', 'tienda', 'academia', 'carrito', 'checkout', 'confirmacion'] as const
type Route = typeof routes[number]
const currentRoute = (): Route => routes.find(route => location.hash === `#/${route}`) ?? 'inicio'
const titles: Record<Route, string> = { inicio: 'Candy Blush | Maquillaje y Skincare Coreano en Venezuela', tienda: 'Catálogo de Skincare Coreano, Maquillaje y Perfumes', academia: 'Cursos de Maquillaje y Skincare Profesional | Candy Blush', carrito: 'Carrito de compras', checkout: 'Finalizar compra', confirmacion: 'Confirmación del pedido' }
const initialCategories = ['Skincare', 'Perfumes']
const panel = 'rounded-xl border border-[#a9959d] bg-white p-5'
const field = 'w-full min-h-11 rounded-md border border-[#a9959d] bg-white px-3 py-2'
function Photo({ src, alt = '', className = '' }: { src: string; alt?: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <span role="img" aria-label={alt || 'Imagen no disponible'} className={`grid place-items-center bg-[#f3e2e4] text-center ${className}`}>Imagen no disponible</span> : <img src={assets + src} alt={alt} className={className} onError={() => setFailed(true)} />
}
function Price({ amount }: { amount: number }) {
  return <span className="inline-flex flex-col"><strong>{usd(amount)}</strong><span className="text-sm font-normal text-[#6c4056]">{bs(amount)} ref.</span></span>
}
function ProductIndicators() {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#9d125f]">
    <span><span className="sr-only">Valoración: </span>4.7 <span aria-hidden="true">★★★★★</span><span className="sr-only"> de 5</span></span>
    <span className="bg-[#f5e0ec] px-2 py-0.5"><span aria-hidden="true">● </span>ÚLTIMAS 3 UNIDADES</span>
  </div>
}
function Modal({ title, close, children, wide = false }: { title: string; close: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget) close() }} className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-auto rounded-xl border border-[#a9959d] bg-[#fff4fa] p-0 text-[#210917] backdrop:bg-white/45 backdrop:backdrop-blur-sm ${wide ? 'max-w-4xl' : 'max-w-lg'}`}>
    <div className="relative p-5 pt-14 sm:p-8 sm:pt-14">
      <button className="absolute right-3 top-2 min-h-11 min-w-11 text-2xl" onClick={close} aria-label="Cerrar">×</button>
      <h2 id="dialog-title" className={wide ? 'sr-only' : 'mb-4 text-2xl font-bold'}>{title}</h2>{children}
    </div>
  </dialog>
}
type Order = { number: string; message: string; total: number }
export default function App() {
  const [route, setRoute] = useState(currentRoute)
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('candyblush-cart') ?? '{}')
      return Object.fromEntries(all.filter(item => Number.isSafeInteger(saved?.[item.id]) && saved[item.id] > 0).map(item => [item.id, saved[item.id]]))
    } catch { return {} }
  })
  const [categories, setCategories] = useState(initialCategories)
  const [skin, setSkin] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<Item | 'b2b' | 'quiz' | 'aula' | 'terms' | null>(null)
  const [toast, setToast] = useState('')
  const [coupon, setCoupon] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [discount, setDiscount] = useState(false)
  const [delivery, setDelivery] = useState('retiro')
  const [payment, setPayment] = useState('Pago Móvil')
  const [order, setOrder] = useState<Order | null>(null)
  const [sequence, setSequence] = useState(104)
  const [showMessage, setShowMessage] = useState(false)
  const [quizSkin, setQuizSkin] = useState('Grasa/Mixta')
  const [academySection, setAcademySection] = useState('Todos')
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    const update = () => { setRoute(currentRoute()); setModal(null); window.scrollTo(0, 0); requestAnimationFrame(() => main.current?.focus()) }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => { document.title = titles[route] }, [route])
  useEffect(() => { try { localStorage.setItem('candyblush-cart', JSON.stringify(cart)) } catch {} }, [cart])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 3400); return () => clearTimeout(timer) }, [toast])
  const go = (next: Route) => { setModal(null); location.hash = `/${next}` }
  const change = (id: string, delta: number) => setCart(previous => {
    const next = { ...previous, [id]: (previous[id] ?? 0) + delta }
    if (next[id] <= 0) delete next[id]
    return next
  })
  const add = (item: Item, openCart = false) => {
    change(item.id, 1)
    setToast(`Añadido al carrito: ${item.name}`)
    if (openCart) go('carrito')
  }
  const shop = (category?: string) => { setCategories(category ? [category] : initialCategories); setSkin([]); setSearch(''); go('tienda') }
  const rows = all.filter(item => cart[item.id])
  const count = rows.reduce((sum, item) => sum + cart[item.id], 0)
  const subtotal = rows.reduce((sum, item) => sum + item.price * cart[item.id], 0)
  const saving = discount ? Math.round(subtotal * 15) / 100 : 0
  const shippable = rows.some(item => item.category !== 'Academia')
  const shipping = shippable && delivery === 'envio' && subtotal < 60 ? 10 : 0
  const total = subtotal - saving + shipping
  const host = route === 'inicio' ? 'candyblush.com.es' : `${route === 'tienda' || route === 'academia' ? route : 'checkout'}.candyblush.com.es`
  const toggle = (value: string, values: string[], set: (next: string[]) => void) => set(values.includes(value) ? values.filter(x => x !== value) : [...values, value])
  const visible = products.filter(item => categories.includes(item.category) && (!skin.length || item.skin.some(value => skin.includes(value))) && item.name.toLocaleLowerCase('es').includes(search.trim().toLocaleLowerCase('es')))
  const summary = <aside className={`${panel} space-y-4 self-start`}><h2 className="text-xl font-bold">Resumen del pedido</h2>
    <div className="flex justify-between gap-3"><span>Subtotal</span><Price amount={subtotal} /></div>
    {discount && <div className="flex justify-between gap-3"><span>GLOW15 · −15%</span><Price amount={saving} /></div>}
    <div className="flex justify-between gap-3"><span>Envío</span>{shipping ? <Price amount={shipping} /> : <strong>Gratis</strong>}</div>
    {shipping > 0 && <p>Agrega {usd(60 - subtotal)} más para envío nacional gratis.</p>}
    <div className="flex justify-between gap-3 border-t border-[#dccbd3] pt-4 text-xl"><strong>Total</strong><Price amount={total} /></div>
    {route === 'carrito' && <><button className="pill primary w-full" onClick={() => go('checkout')}>Proceder al pago</button><button className="pill w-full" onClick={() => shop()}>Continuar comprando</button></>}
  </aside>
  return <div className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-20 bg-white">
      <div className="bg-[#fbe2f5] text-[#940451]"><div className="wrap flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-sm font-semibold">
        <a href="#/inicio" className="inline-flex min-h-11 items-center">← Inicio</a><span className="break-all">{host}</span><span className="pb-1 sm:pb-0">Tasa BCV de ejemplo: {bs(1)} / USD</span>
      </div></div>
      <div className="border-b border-[#e9a9ca]"><div className="wrap flex min-h-17 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        {route === 'inicio' ? <a href="#/inicio" aria-label="Candy Blush, inicio"><Photo src="785a3.png" alt="Candy Blush" className="h-12 w-auto" /></a> : <a href={route === 'academia' ? '#/academia' : '#/tienda'} className="display text-xl sm:text-2xl">{route === 'academia' ? 'Academia CandyBlush' : 'Romas Beauty'} {route !== 'academia' && <span className="font-sans text-sm font-normal normal-case">by Candy Blush</span>}</a>}
        {route === 'inicio' ? <nav aria-label="Navegación principal" className="order-last flex flex-wrap items-center gap-x-4 md:order-0">
          <a className="navlink" href="#/inicio" aria-current="page">Inicio</a><button className="navlink" onClick={() => shop('Perfumes')}>Perfumes Árabes</button><button className="navlink" onClick={() => shop('Skincare')}>Skincare Coreano</button><button className="navlink" onClick={() => shop('Maquillaje')}>Maquillaje</button><a className="navlink" href="#casos" onClick={event => { event.preventDefault(); document.getElementById('casos')?.scrollIntoView() }}>Casos de éxito</a><a className="navlink" href="#/academia">Cursos</a><button className="pill" onClick={() => setModal('b2b')}>Trabaja Conmigo</button>
        </nav> : route === 'academia' ? <nav aria-label="Modalidad de cursos" className="flex flex-wrap gap-x-3"><button className="navlink" aria-pressed={academySection === 'Online'} onClick={() => setAcademySection(academySection === 'Online' ? 'Todos' : 'Online')}>Online</button><button className="navlink" aria-pressed={academySection === 'Presencial'} onClick={() => setAcademySection(academySection === 'Presencial' ? 'Todos' : 'Presencial')}>Presencial Maturín</button><button className="navlink" onClick={() => setModal('aula')}>Aula</button></nav> :
        <form role="search" className="order-last flex w-full sm:order-0 sm:w-56" onSubmit={event => { event.preventDefault(); setCategories(initialCategories); setSkin([]); go('tienda') }}><input aria-label="Buscar productos" placeholder="Buscador…" className={field} value={search} onChange={event => setSearch(event.target.value)} /><button className="-ml-11 min-w-11" aria-label="Buscar"><Photo src="8a832.png" className="mx-auto h-5 w-5 object-contain" /></button></form>}
        <a href="#/carrito" className="navlink gap-2" aria-label={`Carrito, ${count} artículos`}><Photo src="a40c2.png" className="h-6 w-6 object-contain" /> Carrito ({count})</a>
      </div></div>
    </header>
    <main ref={main} tabIndex={-1} className="flex-1 outline-none">
      {route === 'inicio' && <>
        <section className="relative isolate overflow-hidden bg-gradient-to-r from-[#ffeded] to-[#d8a1c1]">
          <div className="wrap grid items-center gap-3 md:grid-cols-[1fr_25%] lg:min-h-[clamp(400px,calc(40.25vw+32px),482px)] lg:grid-cols-[minmax(0,1fr)_min(38vw,420px)]">
            <div className="py-8 sm:py-12"><h1 className="display max-w-5xl text-[clamp(1.55rem,3.4vw,3.4rem)] leading-tight text-[#4e092e]">Candy Blush | Cursos de Maquillaje &amp; Skincare Coreano en Venezuela</h1>
            <p className="mt-3 italic text-[#83204f]">Aprende técnicas profesionales de maquillaje y skincare adaptadas a la piel latina con Dalinda Guzmán.<br />Descubre cursos, asesorías y cosmética especializada</p>
            <div className="mt-6 flex flex-wrap gap-3"><button className="pill primary" onClick={() => shop()}>Quiero comprar</button><button className="pill" onClick={() => setModal('b2b')}>Recibir asesoría</button></div></div>
            {/* Desktop offsets compensate for the transparent edges of the PNG. */}
            <div className="self-end lg:absolute lg:right-12 lg:bottom-0 lg:w-[min(34vw,380px)]">
              <Photo src="86bd1.png" alt="Dalinda Guzmán con una paleta de maquillaje" className="mx-auto max-h-60 w-auto object-contain object-bottom md:max-h-[360px] lg:relative lg:right-[13.75%] lg:max-h-none lg:w-[135.26%] lg:max-w-none lg:translate-y-[3.48%]" />
            </div>
          </div>
        </section>
        <div className="wrap space-y-8 py-8">
          <section><h2 className="display mb-5 text-center text-2xl text-[#581a3d]">Elige tu experiencia</h2>
            <div className="grid gap-5 md:grid-cols-2">{[{ name: 'Tienda Romas Beauty', text: 'Maquillaje, skincare y perfumes con envío nacional.', src: 'e3b75.png', action: 'Explorar la tienda', to: 'tienda' }, { name: 'Academia CandyBlush', text: 'Automaquillaje y cursos profesionales con inscripción.', src: '671e0.png', action: 'Explorar los cursos', to: 'academia' }].map((entry, index) => <a key={entry.to} href={`#/${entry.to}`} onClick={entry.to === 'tienda' ? () => { setCategories(initialCategories); setSkin([]); setSearch('') } : undefined} className="relative isolate flex min-h-48 overflow-hidden rounded-xl bg-[#edbeca]">
              <Photo src={entry.src} className="absolute inset-0 -z-10 h-full w-full object-cover" />
              <div className={`flex w-full flex-col justify-between p-5 lg:items-start lg:pl-8 lg:text-left ${index === 0 ? 'max-lg:pr-[48%]' : 'max-lg:pr-[28%]'}`}><div className="lg:max-w-[55%]"><h3 className="text-xl font-semibold italic">{entry.name}</h3><p>{entry.text}</p></div><span className="mt-3 w-fit rounded-full bg-[#fff0f2]/90 px-3 py-2 text-sm">{entry.action} →</span></div>
            </a>)}</div>
          </section>
          <section className="wash grid items-center gap-4 rounded-xl p-5 text-center sm:grid-cols-[20%_1fr_20%]">
            <Photo src="ada44.png" alt="Limpiador Skin1004" className="hidden h-25 w-full border border-[#b8a2ad] bg-white object-contain sm:block" />
            <div><h2 className="display text-xl text-[#581a3d] sm:text-2xl">Quiz de Skincare Coreano</h2><p className="mb-3 italic text-[#83204f]">¿Cuál es tu rutina de skincare coreano?</p><button className="pill primary" onClick={() => setModal('quiz')}>Descubrir mi rutina</button></div>
            <Photo src="85d18.png" alt="Tónico Anua Heartleaf 77" className="hidden h-25 w-full border border-[#b8a2ad] bg-white object-contain sm:block" />
          </section>
          <section id="casos" className="scroll-mt-42"><p className="tracking-widest italic">Casos de éxito</p><h2 className="display mb-4 text-xl text-[#581a3d] sm:text-2xl">Campañas y resultados</h2>
            <div className="grid gap-6 sm:grid-cols-3">{[
              ['a4a57.png', 'Cosmética seleccionada para piel latina', 'Unboxings y reseñas con códigos de descuento para maquillaje y skincare.', 'Explorar cosmética', 'tienda'],
              ['97944.png', 'Formación profesional y cursos de automaquillaje', 'Rutinas en reels con enlaces directos a la tienda.', 'Conocer los cursos', 'academia'],
              ['89a37.png', 'Alianzas y colaboraciones comerciales', 'Cobertura en vivo de lanzamientos e invitaciones de marca.', 'Solicitar Media Kit', 'b2b'],
            ].map(([src, title, text, action, target]) => <article key={src}><Photo src={src} alt="Dalinda Guzmán" className="aspect-[1.45] w-full rounded-t-xl object-cover" /><h3 className="display mt-3 text-[#920452]">{title}</h3><p className="mt-1">{text}</p><button className="pill mt-3" onClick={() => target === 'b2b' ? setModal('b2b') : target === 'tienda' ? shop() : go('academia')}>{action} →</button></article>)}</div>
          </section>
        </div>
        <section className="bg-[#f1e0eb] py-6 text-center"><div className="wrap flex items-center justify-between gap-3"><Photo src="f3763.png" className="hidden w-10 sm:block" /><div><h2 className="display mb-3 text-2xl">¿Creamos algo juntas?</h2><button className="pill" onClick={() => setModal('b2b')}>Solicitar Media Kit / Trabaja Conmigo</button></div><Photo src="f3763.png" className="hidden w-10 sm:block" /></div></section>
      </>}
      {route !== 'inicio' && <div className="wrap py-5">
        <nav aria-label="Ruta de navegación" className="mb-2 text-sm"><a href="#/inicio">Inicio</a> › {route === 'academia' ? <><a href="#/academia">Academia</a> › Cursos Profesionales</> : <><a href="#/tienda">Tienda</a> › {route === 'tienda' ? 'Skincare y Perfumes' : route === 'carrito' ? 'Carrito' : route === 'checkout' ? 'Checkout' : 'Confirmación'}</>}</nav>
        <h1 className="mb-5 text-2xl font-bold sm:text-3xl">{titles[route]}</h1>
        {route === 'tienda' && <div className="grid gap-6 md:grid-cols-[190px_1fr]">
          <aside aria-label="Filtros del catálogo" className={`${panel} self-start !p-0`}>{[
            { label: 'Categoría', options: ['Skincare', 'Maquillaje', 'Perfumes', 'Kits/Bundles'], values: categories, set: setCategories },
            { label: 'Tipos de piel', options: ['Grasa/Mixta', 'Seca', 'Sensible'], values: skin, set: setSkin },
          ].map(filter => <details key={filter.label} open className="border-b border-[#cab7c0] px-4 py-2 last:border-b-0"><summary className="min-h-11 cursor-pointer py-2 font-bold">{filter.label}</summary>{filter.options.map(option => <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2"><input type="checkbox" checked={filter.values.includes(option)} onChange={() => toggle(option, filter.values, filter.set)} />{option}</label>)}</details>)}</aside>
          <section aria-label="Productos" className="grid auto-rows-fr gap-5 min-[520px]:grid-cols-2 xl:grid-cols-3">{visible.map(item => <article key={item.id} className={`${panel} flex flex-col gap-2 !p-3`}>
            <button onClick={() => setModal(item)} aria-label={`Ver ficha: ${item.name}`} className="block w-full"><Photo src={item.image} alt={item.name} className="aspect-[1.58] w-full rounded border border-[#ddcfd5] object-contain" /></button>
            <p className="flex items-center gap-1 text-sm"><img src={`${assets}88641.svg`} alt="" /> En stock {item.category === 'Perfumes' && <><img src={`${assets}7a6c1.svg`} alt="" /> Top</>}</p>
            <h3 className="flex-1"><button className="min-h-11 text-left hover:underline" onClick={() => setModal(item)}>{item.name}</button></h3>
            {item.category === 'Perfumes' && <ProductIndicators />}
            <div className="text-lg"><Price amount={item.price} /></div><button className="pill w-full" onClick={() => add(item)} aria-label={`Añadir al carrito: ${item.name}`}>+ Carrito</button>
          </article>)}{!visible.length && <div className={`${panel} col-span-full`}><p>No hay productos para estos filtros.</p><button className="pill mt-3" onClick={() => shop()}>Restablecer filtros</button></div>}</section>
        </div>}
        {route === 'academia' && <>
          <p>Formación presencial y online en automaquillaje y cuidado facial para piel latina. Cursos prácticos dictados por Dalinda Guzmán.</p>
          {[['Presencial', 'Masterclasses Presenciales'], ['Online', 'Capacitación Online y Cursos de Automaquillaje']].map(([key, heading], index) => (academySection === 'Todos' || academySection === key) && <section className="my-8" key={key}><h2 className="mb-4 text-2xl font-semibold">{heading}</h2><div className="grid gap-5 lg:grid-cols-2">{courses.slice(index * 2, index * 2 + 2).map(item => <article key={item.id} className={`${panel} grid gap-4 sm:grid-cols-[34%_1fr]`}><Photo src={item.image} alt={item.name} className="aspect-square w-full rounded object-cover" /><div><h3 className="text-lg font-semibold">{item.name}</h3><p className="mb-3">{item.description}</p><div className="mb-2 text-[#a00058]"><Price amount={item.price} /></div><button className="pill" onClick={() => add(item, true)}>Inscribirme Ahora</button></div></article>)}</div></section>)}
          <section className="wash my-8 rounded-xl p-5 text-center"><h2 className="display text-2xl text-[#581a3d]">Masterclass Avanzada de Skincare Coreano</h2><p className="mt-1 italic text-[#83204f]">Lanzamiento próximo mes en modalidad online · Regístrate para 20% dto. en preventa</p><form className="mx-auto mt-4 flex max-w-3xl flex-wrap gap-3" onSubmit={event => { event.preventDefault(); event.currentTarget.reset(); setToast('Registro simulado. No se ha enviado tu correo.') }}><input className={`${field} flex-1 basis-52`} aria-label="Tu correo electrónico" placeholder="Tu correo electrónico" type="email" required /><button className="pill primary">Unirme a Lista de Espera</button></form></section>
        </>}
        {(route === 'carrito' || route === 'checkout') && (!rows.length ? <section className={panel}><p>Tu carrito está vacío.</p><button className="pill primary mt-4" onClick={() => shop()}>Explorar la tienda</button></section> :
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {route === 'carrito' ? <div className="space-y-4">{rows.map(item => <article key={item.id} className={`${panel} grid grid-cols-[74px_1fr] gap-4 sm:grid-cols-[130px_1fr]`}>
              <Photo src={item.id === 'yara' ? '38628.png' : item.image} alt={item.name} className="aspect-square w-full object-contain" /><div><div className="flex items-start justify-between gap-2"><h2 className="text-lg font-semibold">{item.name}</h2><button className="min-h-11 min-w-11" aria-label={`Eliminar ${item.name}`} onClick={() => change(item.id, -cart[item.id])}><Photo src="b44d0.png" className="mx-auto h-5 w-5 object-contain" /></button></div><p>{item.category}</p><div className="my-2 flex flex-wrap items-center gap-2"><button className="pill !px-0 min-w-11" aria-label={`Restar una unidad de ${item.name}`} onClick={() => change(item.id, -1)}>−</button><span aria-label="Cantidad">{cart[item.id]}</span><button className="pill !px-0 min-w-11" aria-label={`Sumar una unidad de ${item.name}`} onClick={() => change(item.id, 1)}>+</button></div><div className="text-right text-[#a00058]"><Price amount={item.price * cart[item.id]} /></div></div>
            </article>)}<form className={`${panel} flex flex-wrap gap-3`} onSubmit={event => { event.preventDefault(); const valid = coupon.trim().toUpperCase() === 'GLOW15'; setDiscount(valid); setCouponMessage(valid ? 'Cupón GLOW15 aplicado.' : 'Este cupón no es válido.') }}><label className="min-w-0 flex-1 basis-40">Cupón de descuento<input className={`${field} mt-1`} placeholder="GLOW15" value={coupon} onChange={event => setCoupon(event.target.value)} /></label><button className="pill self-end">Aplicar cupón</button>{couponMessage && <p role="status" className="w-full">{couponMessage}</p>}</form></div> :
            <form className="space-y-4" onSubmit={event => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              const number = `#CB-${new Date().getFullYear()}-${sequence}`
              setSequence(sequence + 1)
              setOrder({ number, total, message: `Hola, Romas Beauty. Este es mi pedido de demostración ${number}.\n${rows.map(item => `${cart[item.id]} × ${item.name}`).join('\n')}\nTotal: ${usd(total)} (${bs(total)} ref.)\nPago: ${payment}\nReferencia: ${data.get('reference')}\nEntrega: ${!shippable ? 'Curso' : delivery === 'retiro' ? 'Retiro en Maturín' : 'Envío Nacional'}\nCliente: ${data.get('name')}` })
              setCart({}); setDiscount(false); setCoupon(''); setCouponMessage(''); setShowMessage(false); setDelivery('retiro'); go('confirmacion')
            }}>
              <p className="rounded-lg bg-[#f3e2e4] p-4">Checkout de demostración. No realices pagos: no se enviarán ni se verificarán tus datos.</p>
              <fieldset className={`${panel} space-y-3`}><legend className="px-2 font-bold">1. Datos de contacto</legend>{[['name', 'Nombre y apellido', 'text', 'name'], ['email', 'Correo electrónico', 'email', 'email'], ['phone', 'Teléfono', 'tel', 'tel']].map(([name, label, type, auto]) => <label key={name} className="block">{label}<input className={`${field} mt-1`} name={name} type={type} autoComplete={auto} required /></label>)}</fieldset>
              <fieldset className={`${panel} space-y-2`}><legend className="px-2 font-bold">2. Entrega</legend>{shippable ? <><label className="block">Método de entrega<select className={`${field} mt-1`} value={delivery} onChange={event => setDelivery(event.target.value)}><option value="retiro">Retiro en Romas Beauty (Maturín - Gratis)</option><option value="envio">Envío Nacional (MRW / Zoom)</option></select></label>{delivery === 'envio' && <label className="block">Ciudad y dirección de entrega<input className={`${field} mt-1`} name="address" autoComplete="street-address" required /></label>}</> : <p>Inscripción a cursos, sin envío físico.</p>}</fieldset>
              <fieldset className={`${panel} space-y-3`}><legend className="px-2 font-bold">3. Método de pago</legend>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Opciones de pago">{['Pago Móvil', 'Zelle', 'Transferencia Bancaria'].map(method => <button key={method} type="button" aria-pressed={payment === method} onClick={() => setPayment(method)} className={`pill ${payment === method ? 'primary' : ''}`}>{method === 'Pago Móvil' ? 'Pago Móvil (Bs. tasa BCV)' : method === 'Zelle' ? 'Zelle (USD)' : method}</button>)}</div>
                <div className="rounded-lg bg-[#f3e2e4] p-3"><p><strong>{payment}</strong> · datos ficticios para la demo</p><p>{payment === 'Pago Móvil' ? 'Banco Demo · 0412-0000000 · V-00000000' : payment === 'Zelle' ? 'pagos@example.com' : 'Banco Demo · Cuenta 0000-0000-00-0000000000'}</p><div className="mt-2"><Price amount={total} /></div>{payment === 'Pago Móvil' && <button className="pill mt-2" type="button" onClick={async () => { try { await navigator.clipboard.writeText('Banco Demo · 0412-0000000 · V-00000000'); setToast('Datos bancarios de ejemplo copiados.') } catch { setToast('No se pudo copiar. Selecciona los datos bancarios manualmente.') } }}>Copiar datos bancarios</button>}</div>
                <label key={payment} className="block">{payment === 'Pago Móvil' ? 'Referencia de 6 dígitos' : 'Referencia de la operación'}<input name="reference" className={`${field} mt-1`} autoComplete="off" inputMode={payment === 'Pago Móvil' ? 'numeric' : 'text'} pattern={payment === 'Pago Móvil' ? '[0-9]{6}' : undefined} maxLength={payment === 'Pago Móvil' ? 6 : 40} required /></label>
              </fieldset>
              <div className={`${panel} flex flex-wrap items-center gap-3`}><label className="flex min-h-11 items-center gap-2"><input type="checkbox" required /> Acepto los Términos y Políticas</label><button type="button" className="navlink underline" onClick={() => setModal('terms')}>Leer condiciones de la demo</button></div>
              <button className="pill primary w-full">Confirmar pedido</button>
            </form>}{summary}
          </div>)}
        {route === 'confirmacion' && <section className={`${panel} mx-auto max-w-2xl space-y-4 text-center`}>{order ? <><h2 className="display text-2xl text-[#581a3d]">Pedido de demostración {order.number}</h2><p>Tu pedido está confirmado solo en esta sesión. No se hizo ningún cobro.</p><Price amount={order.total} /><div><button className="pill primary" onClick={() => setShowMessage(true)}>Simular envío de comprobante por WhatsApp</button></div>{showMessage && <label className="block text-left">Resumen prellenado (no enviado)<textarea className={`${field} mt-1`} rows={8} value={order.message} readOnly /></label>}</> : <p>No hay un pedido confirmado en esta sesión.</p>}<div><button className="pill" onClick={() => shop()}>Volver a la tienda</button></div></section>}
      </div>}
      {route === 'tienda' && <section className="mt-5 bg-[#f5e8ef]"><details open className="wrap py-4"><summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4"><h2 className="text-xl sm:text-2xl">Guía de Perfumes Árabes y Skincare Coreano para Piel Latina</h2><Photo src="4a915.png" className="chevron h-4 w-5 shrink-0 object-contain" /></summary><div className="max-w-4xl space-y-3 py-3"><p>La filosofía del skincare coreano (K-Beauty) revolucionó el cuidado facial al priorizar la salud de la barrera cutánea, la hidratación profunda y la prevención del daño solar. En Candy Blush adaptamos los 10 pasos tradicionales de la rutina coreana para crear regímenes efectivos y simplificados, diseñados a la medida de la piel latina.</p><p>Integrar cosmética coreana a tu cuidado diario ayuda a controlar brotes, atenuar hiperpigmentaciones, balancear la producción de sebo y devolver la luminosidad natural al rostro. Disponemos de limpiadores de bajo pH, sérums concentrados con mucina de caracol, centella asiática o niacinamida, y protectores solares de textura ligera sin residuo blanco.</p><p>Consulta nuestra guía por tipo de piel (grasa, mixta, seca o sensible) y adquiere productos 100% originales traídos desde Corea del Sur. Eleva tu piel al siguiente nivel con ingredientes respaldados por la ciencia cosmética.</p><p>Explora también los perfumes árabes y descubre perfiles florales, dulces y especiados para distintas ocasiones.</p></div></details></section>}
    </main>
    <footer className="border-t border-[#e9a9ca]">
      {route === 'inicio' && <div className="wrap flex items-start justify-between gap-6 py-6 max-md:flex-col">
        <div className="flex items-start gap-3">
          <Photo src="785a3.png" alt="Candy Blush" className="h-14 w-auto shrink-0" />
          <div className="max-w-xl">
            <p>Dalinda Guzmán — creadora de contenido venezolana especializada en belleza, maquillaje y skincare. Colaboraciones con marcas, cursos y contenido que conecta.</p>
            <nav aria-label="Explora" className="mt-1 flex h-[35px] w-[107px] items-center gap-x-[12px] gap-y-0">
              <a className="navlink min-w-11" href="#/tienda">Tienda</a>
              <a className="navlink min-w-11" href="#/academia">Cursos</a>
            </nav>
            <ul aria-label="Redes sociales" className="mt-3 flex flex-wrap gap-3">
              {[['b1668.png', 'Instagram'], ['5e290.png', 'TikTok'], ['93c2f.png', 'WhatsApp']].map(([src, name]) => <li key={name} className="grid size-11 place-items-center rounded-full border border-[#b75587]"><Photo src={src} alt={name} className="size-6 object-contain" /></li>)}
            </ul>
          </div>
        </div>
        <div>
          <h3 className="mb-1 text-base font-semibold">Contacto</h3>
          <a className="navlink break-all underline" href="mailto:hola@candyblush.com.es">hola@candyblush.com.es</a>
          <p>Maturín, Venezuela</p>
          <button className="navlink underline" onClick={() => setModal('b2b')}>Contactar a Candy Blush</button>
        </div>
      </div>}
      <div className="wrap flex flex-wrap justify-between gap-2 py-5 text-sm"><span>© {new Date().getFullYear()} Candy Blush · Dalinda Guzmán. Todos los derechos reservados.</span><span>Maquillaje y belleza desde Venezuela para el mundo.</span></div>
    </footer>
    <div role="status" className={toast ? 'fixed bottom-4 right-4 z-30 max-w-[calc(100%-2rem)] rounded-xl bg-[#240714] px-4 py-3 text-white shadow-lg' : 'sr-only'}>{toast}</div>
    {modal && typeof modal === 'object' && <Modal key={modal.id} title={modal.name} wide close={() => setModal(null)}><div className="grid items-center gap-6 md:grid-cols-[42%_1fr]"><Photo src={modal.id === 'yara' ? '1a26a.png' : modal.image} alt={modal.name} className="max-h-[36dvh] w-full rounded border border-[#decdd4] bg-white object-contain md:max-h-[52dvh]" /><div className="space-y-4"><p aria-hidden="true" className="text-2xl font-bold sm:text-3xl">{modal.name}</p><p>{modal.description}</p><ProductIndicators /><div><strong className="block text-3xl">{usd(modal.price)}</strong><p>Pago Móvil • Zelle • Retiro en Venezuela</p><p className="text-sm text-[#6c4056]">{bs(modal.price)} ref.</p></div><button className="pill w-full" onClick={() => add(modal, true)}>Comprar ahora</button></div></div></Modal>}
    {modal === 'b2b' && <Modal title="Solicitar Media Kit / Trabaja Conmigo" close={() => setModal(null)}><form className="space-y-3" onSubmit={event => { event.preventDefault(); setModal(null); setToast('Solicitud simulada. No se han enviado tus datos.') }}><p>Cuéntanos sobre tu marca. Este formulario es una demostración y no envía mensajes.</p><label className="block">Nombre o marca<input className={field} required /></label><label className="block">Correo de contacto<input className={field} type="email" required /></label><label className="block">Cuéntanos sobre tu propuesta<textarea className={field} rows={4} required /></label><button className="pill primary w-full">Simular solicitud</button></form></Modal>}
    {modal === 'quiz' && <Modal title="Quiz de Skincare Coreano" close={() => setModal(null)}><label className="block">¿Cuál es tu tipo de piel?<select className={`${field} mt-2`} value={quizSkin} onChange={event => setQuizSkin(event.target.value)}>{['Grasa/Mixta', 'Seca', 'Sensible'].map(value => <option key={value}>{value}</option>)}</select></label><button className="pill primary mt-4" onClick={() => { setCategories(['Skincare']); setSearch(''); setSkin([quizSkin]); go('tienda') }}>Ver productos para mi piel</button></Modal>}
    {modal === 'aula' && <Modal title="Aula CandyBlush" close={() => setModal(null)}><p>Esta demo no incluye cuentas ni acceso a clases. Puedes explorar los cursos online y simular una inscripción.</p><button className="pill mt-4" onClick={() => { setAcademySection('Online'); setModal(null) }}>Explorar cursos online</button></Modal>}
    {modal === 'terms' && <Modal title="Términos y Políticas de la demo" close={() => setModal(null)}><p>No se procesan pagos ni se envían pedidos. El carrito se guarda en este navegador; los datos de contacto y la referencia solo se usan en memoria y se pierden al recargar.</p></Modal>}
  </div>
}
