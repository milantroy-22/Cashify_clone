import { type FormEvent, useEffect, useState } from 'react'
import { serviceItems } from './data'
import ServicePage from './ServicePage'

const categories = [
  ['Sell Phone', '/sell-phone'],
  ['Sell Gadgets', '/buy-gadgets'],
  ['Buy Refurbished Devices', '/refurbished/phones'],
  ['Find New Gadget', '/find-phone'],
  ['Buy Laptop', '/refurbished/laptops'],
  ['Cashify Store', '/stores'],
]
const reviews = [
  ['Can I sell my phone from home?', 'Yes. Get a quote and arrange convenient doorstep pickup.'],
  ['Are refurbished devices checked?', 'Every listed device goes through quality checks.'],
  ['How do repairs work?', 'Choose a repair service and get clear next steps.'],
  ['How was your Cashify experience?', 'Fast, simple, and transparent from start to finish.'],
]

const promotions = [
  { slug: 'oneplus-11r', brand: 'OnePlus', device: 'OnePlus 11R', badge: 'LIMITED TIME OFFER', title: 'OnePlus 11R, ready for your next upgrade.', detail: 'Flagship speed, quality checked and ready to go.', price: 'From ₹24,999', image: '/products/oneplus-11r.png', tone: 'oneplus' },
  { slug: 'iphone-13', brand: 'Apple', device: 'iPhone 13', badge: 'APPLE DAYS', title: 'Make the switch to iPhone.', detail: 'Shop quality checked iPhones with great value.', price: 'From ₹36,999', image: '/products/iphone-13.png', tone: 'apple' },
  { slug: 'galaxy-s23', brand: 'Samsung', device: 'Samsung Galaxy S23', badge: 'SAMSUNG UPGRADE DAYS', title: 'A Galaxy upgrade is closer than you think.', detail: 'Explore a powerful Galaxy, quality checked by Cashify.', price: 'From ₹44,999', image: '/products/samsung-galaxy-s23.png', tone: 'samsung' },
  { slug: 'pixel-8', brand: 'Google Pixel', device: 'Google Pixel 8', badge: 'SMARTER WITH PIXEL', title: 'Capture more with Google Pixel.', detail: 'Explore Pixel phones with helpful Google features.', price: 'From ₹41,999', image: '/products/pixel.avif', tone: 'pixel' },
]

const faqGroups = {
  SellSmart: [
    ['What documents do I need to sell my old phone on Cashify?', 'Keep a valid photo ID ready. Our pickup partner will guide you through the verification steps when collecting your phone.'],
    ['What if my phone pickup is delayed?', 'Check your pickup details from the order confirmation or contact support to reschedule.'],
    ['My phone is not listed on the website. What should I do?', 'Choose the closest model from the sell flow or contact support so we can help identify your device.'],
    ['How do I sell my old mobile phone in 3 steps?', 'Select your phone, answer a few questions about its condition, then choose a convenient pickup slot.'],
    ['When will I receive payment for my old phone?', 'Payment is initiated after the pickup inspection is complete, using the method selected during the sale.'],
    ['Can I cancel a phone sale after booking?', 'Contact support or use your booking details to cancel before the pickup is completed.'],
  ],
  SmartBuy: [
    ['Are Cashify refurbished phones quality checked?', 'Each listed device is checked for key functions and its condition grade is shown before purchase.'],
    ['What warranty comes with a refurbished device?', 'Warranty coverage depends on the device listing. Check the product details for the exact coverage.'],
    ['Can I return or replace a refurbished phone?', 'Return and replacement eligibility depends on the order and the policy shown at checkout.'],
    ['Can I buy a phone without exchanging my old one?', 'Yes. You can browse and buy devices without starting an exchange.'],
    ['How can I track my order?', 'Use the order details shared after purchase or contact support for delivery tracking.'],
    ['Are chargers and accessories included?', 'Included accessories vary by listing. Review the product page for the contents of that device.'],
  ],
  'Repair/Others': [
    ['How can I book a phone repair?', 'Choose Repair Phone from Our Services, select the issue, and follow the steps to arrange a repair.'],
    ['Can I get my device repaired at home?', 'Available repair and pickup options depend on your location and selected service.'],
    ['How do I find a Cashify store near me?', 'Open Nearby Stores and enter your pincode to see store availability for that area.'],
    ['How can I contact Cashify support?', 'Use the support options shown in your order details or the Help section in the Cashify app.'],
    ['Can Cashify recycle my old electronics?', 'Choose Recycle from Our Services to see the available recycling options.'],
    ['How can I update my service booking?', 'Use your booking details to contact support and request an update.'],
  ],
}

