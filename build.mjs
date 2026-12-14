import { build, context } from 'esbuild';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'node:http';

const root = process.cwd();
const dist = path.join(root, 'dist');
const args = new Set(process.argv.slice(2));
const copyDir = (from, to) => {
  if (fs.existsSync(from)) fs.cpSync(from, to, { recursive: true, force: true });
};

async function compileCss() {
  const input = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
  const result = await postcss([tailwindcss()]).process(input, {
    from: path.join(root, 'src/index.css'),
    to: path.join(dist, 'assets/app.css'),
  });
  fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(dist, 'assets/app.css'), result.css);
}

async function bundle() {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
  await build({
    entryPoints: [path.join(root, 'src/main.tsx')],
    outfile: path.join(dist, 'assets/app.js'),
    bundle: true,
    minify: !args.has('--watch'),
    sourcemap: args.has('--watch'),
    format: 'esm',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    loader: { '.css': 'empty', '.png': 'file', '.jpg': 'file', '.jpeg': 'file', '.svg': 'file' },
    assetNames: 'assets/[name]-[hash]',
    define: { 'process.env.NODE_ENV': JSON.stringify(args.has('--watch') ? 'development' : 'production') },
  });
  await compileCss();
  fs.copyFileSync(path.join(root, 'index.html'), path.join(dist, 'index.html'));
  copyDir(path.join(root, 'public'), dist);
  copyDir(path.join(root, 'src/assets'), path.join(dist, 'src/assets'));
}

async function serve(directory, port = 3000) {
  const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon' };
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = path.join(directory, pathname.replace(/^\/+/, ''));
    if (!file.startsWith(directory)) { res.writeHead(403).end(); return; }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(directory, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404).end('Not found'); return; }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  server.listen(port, '0.0.0.0', () => console.log(`DAGANGKU POS: http://localhost:${port}`));
}

if (args.has('--serve-dist')) {
  await serve(dist);
} else if (args.has('--watch')) {
  await bundle();
  const ctx = await context({ entryPoints: [path.join(root, 'src/main.tsx')], outfile: path.join(dist, 'assets/app.js'), bundle: true, sourcemap: true, format: 'esm', platform: 'browser', target: ['es2020'], jsx: 'automatic', loader: { '.css': 'empty', '.png': 'file', '.jpg': 'file', '.jpeg': 'file', '.svg': 'file' }, define: { 'process.env.NODE_ENV': '"development"' } });
  await ctx.watch();
  await serve(dist);
} else {
  await bundle();
  console.log('Build DAGANGKU POS selesai.');
}
