import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const free = (port) =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
  });
let port;
for (const candidate of [5173, 5174, 5175, 5176, 5177, 5178, 5179, 5180]) {
  if (await free(candidate)) {
    port = candidate;
    break;
  }
}
if (!port) {
  console.error(
    'All local dashboard ports 5173–5180 are occupied. Close one dashboard and run this launcher again.',
  );
  process.exit(1);
}
const url = 'http://127.0.0.1:' + port;
console.log(
  '\nVESPER GARAGE · Model Y Atelier\nLocal URL: ' +
    url +
    '\nKeep this terminal running. Press Ctrl+C to stop.\n',
);
fs.writeFileSync(path.join(root, '.local-port'), String(port));
const child = spawn(
  process.execPath,
  [
    path.join(root, 'node_modules/vite/bin/vite.js'),
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort',
  ],
  { cwd: root, stdio: 'inherit', windowsHide: true },
);
fs.writeFileSync(
  path.join(root, '.local-server.json'),
  JSON.stringify(
    { url, port, pid: child.pid, startedAt: new Date().toISOString() },
    null,
    2,
  ),
);
let opened = false;
const timer = setInterval(async () => {
  try {
    const response = await fetch(url);
    if (!response.ok) return;
    clearInterval(timer);
    console.log('Dashboard ready: ' + url);
    if (!process.argv.includes('--no-open') && !opened) {
      opened = true;
      if (process.platform === 'win32')
        spawn('cmd.exe', ['/c', 'start', '', url], {
          windowsHide: true,
          stdio: 'ignore',
        });
      else
        spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], {
          stdio: 'ignore',
        });
    }
  } catch {
    /* Wait for the first successful response. */
  }
}, 700);
child.on('error', (e) => {
  clearInterval(timer);
  console.error(e.message);
  process.exitCode = 1;
});
child.on('exit', (code) => {
  clearInterval(timer);
  process.exitCode = code ?? 0;
});
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
