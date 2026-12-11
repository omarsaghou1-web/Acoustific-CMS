import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const cmsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = process.env.PORT || '3001'
const portNumber = Number(port)

if (!Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
  console.error(`Invalid PORT value: ${port}`)
  process.exit(1)
}

const nextCli = path.join(cmsDir, 'node_modules', 'next', 'dist', 'bin', 'next')
const server = spawn(
  process.execPath,
  [nextCli, 'start', '--hostname', '0.0.0.0', '--port', String(portNumber)],
  { cwd: cmsDir, env: process.env, stdio: 'inherit' },
)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal))
}

server.on('error', (error) => {
  console.error('Failed to start the Payload production server:', error)
  process.exitCode = 1
})

server.on('exit', (code) => {
  process.exitCode = code ?? 1
})
