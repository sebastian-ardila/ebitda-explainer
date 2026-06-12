import { connect } from 'node:net';
import { spawn } from 'node:child_process';

// Intenta CONECTAR a un host:puerto. Si la conexión se establece, hay algo
// escuchando (ocupado). Si la rechazan (ECONNREFUSED), está libre.
// Usamos conexión en vez de "bind" porque en macOS (BSD) SO_REUSEADDR permite
// enlazar el comodín (::) aunque una dirección específica (::1) esté ocupada,
// lo que provoca falsos positivos.
function isHostBusy(port, host) {
  return new Promise((resolve) => {
    const socket = connect({ port, host });
    const done = (busy) => {
      socket.destroy();
      resolve(busy);
    };
    socket.setTimeout(500);
    socket.once('connect', () => done(true)); // algo respondió -> ocupado
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false)); // ECONNREFUSED u otro -> libre
  });
}

// El navegador resuelve localhost tanto a IPv4 (127.0.0.1) como a IPv6 (::1).
// El puerto solo está libre si NADIE responde en ninguno de los dos.
async function isPortFree(port) {
  const [v4Busy, v6Busy] = await Promise.all([
    isHostBusy(port, '127.0.0.1'),
    isHostBusy(port, '::1'),
  ]);
  return !v4Busy && !v6Busy;
}

// Busca el primer puerto libre a partir de `start`.
async function findFreePort(start, attempts = 50) {
  for (let port = start; port < start + attempts; port++) {
    if (await isPortFree(port)) return port;
  }
  throw new Error(`No se encontró un puerto libre entre ${start} y ${start + attempts}.`);
}

const startPort = Number(process.env.PORT) || 3000;
const port = await findFreePort(startPort);

if (port !== startPort) {
  console.log(`\n⚠  El puerto ${startPort} está ocupado. Usando el puerto libre ${port}.\n`);
}

// Arranca Next en el puerto encontrado, heredando la salida en consola.
const child = spawn('next', ['dev', '-p', String(port)], {
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code) => process.exit(code ?? 0));
