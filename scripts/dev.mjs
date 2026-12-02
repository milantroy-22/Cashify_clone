import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const preview = process.argv[2] === 'preview'
// Watch the API entry and its imported server modules so backend edits are
// picked up without leaving the browser pointed at stale API behavior.
const api = spawn(process.execPath, ['--watch', resolve(root, 'server.mjs')], { cwd: root, stdio: 'inherit' })
const viteArgs = [resolve(root, 'node_modules/vite/bin/vite.js'), ...(preview ? ['preview'] : []), '--host', '--port', '4173']
const vite = spawn(process.execPath, viteArgs, { cwd: root, stdio: 'inherit' })

function stop() {
  api.kill()
  vite.kill()
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
api.on('exit', (code) => { if (code && code !== 0) { vite.kill(); process.exitCode = code } })
vite.on('exit', (code) => { api.kill(); process.exitCode = code ?? 0 })

