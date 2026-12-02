import { type FormEvent, useEffect, useState } from 'react'
import { serviceItems } from './data'

type CatalogProduct = { slug: string; name: string; image: string; price: number; originalPrice: number; description: string; storage: string }
type CatalogResponse = { title: string; products: CatalogProduct[] }
type ProductResponse = CatalogProduct & { category: string }
type ProductAssessment = {
  product: ProductResponse
  inspection: { ageYears: number; complaints: string[]; condition: string; source: string }
  pricing: { currency: string; referencePrice: number; ageAdjustment: number; issueAdjustment: number; conditionAdjustment: number; assessedPrice: number; listedPrice: number }
}
type InventoryResponse = {
  id: string
  imei: string
  imageUrl: string
  modelVariant: { storage: string; color: string; model: { name: string; brand: string } }
  conditionGrade: string
  warrantyStatus: string
  salePrice: number
  currency: string
  specifications: Record<string, string>
  conditionReport: Record<string, string>
  status: string
}

function useApi<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setData(null)
    setError('')
    fetch(url, { signal: controller.signal }).then(async (response) => {
      const body = await response.json()
      if (!response.ok) throw new Error(body.error ?? 'Could not load this page.')
      return body as T
    }).then(setData).catch((reason: unknown) => {
      if (reason instanceof Error && reason.name !== 'AbortError') setError(reason.message)
    })
    return () => controller.abort()
  }, [url])
  return { data, error }
}

export default function ServicePage({ pathname }: { pathname: string }) {
  if (pathname === '/stores') return <StorePage />
  if (pathname === '/login') return <LoginPage />
  if (pathname.startsWith('/product/imei/')) return <ImeiPage imei={pathname.slice('/product/imei/'.length)} />
  if (pathname.startsWith('/catalog/')) return <CatalogPage slug={pathname.slice('/catalog/'.length)} />
  if (pathname.startsWith('/product/') && pathname.endsWith('/assessment')) return <ProductAssessmentPage slug={pathname.slice('/product/'.length, -'/assessment'.length)} />
  if (pathname.startsWith('/product/')) return <ProductPage slug={pathname.slice('/product/'.length)} />

  const service = serviceItems.find((item) => item.href === pathname)
  if (!service) return <PageMessage title="Page not found" message="Return home to browse Cashify services." />
  const slug = pathname.split('/').filter(Boolean).join('-')
  return <main className="route-page"><a className="route-back" href="/">← Cashify home</a>
    <section className="route-panel" aria-labelledby="service-title">
      <span className="eyebrow">Cashify services</span>
      <div className="route-icon" aria-hidden="true"><img src={service.image} alt="" /></div>
      <h1 id="service-title">{service.title}</h1>
      <p>{service.subtitle}. Browse available options and choose the next step that works for you.</p>
      <ul><li>Clear choices to get started</li><li>Browse related devices and services</li><li>Ask for more information before you decide</li></ul>
      <a className="primary-btn route-action" href={`/catalog/${slug}`}>Continue to available options <span aria-hidden="true">→</span></a>
      <a className="route-secondary" href="/#services">Browse all services</a>
    </section>
  </main>
}

function ImeiPage({ imei }: { imei: string }) {
  const { data: item, error } = useApi<InventoryResponse>(`/api/v1/inventory/imei/${encodeURIComponent(imei)}`)
  if (error) return <PageMessage title="Device not found" message="No device found matching this IMEI." />
  if (!item) return <PageMessage title="Checking device…" message="Looking up the exact inventory unit." />
  return <main className="route-page"><a className="route-back" href="/">← Cashify home</a><section className="product-page imei-product-page">
    <div className="imei-device-art"><img src={item.imageUrl} alt={`${item.modelVariant.model.brand} ${item.modelVariant.model.name}`} /></div>
    <div className="product-detail-copy"><span className="eyebrow">Exact inventory match</span><h1>{item.modelVariant.model.brand} {item.modelVariant.model.name}</h1><p>{item.modelVariant.storage} · {item.modelVariant.color}</p><p className="product-storage">IMEI: {item.imei}</p><div className="catalog-price"><strong>₹{item.salePrice.toLocaleString('en-IN')}</strong><span>{item.status === 'AVAILABLE' ? 'Available' : item.status}</span></div>
      <div className="imei-facts"><p><strong>Condition</strong><span>{item.conditionGrade}</span></p><p><strong>Warranty</strong><span>{item.warrantyStatus}</span></p>{Object.entries(item.specifications).map(([label, value]) => <p key={label}><strong>{label}</strong><span>{value}</span></p>)}</div>
      <h2 className="imei-report-title">Condition report</h2><div className="imei-facts">{Object.entries(item.conditionReport).map(([label, value]) => <p key={label}><strong>{label}</strong><span>{value}</span></p>)}</div>
    </div>
  </section></main>
}

