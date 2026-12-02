import { services } from './services.mjs'
import { findInventoryByImei, isValidImei } from './inventory.mjs'

// Express-compatible controller signatures (req, res); the built-in Node server
// adapts its response object to this small status/json interface.
export function listServices(_req, res) {
  return res.status(200).json({ services })
}

export function createImeiLookupController({ prisma, databaseConfigured }) {
  return async function getInventoryByImei(req, res) {
    const { imei } = req.params
    if (!isValidImei(imei)) return res.status(400).json({ error: 'No device found matching this IMEI.' })
    if (databaseConfigured && !prisma) return res.status(503).json({ error: 'Inventory lookup is temporarily unavailable.' })
    try {
      const item = await findInventoryByImei(imei, prisma)
      return item
        ? res.status(200).json(item)
        : res.status(404).json({ error: 'No device found matching this IMEI.' })
    } catch (error) {
      console.error('IMEI inventory lookup failed:', error)
      return res.status(500).json({ error: 'Inventory lookup is temporarily unavailable.' })
    }
  }
}
