import { listServices } from './controllers.mjs'
import { services } from './services.mjs'

/**
 * Mount the service API and SPA destination routes on an Express app.
 * Pass the absolute path to the built Vite index.html so Express can hand
 * each destination URL to React Router/the pathname-based page renderer.
 */
export function registerServiceRoutes(app, { frontendIndex } = {}) {
  app.get('/api/v1/services', listServices)

  for (const service of services) {
    app.get(service.targetUrl, (req, res, next) => {
      if (!frontendIndex) {
        return res.status(500).json({ error: 'Frontend route rendering is not configured.' })
      }
      return res.sendFile(frontendIndex, (error) => {
        if (error) next(error)
      })
    })
  }
}
