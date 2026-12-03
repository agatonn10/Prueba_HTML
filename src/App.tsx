import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, ChefHat, ChevronDown, Clock3, Flame, Instagram, MapPin, Minus, Plus, Search, ShoppingBag, Sparkles, X } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { CartItem, Category, CheckoutData, Product } from './types'

const money = (value: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)
const emptyCheckout: CheckoutData = { customer_name: '', phone: '', address: '', notes: '' }

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkout, setCheckout] = useState<CheckoutData>(emptyCheckout)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let mounted = true
    async function loadMenu() {
      if (!supabase) { setLoading(false); return }
      const [productResult, categoryResult] = await Promise.all([
        supabase.from('products').select('id,name,description,price,image_url,category_id,is_featured,is_available').eq('is_available', true).order('created_at', { ascending: false }),
        supabase.from('categories').select('id,name,slug').eq('is_active', true).order('sort_order'),
      ])
      if (!mounted) return
      if (productResult.error || categoryResult.error) setError('No pudimos cargar el menú. Intenta de nuevo en unos minutos.')
      else { setProducts((productResult.data ?? []) as Product[]); setCategories((categoryResult.data ?? []) as Category[]) }
      setLoading(false)
    }
    void loadMenu()
    return () => { mounted = false }
  }, [])

  const filtered = useMemo(() => products.filter(p => {
    const categoryMatch = activeCategory === 'all' || p.category_id === activeCategory
    const searchMatch = (p.name + ' ' + (p.description ?? '')).toLowerCase().includes(search.toLowerCase())
    return categoryMatch && searchMatch
  }), [products, activeCategory, search])
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  function add(product: Product) {
    setCart(current => {
      const found = current.find(item => item.product.id === product.id)
      return found ? current.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { product, quantity: 1 }]
    })
    setNotice('Añadido a tu pedido')
    window.setTimeout(() => setNotice(''), 1800)
  }
  function changeQuantity(id: string, delta: number) {
    setCart(current => current.map(item => item.product.id === id ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0))
  }
  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !cart.length) return
    setSending(true)
    const { data, error: orderError } = await supabase.rpc('place_order', {
      p_customer_name: checkout.customer_name.trim(),
      p_phone: checkout.phone.trim(),
      p_address: checkout.address.trim(),
      p_notes: checkout.notes.trim() || null,
      p_items: cart.map(item => ({ product_id: item.product.id, quantity: item.quantity })),
    })
    setSending(false)
    if (orderError) { setError('No se pudo registrar el pedido. Verifica los datos e inténtalo otra vez.'); return }
    const orderNumber = typeof data === 'string' ? data : (data as { order_number?: string })?.order_number
    setCart([])
    setCheckout(emptyCheckout)
    setCheckoutOpen(false)
    setCartOpen(false)
    setNotice(orderNumber ? '¡Pedido recibido! Código: ' + orderNumber : '¡Pedido recibido correctamente!')
    window.setTimeout(() => setNotice(''), 5000)
  }

  return <div className="site-shell">
    <div className="topline"><span><Sparkles size={13} /> HECHO AL MOMENTO, HECHO CON ACTITUD</span><span className="topline-right"><MapPin size={13} /> GIRÓN · SANTANDER</span></div>
    <header className="nav wrap">
      <a className="brand" href="#" aria-label="Inicio"><span className="brand-mark"><Flame size={22} fill="currentColor" /></span><span>ANTOJO<span className="brand-dot">.</span><small>COCINA URBANA</small></span></a>
      <nav><a href="#menu">Menú</a><a href="#nosotros">Nuestra esencia</a><a href="#pedido">Cómo pedir</a></nav>
      <button className="cart-trigger" onClick={() => setCartOpen(true)}><ShoppingBag size={17} /><span>Tu pedido</span><b>{count}</b></button>
    </header>

    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> NO ES SOLO COMIDA RÁPIDA</div>
          <h1>EL ANTOJO<br />NO <em>ESPERA.</em></h1>
          <p className="hero-text">Hamburguesas, papas y mucho sabor. Preparado al momento para esos antojos que merecen toda tu atención.</p>
          <div className="hero-actions"><a className="button button-primary" href="#menu">Explorar el menú <ArrowRight size={17} /></a><span className="hero-note"><Clock3 size={15} /> Preparado al pedir</span></div>
          <div className="hero-stats"><div><strong>100<span>%</span></strong><small>ANTOJO REAL</small></div><div><strong>0</strong><small>GANAS DE ESPERAR</small></div><div><strong>∞</strong><small>BUEN SABOR</small></div></div>
        </div>
        <div className="hero-art" aria-label="Fotografía de hamburguesa doble con queso"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sticker">SABOR<br />SIN PAUSA <ArrowRight size={17} /></div><img className="hero-burger" src="/images/antojo-burger.webp" alt="Hamburguesa doble con queso, pepinillos, tomate y lechuga" style={{ width: "min(94%, 390px)", maxHeight: "390px", height: "auto", objectFit: "contain", position: "relative", zIndex: 2, filter: "saturate(1.08) contrast(1.04) drop-shadow(0 25px 24px #0009)" }} /><div className="art-caption">RECIÉN HECHO <span>✳</span> SIN COMPLICACIONES</div></div>
      </section>

      <section className="ticker"><div>BUENOS INGREDIENTES <span>✳</span> GRANDES ANTOJOS <span>✳</span> CERO ABURRIMIENTO <span>✳</span> BUENOS INGREDIENTES <span>✳</span> GRANDES ANTOJOS <span>✳</span></div></section>

      <section className="menu-section wrap" id="menu">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> LA PARTE IMPORTANTE</div><h2>ELIGE TU <em>ANTOJO.</em></h2></div><p>Lo difícil no es encontrar algo rico.<br />Es decidir por dónde empezar.</p></div>
        <div className="menu-tools"><div className="category-list"><button className={activeCategory === 'all' ? 'category active' : 'category'} onClick={() => setActiveCategory('all')}>Todo el menú</button>{categories.map(category => <button key={category.id} className={activeCategory === category.id ? 'category active' : 'category'} onClick={() => setActiveCategory(category.id)}>{category.name}</button>)}</div><label className="search-box"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar antojo..." /></label></div>
        {!isSupabaseConfigured && <div className="setup-message"><ChefHat size={20} /><div><strong>El menú está listo para conectarse.</strong><span>Configura las variables de Supabase y ejecuta el esquema incluido en <code>supabase/schema.sql</code> para publicar tus productos reales.</span></div></div>}
        {error && <p className="error-message">{error}</p>}
        {loading ? <div className="empty-state">Cargando menú...</div> : filtered.length ? <div className="product-grid">{filtered.map((product, index) => <article className="product-card" key={product.id}><div className={'product-visual visual-' + (index % 4)}>{product.image_url ? <img src={product.image_url} alt={product.name} /> : <div className="visual-placeholder"><span>ANTOJO<span className="brand-dot">.</span></span><small>RECIÉN HECHO</small></div>}{product.is_featured && <span className="featured-tag"><Flame size={12} /> FAVORITO</span>}</div><div className="product-info"><div><h3>{product.name}</h3><p>{product.description}</p></div><div className="product-bottom"><strong>{money(product.price)}</strong><button aria-label={'Agregar ' + product.name} onClick={() => add(product)}><Plus size={18} /></button></div></div></article>)}</div> : <div className="empty-state"><ChefHat size={28} /><strong>{products.length ? 'No encontramos ese antojo.' : 'Estamos preparando el menú.'}</strong><span>{products.length ? 'Prueba con otra búsqueda o categoría.' : 'Pronto podrás ver aquí los productos disponibles.'}</span></div>}
      </section>

      <section className="manifesto" id="nosotros"><div className="wrap manifesto-inner"><div className="manifesto-symbol">✳</div><div><div className="eyebrow"><span className="eyebrow-line" /> NUESTRA FILOSOFÍA</div><h2>EL BUEN SABOR<br />NO NECESITA <em>EXCUSAS.</em></h2><p>Creemos en la comida que alegra el día, en los ingredientes que se sienten y en los antojos que se disfrutan hasta el último bocado.</p></div><span className="manifesto-side">SABOR SIN PAUSA — EST. 2026</span></div></section>

      <section className="how-section wrap" id="pedido"><div className="eyebrow"><span className="eyebrow-line" /> FÁCIL, COMO DEBE SER</div><h2>DE TU PANTALLA<br />A <em>TU MESA.</em></h2><div className="steps"><div><span>01</span><ShoppingBag /><h3>Elige tus favoritos</h3><p>Explora el menú y agrega lo que se te antoje.</p></div><div><span>02</span><ChefHat /><h3>Cuéntanos dónde</h3><p>Déjanos tus datos y la dirección de entrega.</p></div><div><span>03</span><Flame /><h3>Disfruta el momento</h3><p>Preparamos tu pedido para que lo disfrutes.</p></div></div></section>
    </main>

    <footer><div className="wrap footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark"><Flame size={20} fill="currentColor" /></span><span>ANTOJO<span className="brand-dot">.</span><small>COCINA URBANA</small></span></a><p>El antojo no espera. © 2026</p><a className="social-link" href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a></div></footer>

    {notice && <div className="toast"><Check size={16} /> {notice}</div>}
    {cartOpen && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false) }}><aside className="drawer"><div className="drawer-head"><div><span className="eyebrow">TU SELECCIÓN</span><h2>EL PEDIDO<span className="brand-dot">.</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Cerrar"><X /></button></div>{cart.length ? <><div className="cart-lines">{cart.map(item => <div className="cart-line" key={item.product.id}><div className="cart-thumb">{item.product.image_url ? <img src={item.product.image_url} alt="" /> : <Flame />}</div><div className="cart-line-info"><strong>{item.product.name}</strong><span>{money(item.product.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item.product.id, -1)} aria-label="Restar"><Minus size={13} /></button><b>{item.quantity}</b><button onClick={() => changeQuantity(item.product.id, 1)} aria-label="Sumar"><Plus size={13} /></button></div></div><strong className="line-total">{money(item.product.price * item.quantity)}</strong></div>)}</div><div className="drawer-bottom"><div className="total-row"><span>Subtotal</span><strong>{money(total)}</strong></div><p>El costo de domicilio se confirmará según la ubicación.</p><button className="button button-primary full-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true) }}>Continuar con mis datos <ArrowRight size={17} /></button></div></> : <div className="empty-cart"><ShoppingBag size={34} /><strong>Tu pedido está esperando.</strong><span>Agrega algo rico del menú.</span><button className="button button-primary" onClick={() => setCartOpen(false)}>Volver al menú</button></div>}</aside></div>}
    {checkoutOpen && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setCheckoutOpen(false) }}><section className="checkout-modal"><div className="drawer-head"><div><span className="eyebrow">UN ÚLTIMO PASO</span><h2>¿A DÓNDE VAMOS?</h2></div><button className="icon-button" onClick={() => setCheckoutOpen(false)} aria-label="Cerrar"><X /></button></div>{!isSupabaseConfigured ? <div className="setup-message"><ChefHat /><div><strong>Pedidos aún no habilitados.</strong><span>Conecta Supabase y aplica el esquema de base de datos para recibir pedidos reales.</span></div></div> : <form onSubmit={placeOrder} className="checkout-form"><label>Tu nombre<input required minLength={2} value={checkout.customer_name} onChange={e => setCheckout({ ...checkout, customer_name: e.target.value })} placeholder="¿Cómo te llamas?" /></label><label>Teléfono<input required type="tel" minLength={7} value={checkout.phone} onChange={e => setCheckout({ ...checkout, phone: e.target.value })} placeholder="Tu número de contacto" /></label><label>Dirección de entrega<textarea required minLength={8} value={checkout.address} onChange={e => setCheckout({ ...checkout, address: e.target.value })} placeholder="Barrio, calle, número, referencias..." /></label><label>Notas para tu pedido <span>(opcional)</span><textarea value={checkout.notes} onChange={e => setCheckout({ ...checkout, notes: e.target.value })} placeholder="Indicaciones especiales..." /></label><div className="total-row"><span>Total de productos</span><strong>{money(total)}</strong></div><button className="button button-primary full-button" disabled={sending}>{sending ? 'Enviando pedido...' : 'Confirmar pedido'} <ArrowRight size={17} /></button></form>}</section></div>}
    <a className="mobile-cart" href="#menu" onClick={e => { e.preventDefault(); setCartOpen(true) }}><ShoppingBag size={17} /> Ver pedido <b>{count}</b><span>{money(total)}</span></a>
  </div>
}