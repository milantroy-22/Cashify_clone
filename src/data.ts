import type { BannerSlide, DeviceCard, ServiceItem } from './types'
import buyPhoneImage from '../buyphn.avif'
import nearbyStoreImage from '../nearbystr.avif'
import pixelImage from '../pixel.avif'

export const serviceItems: ServiceItem[] = [
  { title: 'Sell Phone', subtitle: 'Get an instant quote and free pickup', href: '/sell-phone', accent: '#18a57d', icon: '', image: '/services/sell-phone.webp' },
  { title: 'Buy Gadgets', subtitle: 'Shop quality checked refurbished tech', href: '/buy-gadgets', accent: '#2f7cf6', icon: '', image: '/services/buy-gadgets.webp' },
  { title: 'Buy Phone', subtitle: 'Explore refurbished smartphones', href: '/refurbished/phones', accent: '#3f8efc', icon: '', image: '/services/buy-phone.webp' },
  { title: 'Buy Laptops', subtitle: 'Shop refurbished laptops', href: '/refurbished/laptops', accent: '#5b67d8', icon: '', image: '/services/buy-laptops.webp' },
  { title: 'Rent PS5', subtitle: 'Rent a PS5 and games', href: '/rent/ps5', accent: '#3d72d9', icon: '', image: '/services/ps5img.png' },
  { title: 'Buy Cameras & Lenses', subtitle: 'Shop cameras and photography gear', href: '/cameras-lenses', accent: '#9c6c4b', icon: '', image: '/services/buy-cameras-lenses.webp' },
  { title: 'Pixel Upgrade', subtitle: 'Explore Google Pixel upgrades', href: '/pixel-upgrade', accent: '#4c8b72', icon: '', image: '/services/pixel-upgrade.webp' },
  { title: 'Buy Gaming Consoles', subtitle: 'Find consoles for your next game', href: '/gaming-consoles', accent: '#7652c8', icon: '', image: '/services/buy-gaming-consoles.webp' },
  { title: 'Repair Phone', subtitle: 'Fix and revive your device', href: '/repair-phone', accent: '#ff9f43', icon: '', image: '/services/repair-phone.webp' },
  { title: 'Repair Laptop', subtitle: 'Get your laptop back in shape', href: '/repair-laptop', accent: '#4381a5', icon: '', image: '/services/repair-laptop.webp' },
  { title: 'Find New Phone', subtitle: 'Compare phones and find your next one', href: '/find-phone', accent: '#d76077', icon: '', image: '/services/find-new-phone.webp' },
  { title: 'Nearby Stores', subtitle: 'Visit a Cashify store near you', href: '/stores', accent: '#7d5af6', icon: '', image: '/services/nearby-stores.webp' },
  { title: 'New Accessories', subtitle: 'Find accessories for your devices', href: '/accessories', accent: '#e98b37', icon: '', image: '/services/new-accessories.webp' },
  { title: 'Buy Smartwatches', subtitle: 'Browse refurbished smartwatches', href: '/refurbished/smartwatches', accent: '#b15f88', icon: '', image: '/services/buy-smartwatches.webp' },
  { title: 'Recycle', subtitle: 'Recycle your old electronics responsibly', href: '/recycle', accent: '#42936b', icon: '', image: '/services/recycle.webp' },
  { title: 'Buy Tablets', subtitle: 'Browse refurbished tablets', href: '/refurbished/tablets', accent: '#398995', icon: '', image: '/services/buy-tablets.webp' },
  { title: 'Sell Your Car', subtitle: 'Get started with a car valuation', href: '/sell-car', accent: '#cb7352', icon: '', image: '/services/sell-car.webp' },
]

export const heroSlides: BannerSlide[] = [
  {
    id: 1,
    label: 'India’s trusted recommerce platform',
    title: 'Your tech is worth more.',
    description: 'Sell your old phone today and get instant value with free doorstep pickup.',
    cta: 'Sell your phone',
    image: buyPhoneImage,
  },
  {
    id: 2,
    label: 'Upgrade smartly',
    title: 'Meet your next Pixel.',
    description: 'Explore a smarter way to upgrade to a Google Pixel phone.',
    cta: 'Explore Pixel upgrades',
    image: pixelImage,
  },
  {
    id: 3,
    label: 'Cashify, closer to you',
    title: 'Visit a store near you.',
    description: 'Get in-person help with your next device, repair, or upgrade.',
    cta: 'Find a nearby store',
    image: nearbyStoreImage,
  },
]

export const refurbishedDevices: DeviceCard[] = [
  { id: 1, name: 'iPhone 13', storage: '128 GB', price: 36999, originalPrice: 49999, discount: 26, rating: 4.8, reviews: 1280, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80' },
  { id: 2, name: 'Samsung Galaxy S23', storage: '256 GB', price: 44999, originalPrice: 62999, discount: 29, rating: 4.7, reviews: 960, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=80' },
  { id: 4, name: 'Google Pixel 8', storage: '128 GB', price: 41999, originalPrice: 57999, discount: 28, rating: 4.8, reviews: 1145, image: pixelImage },
  { id: 5, name: 'Nothing Phone (2a)', storage: '128 GB', price: 19999, originalPrice: 26999, discount: 26, rating: 4.5, reviews: 670, image: '/products/nothing-phone-2a.png' },
]
