import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { basename, extname, join, normalize } from 'node:path';
import { injectSiteMetadata } from './site-metadata.mjs';

const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = Number(portIndex >= 0 ? args[portIndex + 1] : process.env.PORT || 4173);
const root = process.cwd();

if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error(`Invalid port: ${String(port)}`);
}

const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.json', 'application/json; charset=utf-8'],
]);

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const relativePath = normalize(pathname).replace(/^[/\\]+/, '');
    const requestedPath = extname(relativePath) ? relativePath : `${relativePath}.html`;
    const candidatePaths = [join(root, requestedPath), join(root, 'public', requestedPath)];

    if (candidatePaths.some((candidatePath) => !candidatePath.startsWith(`${root}/`))) {
      response.writeHead(403).end('Forbidden');
      return;
    }

    let filePath;
    for (const candidatePath of candidatePaths) {
      try {
        const fileStat = await stat(candidatePath);
        if (fileStat.isFile()) {
          filePath = candidatePath;
          break;
        }
      } catch {
        // Continue to the public asset fallback.
      }
    }
    if (!filePath) throw new Error('Not a file');
    const extension = extname(filePath);
    const body = extension === '.html'
      ? injectSiteMetadata(await readFile(filePath, 'utf8'), basename(filePath))
      : await readFile(filePath);
    response.writeHead(200, {
      'Content-Type': types.get(extension) ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  const address = server.address();
  const resolvedPort = typeof address === 'object' && address ? address.port : port;
  console.log(`VERSE preview: http://127.0.0.1:${resolvedPort}`);
});
