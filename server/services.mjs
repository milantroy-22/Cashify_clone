// Public service catalogue shared by the API and the landing page contract.
export const services = [
  ['sell-phone', 'SELL YOUR PHONE', '/sell-phone', 'BUYBACK', 'sell-phone'],
  ['buy-gadgets', 'BUY GADGETS', '/buy-gadgets', 'BUY', 'buy-gadgets'],
  ['buy-phone', 'BUY PHONE', '/refurbished/phones', 'BUY', 'buy-phone'],
  ['buy-laptops', 'BUY LAPTOPS', '/refurbished/laptops', 'BUY', 'buy-laptops'],
  ['rent-ps5', 'RENT A PS5', '/rent/ps5', 'VALUE_ADDED', 'ps5img'],
  ['cameras-lenses', 'CAMERAS & LENSES', '/cameras-lenses', 'BUY', 'buy-cameras-lenses'],
  ['pixel-upgrade', 'PIXEL UPGRADE', '/pixel-upgrade', 'VALUE_ADDED', 'pixel-upgrade'],
  ['gaming-consoles', 'GAMING CONSOLES', '/gaming-consoles', 'BUY', 'buy-gaming-consoles'],
  ['repair-phone', 'REPAIR PHONE', '/repair-phone', 'REPAIR', 'repair-phone'],
  ['repair-laptop', 'REPAIR LAPTOP', '/repair-laptop', 'REPAIR', 'repair-laptop'],
  ['find-new-phone', 'FIND A NEW PHONE', '/find-phone', 'BUY', 'find-new-phone'],
  ['nearby-stores', 'NEARBY STORES', '/stores', 'VALUE_ADDED', 'nearby-stores'],
  ['new-accessories', 'NEW ACCESSORIES', '/accessories', 'BUY', 'new-accessories'],
  ['buy-smartwatches', 'BUY SMARTWATCHES', '/refurbished/smartwatches', 'BUY', 'buy-smartwatches'],
  ['recycle', 'RECYCLE', '/recycle', 'VALUE_ADDED', 'recycle'],
  ['buy-tablets', 'BUY TABLETS', '/refurbished/tablets', 'BUY', 'buy-tablets'],
  ['sell-car', 'SELL YOUR CAR', '/sell-car', 'BUYBACK', 'sell-car'],
].map(([id, title, targetUrl, category, icon]) => ({
  id,
  title,
  targetUrl,
  openInNewTab: true,
  iconUrl: icon === 'ps5img' ? '/services/ps5img.png' : `/services/${icon}.webp`,
  category,
}))

export const destinationRoutes = Object.fromEntries(services.map(({ targetUrl, id }) => [targetUrl, id]))