function CatalogPage({ slug }: { slug: string }) {
  const { data, error } = useApi<CatalogResponse>(`/api/catalog/${encodeURIComponent(slug)}`)
  if (error) return <PageMessage title="Catalog unavailable" message={error} />
  if (!data) return <PageMessage title="Loading options…" message="Connecting to the Cashify catalog." />
  return <main className="route-page"><a className="route-back" href="/">← Cashify home</a><section className="catalog-page">
    <span className="eyebrow">Cashify catalog</span><h1>{data.title}</h1><p>Choose an option to see details and continue.</p>
    {data.products.length ? <div className="catalog-grid">{data.products.map((product) => <a className="catalog-product" href={`/product/${product.slug}`} key={product.slug}>
      <div className="catalog-product-image"><img src={product.image} alt={product.name} /></div><div className="catalog-product-copy"><h2>{product.name}</h2><span>{product.storage}</span><div className="catalog-price"><strong>₹{product.price.toLocaleString('en-IN')}</strong><del>₹{product.originalPrice.toLocaleString('en-IN')}</del></div><span className="catalog-continue">View details →</span></div>
    </a>)}</div> : <p>No options are listed right now.</p>}
  </section></main>
}

function ProductPage({ slug }: { slug: string }) {
  const { data: product, error } = useApi<ProductResponse>(`/api/products/${encodeURIComponent(slug)}`)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [assessmentUrl, setAssessmentUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Open the real route directly during the submit click. Opening about:blank
    // and navigating it after fetch can leave a blank tab under popup policies.
    const nextAssessmentUrl = `/product/${encodeURIComponent(slug)}/assessment`
    window.open(nextAssessmentUrl, '_blank', 'noopener,noreferrer')
    setSubmitting(true)
    setMessage('')
    setAssessmentUrl('')
    try {
      const response = await fetch('/api/enquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productSlug: slug, name, phone }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Could not send request.')
      setMessage(`${result.message} Reference: ${result.id.slice(0, 8).toUpperCase()}.`)
      setAssessmentUrl(`${nextAssessmentUrl}?ref=${encodeURIComponent(result.id)}`)
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'Could not send request.')
    }
    finally { setSubmitting(false) }
  }
  if (error) return <PageMessage title="Item unavailable" message={error} />
  if (!product) return <PageMessage title="Loading details…" message="Connecting to the Cashify catalog." />
  return <main className="route-page"><a className="route-back" href={`/catalog/${product.category}`}>← Back to options</a><section className="product-page">
    <div className="product-detail-image"><img src={product.image} alt={product.name} /></div><div className="product-detail-copy"><span className="eyebrow">Cashify product details</span><h1>{product.name}</h1><p>{product.description}</p><p className="product-storage">{product.storage}</p><div className="catalog-price"><strong>₹{product.price.toLocaleString('en-IN')}</strong><del>₹{product.originalPrice.toLocaleString('en-IN')}</del></div>
      <form className="enquiry-form" onSubmit={submitEnquiry}><h2>Request more information</h2><label htmlFor="enquiry-name">Name</label><input id="enquiry-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} /><label htmlFor="enquiry-phone">Phone number</label><input id="enquiry-phone" inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))} required minLength={10} maxLength={10} /><button className="primary-btn" disabled={submitting}>{submitting ? 'Sending…' : 'Send enquiry'}</button>{message && <p role="status">{message}</p>}{assessmentUrl && <a className="assessment-open-link" href={assessmentUrl} target="_blank" rel="noopener noreferrer">Open product age, complaints & pricing in a new tab ↗</a>}</form>
    </div>
  </section></main>
}