function HeaderChevron() {
  return <svg className="header-chevron" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1.25 5 5 5-5" /></svg>
}

function FAQSection() {
  const [activeTab, setActiveTab] = useState<keyof typeof faqGroups>('SellSmart')
  const [showAll, setShowAll] = useState(false)
  const faqs = faqGroups[activeTab]
  const visibleFaqs = showAll ? faqs : faqs.slice(0, 5)
  return <section className="faq-section" aria-labelledby="faq-title">
    <div className="faq-header"><h2 id="faq-title">Frequently Asked Questions</h2><div className="faq-tabs" role="tablist" aria-label="FAQ topics">
      {(Object.keys(faqGroups) as Array<keyof typeof faqGroups>).map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'active' : ''} onClick={() => { setActiveTab(tab); setShowAll(false) }}>{tab}</button>)}
    </div></div>
    <div className="faq-list">{visibleFaqs.map(([question, answer], index) => <details className="faq-item" key={`${activeTab}-${question}`} open={index === 0}>
      <summary>{question}<span aria-hidden="true">⌄</span></summary><p>{answer}</p>
    </details>)}</div>
    <button className="faq-more" type="button" onClick={() => setShowAll((shown) => !shown)}>{showAll ? 'Load Less FAQs' : 'Load More FAQs'}</button>
  </section>
}

