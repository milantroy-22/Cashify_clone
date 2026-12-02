import { createServer } from 'node:http'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { listServices, createImeiLookupController } from './server/controllers.mjs'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

let prismaClient = null
let prismaReady = false
const databaseConfigured = Boolean(process.env.DATABASE_URL)
if (databaseConfigured) {
  try {
    const { PrismaClient } = await import('@prisma/client')
    prismaClient = new PrismaClient()
  } catch {
    console.error('DATABASE_URL is set, but @prisma/client is unavailable. Run Prisma generate and install its runtime dependency.')
  }
}
const imeiLookupController = createImeiLookupController({ prisma: prismaClient, databaseConfigured })

function expressResponseAdapter(res) {
  let statusCode = 200
  return {
    status(code) { statusCode = code; return this },
    json(body) { return send(res, statusCode, body) },
  }
}

const products = [
  { slug: 'oneplus-11r', name: 'OnePlus 11R', category: 'refurbished-phones', image: '/products/oneplus-11r.png', price: 24999, originalPrice: 34999, description: 'A quality checked OnePlus 11R with fast performance, a vivid display, and a versatile camera system.', storage: '128 GB' },
  { slug: 'iphone-13', name: 'iPhone 13', category: 'refurbished-phones', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80', price: 36999, originalPrice: 49999, description: 'A quality checked iPhone with a bright display, capable cameras, and reliable everyday performance.', storage: '128 GB' },
  { slug: 'galaxy-s23', name: 'Samsung Galaxy S23', category: 'refurbished-phones', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=80', price: 44999, originalPrice: 62999, description: 'A compact flagship with a vivid display and a versatile camera system.', storage: '256 GB' },
  { slug: 'pixel-8', name: 'Google Pixel 8', category: 'refurbished-phones', image: '/products/pixel.avif', price: 41999, originalPrice: 57999, description: 'Google Pixel photography and helpful features in a quality checked device.', storage: '128 GB' },
  { slug: 'nothing-phone-2a', name: 'Nothing Phone (2a)', category: 'refurbished-phones', image: '/products/nothing-phone-2a.png', price: 19999, originalPrice: 26999, description: 'A distinctive Nothing design with a bright display and dependable everyday performance.', storage: '128 GB' },
  { slug: 'macbook-air', name: 'MacBook Air', category: 'refurbished-laptops', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80', price: 58999, originalPrice: 79999, description: 'A lightweight refurbished laptop for work, study, and creative projects.', storage: '256 GB' },
  { slug: 'thinkpad-laptop', name: 'ThinkPad Laptop', category: 'refurbished-laptops', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80', price: 42999, originalPrice: 61999, description: 'A dependable refurbished laptop with a comfortable keyboard and practical performance.', storage: '512 GB' },
  { slug: 'ps5-rental', name: 'PlayStation 5 Rental', category: 'rent-ps5', image: '/services/ps5img.png', price: 600, originalPrice: 900, description: 'Rent a PlayStation 5 and enjoy a ready-to-play gaming setup.', storage: 'Per day' },
  { slug: 'phone-screen-repair', name: 'Phone Screen Repair', category: 'repair-phone', image: '/services/repair-phone.webp', price: 2499, originalPrice: 3499, description: 'Request an inspection and repair estimate for a damaged phone screen.', storage: 'Estimate' },
  { slug: 'laptop-repair', name: 'Laptop Repair', category: 'repair-laptop', image: '/services/repair-laptop.webp', price: 1499, originalPrice: 2499, description: 'Request a diagnostic and repair estimate for your laptop.', storage: 'Estimate' },
  { slug: 'phone-accessories', name: 'Phone Accessories', category: 'accessories', image: '/services/new-accessories.webp', price: 499, originalPrice: 899, description: 'Everyday accessories for your phone and other devices.', storage: 'From' },
  { slug: 'camera-kit', name: 'Camera & Lens Kit', category: 'cameras-lenses', image: '/services/buy-cameras-lenses.webp', price: 18999, originalPrice: 24999, description: 'Explore camera gear for your next project.', storage: 'Bundle' },
  { slug: 'smartwatch', name: 'Refurbished Smartwatch', category: 'refurbished-smartwatches', image: '/services/buy-smartwatches.webp', price: 5999, originalPrice: 8999, description: 'A quality checked wearable to keep your everyday essentials close.', storage: 'Bluetooth' },
  { slug: 'tablet', name: 'Refurbished Tablet', category: 'refurbished-tablets', image: '/services/buy-tablets.webp', price: 11999, originalPrice: 16999, description: 'A refurbished tablet for reading, work, and entertainment.', storage: '128 GB' },
  { slug: 'gaming-console', name: 'Gaming Console', category: 'gaming-consoles', image: '/services/buy-gaming-consoles.webp', price: 32999, originalPrice: 44999, description: 'Find a console for your gaming setup.', storage: 'Console' },
  { slug: 'car-valuation', name: 'Sell Your Car', category: 'sell-car', image: '/services/sell-car.webp', price: 0, originalPrice: 0, description: 'Request a valuation appointment and get guidance for selling your car.', storage: 'Valuation' },
]

// Demo inspection data for the product assessment page. In production this
// should come from the inspected inventory unit, not from a model-wide default.
const demoProductAssessments = {
  'oneplus-11r': { ageYears: 3, complaints: ['Light frame wear'], condition: 'Good' },
  'iphone-13': { ageYears: 5, complaints: ['Minor marks on the body', 'Battery health verified'], condition: 'Good' },
  'galaxy-s23': { ageYears: 3, complaints: ['No functional complaints reported'], condition: 'Superb' },
  'pixel-8': { ageYears: 3, complaints: ['Light signs of use'], condition: 'Good' },
  'nothing-phone-2a': { ageYears: 2, complaints: ['No functional complaints reported'], condition: 'Superb' },
}

function calculateAssessment(product, inspection, source = 'Sample inspection data for this demo') {
  const complaints = Array.isArray(inspection.complaints) ? inspection.complaints : []
  const ageYears = Number(inspection.ageYears) || 0
  const referencePrice = Number(inspection.referencePrice ?? product.originalPrice)
  const ageDeduction = Math.round(referencePrice * Math.min(ageYears * 0.06, 0.3))
  const issueDeduction = complaints.some((complaint) => !String(complaint).toLowerCase().includes('no functional complaints'))
    ? Math.round(referencePrice * 0.03)
    : 0
  const grade = String(inspection.conditionGrade ?? inspection.condition ?? '').toUpperCase()
  const conditionAdjustment = Math.round(referencePrice * ({ FAIR: -0.08, GOOD: 0, SUPERB: 0.04 }[grade] ?? 0))
  const assessedPrice = Math.max(0, referencePrice - ageDeduction - issueDeduction + conditionAdjustment)
  return {
    product: { ...product },
    inspection: {
      ageYears,
      complaints,
      condition: inspection.conditionGrade ?? inspection.condition ?? 'Inspection pending',
      source: inspection.source ?? source,
      inspectedAt: inspection.inspectedAt ?? null,
    },
    pricing: {
      currency: 'INR',
      referencePrice,
      ageAdjustment: ageDeduction,
      issueAdjustment: issueDeduction,
      conditionAdjustment,
      assessedPrice,
      listedPrice: product.price,
    },
  }
}

function hasValidInspectionKey(req) {
  const expected = process.env.INSPECTION_API_KEY ?? ''
  const supplied = req.headers['x-inspection-api-key'] ?? ''
  if (!expected || typeof supplied !== 'string') return false
  const expectedBuffer = Buffer.from(expected)
  const suppliedBuffer = Buffer.from(supplied)
  return expectedBuffer.length === suppliedBuffer.length && timingSafeEqual(expectedBuffer, suppliedBuffer)
}

async function getProductAssessment(product) {
  if (prismaClient && prismaReady) {
    const listing = await prismaClient.productListing.findUnique({
      where: { slug: product.slug },
      include: { assessments: { where: { isCurrent: true }, orderBy: { inspectedAt: 'desc' }, take: 1 } },
    })
    const current = listing?.assessments?.[0]
    if (listing && current) {
      return calculateAssessment({ ...product, price: Number(listing.listedPrice), originalPrice: Number(listing.referencePrice) }, {
        ageYears: current.ageYears,
        conditionGrade: current.conditionGrade,
        complaints: current.complaints,
        referencePrice: current.referencePrice,
        source: current.source,
        inspectedAt: current.inspectedAt.toISOString(),
      }, 'Database inspection')
    }
  }
  const inspection = demoProductAssessments[product.slug] ?? {
    ageYears: 1,
    complaints: ['Inspection details are not available yet'],
    condition: 'Inspection pending',
  }
  return calculateAssessment(product, inspection)
}

const catalogMap = {
  'sell-phone': ['iphone-13', 'galaxy-s23', 'pixel-8', 'nothing-phone-2a'],
  'buy-gadgets': ['iphone-13', 'macbook-air', 'smartwatch', 'tablet'],
  'refurbished-phones': ['oneplus-11r', 'iphone-13', 'galaxy-s23', 'pixel-8', 'nothing-phone-2a'],
  accessories: ['phone-accessories', 'smartwatch'],
  'refurbished-laptops': ['macbook-air', 'thinkpad-laptop'],
  'rent-ps5': ['ps5-rental'],
  'cameras-lenses': ['camera-kit'],
  'pixel-upgrade': ['pixel-8', 'iphone-13'],
  'gaming-consoles': ['gaming-console', 'ps5-rental'],
  'repair-phone': ['phone-screen-repair'],
  'repair-laptop': ['laptop-repair'],
  'find-phone': ['iphone-13', 'galaxy-s23', 'pixel-8', 'nothing-phone-2a'],
  'refurbished-smartwatches': ['smartwatch'],
  'refurbished-tablets': ['tablet'],
  recycle: ['iphone-13', 'galaxy-s23'],
  'sell-car': ['car-valuation'],
}
const serviceNames = {
  'sell-phone': 'Sell Phone', 'buy-gadgets': 'Buy Gadgets', 'refurbished-phones': 'Buy Refurbished Phones',
  accessories: 'New Accessories', 'refurbished-laptops': 'Buy Laptops', 'rent-ps5': 'Rent PS5',
  'cameras-lenses': 'Buy Cameras & Lenses', 'pixel-upgrade': 'Pixel Upgrade', 'gaming-consoles': 'Buy Gaming Consoles',
  'repair-phone': 'Repair Phone', 'repair-laptop': 'Repair Laptop', 'find-phone': 'Find New Phone',
  'refurbished-smartwatches': 'Buy Smartwatches', 'refurbished-tablets': 'Buy Tablets', recycle: 'Recycle', 'sell-car': 'Sell Your Car',
}
const enquiries = []
const stores = [
  { name: 'Cashify Experience Center, Sector 29', pincode: '122001', area: 'Gurgaon', distance: '1.4 km' },
  { name: 'Cashify Experience Center, Cyber Hub', pincode: '122002', area: 'Gurgaon', distance: '2.8 km' },
  { name: 'Cashify Experience Center, DLF Phase 3', pincode: '122010', area: 'Gurgaon', distance: '3.2 km' },
]

async function initializeProductListings() {
  if (!prismaClient) return
  for (const product of products) {
    const listing = await prismaClient.productListing.upsert({
      where: { slug: product.slug },
      create: {
        slug: product.slug,
        name: product.name,
        category: product.category,
        imageUrl: product.image,
        description: product.description,
        storage: product.storage,
        referencePrice: product.originalPrice,
        listedPrice: product.price,
      },
      update: {},
    })
    const demoInspection = demoProductAssessments[product.slug]
    if (demoInspection) {
      const current = await prismaClient.productAssessment.findFirst({ where: { productListingId: listing.id, isCurrent: true } })
      if (!current) {
        await prismaClient.productAssessment.create({ data: {
          productListingId: listing.id,
          ageYears: demoInspection.ageYears,
          conditionGrade: demoInspection.condition,
          complaints: demoInspection.complaints,
          referencePrice: product.originalPrice,
          source: 'DEMO_SEED',
        } })
      }
    }
  }
  prismaReady = true
}

try {
  await initializeProductListings()
} catch (error) {
  console.error('Product assessment database initialization failed. Apply the Prisma schema before starting the API.', error)
}

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}
async function readBody(req) {
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 20000) throw new Error('Request body too large')
  }
  return raw ? JSON.parse(raw) : {}
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const parts = url.pathname.split('/').filter(Boolean)
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true, service: 'Cashify demo API' })
  if (req.method === 'GET' && url.pathname === '/api/v1/services') return listServices(req, expressResponseAdapter(res))
  if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'v1' && parts[2] === 'inventory' && parts[3] === 'imei' && parts.length === 5) {
    let imei
    try { imei = decodeURIComponent(parts[4]) } catch { return send(res, 400, { error: 'No device found matching this IMEI.' }) }
    return imeiLookupController({ params: { imei } }, expressResponseAdapter(res))
  }
  if (req.method === 'GET' && url.pathname === '/api/search') {
    const query = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const routes = [
      ['Sell Phone', 'sell phone old phone', '/sell-phone'], ['Buy Gadgets', 'buy gadgets refurbished', '/buy-gadgets'],
      ['Buy Refurbished Devices', 'buy refurbished phones', '/refurbished/phones'], ['Find New Phone', 'find new phone gadget', '/find-phone'],
      ['Buy Laptops', 'buy laptop', '/refurbished/laptops'], ['Cashify Store', 'nearby stores location', '/stores'],
      ['Repair Phone', 'repair phone screen', '/repair-phone'], ['Repair Laptop', 'repair laptop', '/repair-laptop'],
      ['Rent PS5', 'rent ps5 gaming console', '/rent/ps5'], ['Recycle', 'recycle electronics', '/recycle'],
    ]
    const matches = query ? routes.filter(([, keywords]) => keywords.includes(query) || query.split(/\s+/).some((part) => part.length > 2 && keywords.includes(part))) : []
    return send(res, 200, { results: matches.map(([name, , href]) => ({ name, href })) })
  }
  if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'catalog' && parts[2]) {
    const ids = catalogMap[parts[2]]
    if (!ids) return send(res, 404, { error: 'Catalog not found' })
    return send(res, 200, { slug: parts[2], title: serviceNames[parts[2]] ?? 'Cashify devices', products: ids.map((id) => products.find((product) => product.slug === id)).filter(Boolean) })
  }
  if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'products' && parts[2]) {
    const product = products.find((item) => item.slug === parts[2])
    if (parts[3] === 'assessment') return product ? send(res, 200, await getProductAssessment(product)) : send(res, 404, { error: 'Product not found' })
    return product ? send(res, 200, product) : send(res, 404, { error: 'Product not found' })
  }
  if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'v1' && parts[2] === 'products' && parts[4] === 'assessment') {
    if (!hasValidInspectionKey(req)) return send(res, 401, { error: 'Inspection API key is invalid or not configured.' })
    if (!prismaClient) return send(res, 503, { error: 'Database-backed inspections are unavailable.' })
    try {
      const product = products.find((item) => item.slug === parts[3])
      const listing = await prismaClient.productListing.findUnique({ where: { slug: parts[3] } })
      if (!product || !listing) return send(res, 404, { error: 'Product listing not found.' })
      const { ageYears, conditionGrade, complaints, referencePrice } = await readBody(req)
      const validGrades = ['FAIR', 'GOOD', 'SUPERB']
      if (!Number.isInteger(ageYears) || ageYears < 0 || ageYears > 15) return send(res, 400, { error: 'ageYears must be an integer from 0 to 15.' })
      if (!validGrades.includes(conditionGrade)) return send(res, 400, { error: 'conditionGrade must be FAIR, GOOD, or SUPERB.' })
      if (!Array.isArray(complaints) || complaints.length > 10 || complaints.some((item) => typeof item !== 'string' || !item.trim() || item.length > 160)) return send(res, 400, { error: 'complaints must be a list of up to 10 short descriptions.' })
      const referenceValue = Number(referencePrice)
      if (!Number.isFinite(referenceValue) || referenceValue <= 0 || referenceValue > 10000000) return send(res, 400, { error: 'referencePrice must be a positive amount below ₹1 crore.' })

      const assessment = await prismaClient.$transaction(async (tx) => {
        await tx.productAssessment.updateMany({ where: { productListingId: listing.id, isCurrent: true }, data: { isCurrent: false } })
        return tx.productAssessment.create({ data: {
          productListingId: listing.id,
          ageYears,
          conditionGrade,
          complaints: complaints.map((item) => item.trim()),
          referencePrice: referenceValue,
          source: 'INSPECTION',
        } })
      })
      return send(res, 201, calculateAssessment(product, {
        ageYears: assessment.ageYears,
        conditionGrade: assessment.conditionGrade,
        complaints: assessment.complaints,
        referencePrice: assessment.referencePrice,
        source: assessment.source,
        inspectedAt: assessment.inspectedAt.toISOString(),
      }, 'Database inspection'))
    } catch (error) {
      console.error('Could not save product inspection:', error)
      return send(res, 503, { error: 'Inspection service is temporarily unavailable.' })
    }
  }
  if (req.method === 'POST' && url.pathname === '/api/stores') {
    try {
      const { pincode } = await readBody(req)
      if (!/^\d{6}$/.test(String(pincode ?? ''))) return send(res, 400, { error: 'Enter a valid 6 digit pincode.' })
      const found = stores.filter((store) => store.pincode === pincode)
      return send(res, 200, { pincode, stores: found, message: found.length ? `${found.length} nearby demo store found.` : 'No sample store matches this pincode yet.' })
    } catch { return send(res, 400, { error: 'Invalid request.' }) }
  }
  if (req.method === 'POST' && url.pathname === '/api/quotes') {
    try {
      const { brand, model, storage } = await readBody(req)
      if (![brand, model, storage].every((value) => typeof value === 'string' && value.length < 80)) return send(res, 400, { error: 'Choose a brand, model, and storage option.' })
      const brandBase = { Apple: 42999, Samsung: 37999, OnePlus: 34999, Google: 36999, Nothing: 28999 }[brand] ?? 24000
      const modelExtra = /pro/i.test(model) ? 8000 : /ultra/i.test(model) ? 12000 : 0
      const storageExtra = /256/i.test(storage) ? 5000 : 0
      const estimate = Math.round((brandBase + modelExtra + storageExtra) * 0.82)
      return send(res, 200, { estimate, currency: 'INR', disclaimer: 'Indicative estimate. Final value depends on device inspection.' })
    } catch { return send(res, 400, { error: 'Invalid quote request.' }) }
  }
  if (req.method === 'POST' && url.pathname === '/api/enquiries') {
    try {
      const { productSlug, name, phone } = await readBody(req)
      const product = products.find((item) => item.slug === productSlug)
      if (!product) return send(res, 404, { error: 'Product not found.' })
      if (typeof name !== 'string' || name.trim().length < 2) return send(res, 400, { error: 'Enter your name.' })
      if (!/^\d{10}$/.test(String(phone ?? ''))) return send(res, 400, { error: 'Enter a valid 10 digit phone number.' })
      if (prismaClient) {
        try {
          const listing = await prismaClient.productListing.findUnique({ where: { slug: productSlug } })
          if (!listing) return send(res, 503, { error: 'Product enquiry storage is not initialized.' })
          const enquiry = await prismaClient.productEnquiry.create({ data: { productListingId: listing.id, name: name.trim(), phone: String(phone) } })
          return send(res, 201, { id: enquiry.id, message: `Request received for ${product.name}. Our team can follow up using the number you provided.` })
        } catch (error) {
          console.error('Could not persist product enquiry:', error)
          return send(res, 503, { error: 'Enquiry service is temporarily unavailable.' })
        }
      }
      const enquiry = { id: randomUUID(), productSlug, name: name.trim(), phone, createdAt: new Date().toISOString() }
      enquiries.push(enquiry)
      return send(res, 201, { id: enquiry.id, message: `Request received for ${product.name}. Our team can follow up using the number you provided.` })
    } catch { return send(res, 400, { error: 'Invalid enquiry.' }) }
  }
  if (req.method === 'POST' && url.pathname === '/api/auth') {
    try {
      const { phone } = await readBody(req)
      if (!/^\d{10}$/.test(String(phone ?? ''))) return send(res, 400, { error: 'Enter a valid 10 digit phone number.' })
      return send(res, 200, { message: 'Phone number accepted. OTP delivery is not configured in this local demo.' })
    } catch { return send(res, 400, { error: 'Invalid request.' }) }
  }
  if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'API endpoint not found' })
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' })
    return res.end('Method not allowed')
  }

  let requestPath
  try { requestPath = decodeURIComponent(url.pathname) } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' })
    return res.end('Invalid path')
  }
  const staticRoot = resolve(process.cwd(), 'dist')
  const relativePath = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '')
  let filePath = resolve(staticRoot, relativePath)
  if (filePath !== staticRoot && !filePath.startsWith(`${staticRoot}${sep}`)) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' })
    return res.end('Forbidden')
  }
  let content
  try {
    content = await readFile(filePath)
  } catch {
    if (extname(requestPath)) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      return res.end('Not found')
    }
    filePath = resolve(staticRoot, 'index.html')
    try { content = await readFile(filePath) } catch {
      res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' })
      return res.end('Frontend build is missing. Run npm run build.')
    }
  }
  const contentTypes = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  }
  const isHtml = extname(filePath) === '.html'
  res.writeHead(200, {
    'content-type': contentTypes[extname(filePath)] ?? 'application/octet-stream',
    'cache-control': isHtml ? 'no-cache' : 'public, max-age=31536000, immutable',
  })
  res.end(req.method === 'HEAD' ? undefined : content)
})

const port = Number(process.env.PORT ?? process.env.API_PORT ?? 4174)
server.listen(port, '0.0.0.0', () => console.log(`Cashify app listening on port ${port}`))