function ProductAssessmentPage({ slug }: { slug: string }) {
  const { data, error } = useApi<ProductAssessment>(`/api/products/${encodeURIComponent(slug)}/assessment`)
  if (error) return <PageMessage title="Assessment unavailable" message={error} />
  if (!data) return <PageMessage title="Loading product assessment…" message="Loading condition and pricing details." />
  const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
  return <main className="route-page"><a className="route-back" href={`/product/${slug}`}>← Back to product</a>
    <section className="assessment-page">
      <div className="assessment-heading"><span className="eyebrow">Product assessment</span><h1>{data.product.name}</h1><p>{data.product.storage} · Condition: {data.inspection.condition}</p></div>
      <div className="assessment-content">
        <div className="assessment-product-image"><img src={data.product.image} alt={data.product.name} /></div>
        <div className="assessment-details"><h2>Age & inspection</h2><dl><div><dt>Estimated age</dt><dd>About {data.inspection.ageYears} years</dd></div><div><dt>Condition</dt><dd>{data.inspection.condition}</dd></div></dl>
          <h2>Reported complaints</h2><ul>{data.inspection.complaints.map((complaint) => <li key={complaint}>{complaint}</li>)}</ul>
          <h2>Price assessment</h2><dl className="assessment-pricing"><div><dt>Reference price</dt><dd>{money(data.pricing.referencePrice)}</dd></div><div><dt>Age adjustment</dt><dd>−{money(data.pricing.ageAdjustment)}</dd></div><div><dt>Issue adjustment</dt><dd>−{money(data.pricing.issueAdjustment)}</dd></div><div><dt>Condition adjustment</dt><dd>{data.pricing.conditionAdjustment < 0 ? '−' : '+'}{money(Math.abs(data.pricing.conditionAdjustment))}</dd></div><div className="assessment-total"><dt>Assessed price</dt><dd>{money(data.pricing.assessedPrice)}</dd></div><div><dt>Current listed price</dt><dd>{money(data.pricing.listedPrice)}</dd></div></dl>
          <p className="assessment-disclaimer">{data.inspection.source}. The final offer can change after a physical device inspection.</p>
        </div>
      </div>
    </section>
  </main>
}

function StorePage() {
  const [pincode, setPincode] = useState('')
  const [message, setMessage] = useState('')
  const [stores, setStores] = useState<Array<{ name: string; area: string; distance: string }>>([])
  const [loading, setLoading] = useState(false)
  const checkPincode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const response = await fetch('/api/stores', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pincode }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setStores(result.stores)
      setMessage(result.message)
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'Store lookup failed.') }
    finally { setLoading(false) }
  }
  return <main className="route-page"><a className="route-back" href="/">← Cashify home</a><section className="store-page" aria-labelledby="store-title">
    <div><span className="eyebrow">Cashify Store</span><h1 id="store-title">Check availability near you.</h1><p>Enter your pincode to find a nearby Cashify Experience Center.</p><form className="store-lookup" onSubmit={checkPincode}><label htmlFor="store-pincode">Enter your pincode</label><div className="pincode-input-row"><input id="store-pincode" inputMode="numeric" maxLength={6} value={pincode} onChange={(event) => setPincode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6 digit pincode" required /><button className="primary-btn compact" type="submit" disabled={loading}>{loading ? 'Checking…' : 'Check'}</button></div>{message && <p role="status">{message}</p>}{stores.map((store) => <p className="store-match" key={store.name}><strong>{store.name}</strong><br />{store.area} · {store.distance}</p>)}</form></div>
    <img src="/nearbystr.avif" alt="Illustration of a Cashify Experience Center" />
  </section></main>
}

function LoginPage() {
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const response = await fetch('/api/auth', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone }) })
    const result = await response.json()
    setMessage(result.message ?? result.error)
  }
  return <main className="route-page"><a className="route-back" href="/">← Cashify home</a><section className="route-panel"><span className="eyebrow">Your Cashify account</span><h1>Login</h1><form className="store-lookup" onSubmit={submit}><label htmlFor="login-phone">Mobile number</label><input id="login-phone" inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))} required minLength={10} maxLength={10} /><button className="primary-btn" type="submit">Continue</button>{message && <p role="status">{message}</p>}</form></section></main>
}

function PageMessage({ title, message }: { title: string; message: string }) {
  return <main className="route-page"><a className="route-back" href="/">← Cashify home</a><section className="route-panel"><span className="eyebrow">Cashify</span><h1>{title}</h1><p>{message}</p><a className="primary-btn route-action" href="/">Explore Cashify</a></section></main>
}
