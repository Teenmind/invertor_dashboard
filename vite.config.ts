import { defineConfig } from 'vite'
import type { ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

function backendControl() {
  return {
    name: 'local-backend-control',
    apply: 'serve' as const,
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/__dev/backend/start', async (request, response) => {
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        const send = (status: number, message: string) => {
          response.statusCode = status
          response.end(JSON.stringify({ message }))
        }
        const remote = request.socket.remoteAddress ?? ''
        const local = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1'
        let sameOrigin = false
        try { sameOrigin = new URL(request.headers.origin ?? '').host === request.headers.host } catch { /* reject */ }
        if (request.method !== 'POST' || !local || !sameOrigin || request.headers['x-dev-action'] !== 'start-backend') {
          send(403, 'Only a local dashboard can start the backend.')
          return
        }

        const backendDirectory = process.env.INVERTER_BACKEND_DIR ?? resolve(process.cwd(), '..', 'invertor_datalogger')
        const entry = resolve(backendDirectory, 'bin', 'serve-readings.cjs')
        if (!existsSync(entry)) {
          send(404, `Backend entry point not found: ${entry}. Set INVERTER_BACKEND_DIR before starting Vite.`)
          return
        }

        try {
          const running = await fetch('http://127.0.0.1:8080/api/health', { signal: AbortSignal.timeout(1000) }).then(() => true).catch(() => false)
          if (running) {
            send(200, 'Backend is already running; waiting for readings.')
            return
          }
          const child = spawn(process.execPath, [entry], {
            cwd: backendDirectory,
            detached: true,
            stdio: 'ignore',
            windowsHide: true,
          })
          if (!child.pid) {
            send(500, 'The backend process could not be started.')
            return
          }
          child.unref()
          send(202, 'Backend launch requested.')
        } catch (error) {
          send(500, error instanceof Error ? error.message : 'The backend process could not be started.')
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), backendControl()],
  server: { proxy: {
    '/api/plug': process.env.SHELLY_API_URL ?? 'http://127.0.0.1:8080',
    '/api': 'http://127.0.0.1:8080',
  } },
})
