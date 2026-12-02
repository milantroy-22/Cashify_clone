const demoInventory = new Map([
  ['356938035643809', {
    id: 'inventory-demo-001',
    imei: '356938035643809',
    imageUrl: '/products/oneplus-11r.png',
    modelVariant: {
      storage: '128 GB',
      color: 'Midnight Black',
      model: { name: 'OnePlus 11R', brand: 'OnePlus' },
    },
    conditionGrade: 'Good',
    warrantyStatus: '6 month Cashify warranty',
    salePrice: 24999,
    currency: 'INR',
    specifications: { display: '6.74 inch AMOLED', ram: '8 GB', connectivity: '5G' },
    conditionReport: { screen: 'Minor signs of use', body: 'Good', battery: 'Tested and working', functions: 'All key functions passed' },
    status: 'AVAILABLE',
  }],
  ['490154203237518', {
    id: 'inventory-demo-002',
    imei: '490154203237518',
    imageUrl: '/products/iphone-13.png',
    modelVariant: {
      storage: '128 GB',
      color: 'Blue',
      model: { name: 'iPhone 13', brand: 'Apple' },
    },
    conditionGrade: 'Superb',
    warrantyStatus: '12 month Cashify warranty',
    salePrice: 36999,
    currency: 'INR',
    specifications: { display: '6.1 inch Super Retina XDR', ram: '4 GB', connectivity: '5G' },
    conditionReport: { screen: 'No visible scratches', body: 'Excellent', battery: 'Tested and working', functions: 'All key functions passed' },
    status: 'AVAILABLE',
  }],
  ['358240051111110', {
    id: 'inventory-demo-003',
    imei: '358240051111110',
    imageUrl: '/products/samsung-galaxy-s23.png',
    modelVariant: {
      storage: '256 GB',
      color: 'Phantom Black',
      model: { name: 'Galaxy S23', brand: 'Samsung' },
    },
    conditionGrade: 'Good',
    warrantyStatus: '6 month Cashify warranty',
    salePrice: 41999,
    currency: 'INR',
    specifications: { display: '6.1 inch Dynamic AMOLED 2X', ram: '8 GB', connectivity: '5G' },
    conditionReport: { screen: 'Light surface marks', body: 'Good', battery: 'Tested and working', functions: 'All key functions passed' },
    status: 'AVAILABLE',
  }],
  ['352099001234562', {
    id: 'inventory-demo-004',
    imei: '352099001234562',
    imageUrl: '/products/pixel.avif',
    modelVariant: {
      storage: '128 GB',
      color: 'Obsidian',
      model: { name: 'Pixel 8', brand: 'Google' },
    },
    conditionGrade: 'Superb',
    warrantyStatus: '12 month Cashify warranty',
    salePrice: 38999,
    currency: 'INR',
    specifications: { display: '6.2 inch OLED', ram: '8 GB', connectivity: '5G' },
    conditionReport: { screen: 'No visible scratches', body: 'Excellent', battery: 'Tested and working', functions: 'All key functions passed' },
    status: 'AVAILABLE',
  }],
  ['863704031234563', {
    id: 'inventory-demo-005',
    imei: '863704031234563',
    imageUrl: '/products/nothing-phone-2a.png',
    modelVariant: {
      storage: '128 GB',
      color: 'Black',
      model: { name: 'Phone (2a)', brand: 'Nothing' },
    },
    conditionGrade: 'Fair',
    warrantyStatus: 'No active warranty',
    salePrice: 16999,
    currency: 'INR',
    specifications: { display: '6.7 inch AMOLED', ram: '8 GB', connectivity: '5G' },
    conditionReport: { screen: 'Visible scratches', body: 'Signs of use', battery: 'Tested and working', functions: 'All key functions passed' },
    status: 'AVAILABLE',
  }],
])

export function isValidImei(imei) {
  return typeof imei === 'string' && /^\d{15}$/.test(imei)
}

export async function findInventoryByImei(imei, prisma) {
  if (!isValidImei(imei)) return null
  if (!prisma) return demoInventory.get(imei) ?? null

  const item = await prisma.inventoryItem.findUnique({
    where: { imei },
    include: { modelVariant: { include: { model: true } } },
  })
  if (!item) return null
  return {
    id: item.id,
    imei: item.imei,
    imageUrl: item.imageUrl,
    modelVariant: {
      storage: item.modelVariant.storage,
      color: item.modelVariant.color,
      model: { name: item.modelVariant.model.name, brand: item.modelVariant.model.brand },
    },
    conditionGrade: item.conditionGrade,
    warrantyStatus: item.warrantyStatus,
    salePrice: Number(item.salePrice),
    currency: item.currency,
    specifications: item.specifications,
    conditionReport: item.conditionReport,
    status: item.status,
  }
}
