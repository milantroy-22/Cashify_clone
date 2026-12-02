export type ServiceItem = {
  title: string
  subtitle: string
  href: string
  accent: string
  icon: string
  image: string
}

export type BannerSlide = {
  id: number
  label: string
  title: string
  description: string
  cta: string
  image: string
}

export type DeviceCard = {
  id: number
  name: string
  storage: string
  price: number
  originalPrice: number
  discount: number
  rating: number
  reviews: number
  image: string
}

export type DeviceBrand = {
  id: number
  name: string
  models: string[]
}

export type FunctionalCheck = {
  key: 'screen' | 'camera' | 'battery' | 'speaker' | 'connectivity'
  label: string
  icon: string
  failed: boolean
}

export type ConditionGrade = 'Flawless' | 'Minor Scratches' | 'Dented / Cracked Screen'

export type OfferBreakdown = {
  base: number
  deductions: Array<{
    label: string
    amount: number
  }>
  final: number
}

export type DeviceSelection = {
  brand: string
  model: string
  variant: string
  price: number
}

export type EvaluationState = {
  step: number
  selectedBrand: string
  selectedModel: string
  selectedVariant: string
  price: number
  checks: FunctionalCheck[]
  condition: ConditionGrade
  accessories: {
    charger: boolean
    box: boolean
    bill: boolean
    warrantyMonths: number
  }
  pickupAddress: string
  pickupSlot: string
}
