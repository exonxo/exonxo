// Local preview: shows the README in light and dark at GitHub's README width.
// Run `npm run preview` and open the printed link.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = Number(process.env.PORT) || 4173;

function page() {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  // <picture> follows the browser's theme, so swap in the right file for each column instead.
  const column = (mode) =>
    readme.replace(/<picture><source[^>]*srcset="([^"]+)"><img src="([^"]+)"([^>]*)><\/picture>/g, (_, dark, light, rest) => `<img src="/${mode === 'dark' ? dark : light}"${rest}>`);
  return `<!doctype html><meta charset="utf-8"><title>Profile preview</title>
<style>
  body{margin:0;display:flex;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif}
  section{flex:1;padding:32px;min-height:100vh}
  .light{background:#ffffff;color:#1f2328}.dark{background:#0d1117;color:#f0f6fc}
  .md{width:846px;margin:0 auto}
  .md p{margin:0 0 16px}.md img{max-width:100%;vertical-align:middle}
  h2{width:846px;margin:0 auto 16px;font-size:14px;font-weight:600;opacity:.6}
</style>
<section class="light"><h2>Light</h2><div class="md">${column('light')}</div></section>
<section class="dark"><h2>Dark</h2><div class="md">${column('dark')}</div></section>`;
}

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (url === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(page());
    }
    const file = path.join(ROOT, url);
    if (!file.startsWith(path.join(ROOT, 'profile', 'cards')) || !fs.existsSync(file)) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' });
    res.end(fs.readFileSync(file));
  })
  .listen(PORT, () => console.log(`Preview: http://localhost:${PORT}`));