function App() {
  const [headerSearch, setHeaderSearch] = useState('')
  const [searchMessage, setSearchMessage] = useState('')
  const [activePromotion, setActivePromotion] = useState(0)
  const [promotionPaused, setPromotionPaused] = useState(false)
  const route = window.location.pathname

  useEffect(() => {
    if (promotionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setActivePromotion((current) => (current + 1) % promotions.length), 5500)
    return () => window.clearInterval(timer)
  }, [promotionPaused])

  if (route !== '/') return <ServicePage pathname={route} />

  const submitSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = headerSearch.trim().toLowerCase()
    if (!query) return
    if (/^\d+$/.test(query)) {
      if (!/^\d{15}$/.test(query)) {
        setSearchMessage('No device found matching this IMEI.')
        return
      }
      setSearchMessage('Checking device IMEI…')
      try {
        const response = await fetch(`/api/v1/inventory/imei/${encodeURIComponent(query)}`)
        if (!response.ok) {
          setSearchMessage('No device found matching this IMEI.')
          return
        }
        window.location.assign(`/product/imei/${encodeURIComponent(query)}`)
      } catch {
        setSearchMessage('IMEI lookup is temporarily unavailable.')
      }
      return
    }
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      const data: { results: Array<{ name: string; href: string }> } = await response.json()
      if (data.results.length) window.location.assign(data.results[0].href)
      else setSearchMessage('No matching services. Try phone, laptop, store, repair, or PS5.')
    } catch { setSearchMessage('Search is temporarily unavailable.') }
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="container nav-row">
        <a className="brand-wrap" href="/" aria-label="Cashify home"><img className="brand-logo" src="/cashify-wordmark.png" alt="Cashify" /></a>
        <div className="search-wrap"><form className="header-search" role="search" onSubmit={submitSearch}><span aria-hidden="true">⌕</span><input type="search" inputMode={/^\d*$/.test(headerSearch) ? 'numeric' : 'search'} value={headerSearch} onChange={(event) => { setHeaderSearch(event.target.value); setSearchMessage('') }} placeholder="Search for mobiles, accessories, IMEI & more" aria-label="Search services, products, or a 15 digit IMEI" /></form>{searchMessage && <span className="search-message" role="status">{searchMessage}</span>}</div>
        <a className="nav-location" href="/stores" target="_blank" rel="noopener noreferrer"><svg className="location-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-7.1 8-13a8 8 0 1 0-16 0c0 5.9 8 13 8 13Z" /><circle cx="12" cy="9" r="3.1" /></svg><span>Gurgaon</span><HeaderChevron /></a>
        <a className="primary-btn nav-login" href="/login">Login</a>
      </div>
      <nav className="category-bar" aria-label="Product categories"><div className="container category-inner">
        <a href="/">All <HeaderChevron /></a>{categories.map(([label, href]) => <a href={href} key={label} target="_blank" rel="noopener noreferrer">{label} <HeaderChevron /></a>)}
        <details className="more-menu"><summary>More <HeaderChevron /></summary><div className="more-links"><a href="/repair-phone" target="_blank" rel="noopener noreferrer">Repairs</a><a href="/rent/ps5" target="_blank" rel="noopener noreferrer">Rent PS5</a><a href="/recycle" target="_blank" rel="noopener noreferrer">Recycle devices</a></div></details>
      </div></nav>
    </header>

    <main>
      <section className="hero-section"><div className="container hero-wrap">
        <div className="hero-carousel reference-banner">
          <a className={`promotion-slide promotion-${promotions[activePromotion].tone}`} href={`/product/${promotions[activePromotion].slug}`} aria-label={`${promotions[activePromotion].brand} offer: ${promotions[activePromotion].title} View product details`} onMouseEnter={() => setPromotionPaused(true)} onMouseLeave={() => setPromotionPaused(false)} onFocus={() => setPromotionPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPromotionPaused(false) }}>
            <div className="promotion-copy"><span className="promotion-badge">{promotions[activePromotion].badge}</span><span className="promotion-brand">{promotions[activePromotion].brand}</span><h2>{promotions[activePromotion].title}</h2><p>{promotions[activePromotion].detail}</p><strong>{promotions[activePromotion].price}</strong><span className="promotion-cta">View offer <span aria-hidden="true">→</span></span></div><div className="promotion-product"><img key={promotions[activePromotion].slug} src={promotions[activePromotion].image} alt={promotions[activePromotion].device} decoding="async" fetchPriority="high" /></div>
          </a>
          <button className="reference-arrow reference-arrow-left" type="button" onClick={() => setActivePromotion((activePromotion + promotions.length - 1) % promotions.length)} aria-label="Previous promotion">‹</button><button className="reference-arrow reference-arrow-right" type="button" onClick={() => setActivePromotion((activePromotion + 1) % promotions.length)} aria-label="Next promotion">›</button>
        </div>
        <div className="reference-dots" role="group" aria-label="Choose a promotion">{promotions.map((promotion, index) => <button key={promotion.slug} className={index === activePromotion ? 'active' : ''} type="button" aria-label={`${promotion.brand} promotion`} aria-current={index === activePromotion ? 'true' : undefined} onClick={() => setActivePromotion(index)} />)}</div>
      </div></section>

      <section id="services" className="services-section"><div className="container">
        <div className="section-title-row"><h1>Our Services</h1></div>
        <div className="service-grid">{serviceItems.map((item) => <a key={item.title} className="service-card" href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.title}: ${item.subtitle} (opens in a new tab)`}>
          <img className={`service-card-image${item.title === 'Rent PS5' ? ' service-card-image-contained' : ''}`} src={item.image} alt="" /><span className="service-card-title">{item.title}</span>
        </a>)}</div>
      </div></section>

      <section id="refurbished" className="refurbished-section"><div className="container">
        <div className="section-title-row"><h2>Buy Refurbished Devices</h2><a href="/catalog/refurbished-phones" className="text-link">Explore all →</a></div>
        <div className="catalog-preview">
          <a className="preview-card" href="/product/nothing-phone-2a"><img src="/products/nothing-phone-2a.png" alt="Nothing Phone (2a)" /><strong>Nothing Phone (2a)</strong><span>View details →</span></a>
          <a className="preview-card" href="/product/pixel-8"><img src="/products/pixel.avif" alt="Google Pixel" /><strong>Google Pixel</strong><span>Browse refurbished models →</span></a>
          <a className="preview-card" href="/catalog/refurbished-phones"><img src="/services/buy-phone.webp" alt="Refurbished phone" /><strong>Quality checked phones</strong><span>Find your next phone →</span></a>
        </div>
      </div></section>

      <section className="qa-section"><div className="container"><div className="section-title-row"><div><h2>Questions & answers</h2><p>Helpful answers from the Cashify community.</p></div></div></div>
        <div className="qa-marquee" aria-label="Customer questions, answers, and reviews"><div className="qa-track">{[0, 1].map((copy) => <div className="qa-group" key={copy} aria-hidden={copy === 1}>{reviews.map(([question, answer]) => <article className="qa-card" key={question}><div className="qa-stars" aria-label="5 out of 5 stars">★★★★★ <span>5.0</span></div><h3>{question}</h3><p>{answer}</p></article>)}</div>)}</div></div>
      </section>

      <FAQSection />
      <section className="download-app-image" aria-label="Download the Cashify app"><img src="/dwnld.png" alt="Download the Cashify app to sell phones, buy refurbished devices, and book repairs." /></section>
    </main>
    <footer className="app-footer"><img className="cashify-about" src="/cashify_about.png" alt="Cashify services, company information, support and registered office details" /></footer>
  </div>
}

export default App


