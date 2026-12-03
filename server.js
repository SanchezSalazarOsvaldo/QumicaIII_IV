/* Servidor sin dependencias para desarrollo local y para Render.
   Uso: node server.js [puerto]
   Variables de entorno opcionales:
     PORT                 puerto (Render lo define solo)
     SUPABASE_URL         URL del proyecto de Supabase
     SUPABASE_ANON_KEY    llave pública (anon) de Supabase
     FRONTEND_ORIGIN      (opcional) dominio permitido para CORS, ej. https://quimica3-lab.vercel.app
   Rutas:
     /                    la aplicación
     /js/cloud/config.js  configuración generada con las variables de entorno
     /api/health          estado del servidor
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const port = Number(process.argv[2] || process.env.PORT || 5173);
const root = __dirname;
const ENV = { url: process.env.SUPABASE_URL || '', key: process.env.SUPABASE_ANON_KEY || '', api: process.env.API_URL || '', origin: process.env.FRONTEND_ORIGIN || '' };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const PRIVATE = /^\/(supabase|scripts|tests|node_modules|\.git|\.vscode|docs)(\/|$)|\/\.|server\.js$|package(-lock)?\.json$|render\.yaml$|vercel\.json$/;
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' };

function cors(req, res) {
  const o = req.headers.origin;
  if (o && ENV.origin && o === ENV.origin) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS'); }
}
function send(res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(code, Object.assign({ 'Content-Type': type }, SEC, extra));
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    let p = decodeURIComponent(u.pathname);
    cors(req, res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (p === '/api/health') return send(res, 200, { ok: true, cuentas: !!(ENV.url && ENV.key), hora: new Date().toISOString() });
    if (p === '/js/cloud/config.js' && ENV.url) {
      return send(res, 200, `window.Q3_CONFIG = ${JSON.stringify({ supabaseUrl: ENV.url, supabaseAnonKey: ENV.key, apiUrl: ENV.api })};\n`, types['.js'], { 'Cache-Control': 'no-cache' });
    }
    if (p === '/') p = '/index.html';
    if (PRIVATE.test(p)) return send(res, 404, 'No encontrado', 'text/plain; charset=utf-8');
    const file = path.normalize(path.join(root, p));
    if (!file.startsWith(root + path.sep)) return send(res, 403, 'Prohibido', 'text/plain; charset=utf-8');
    fs.readFile(file, (err, data) => {
      if (err) return send(res, 404, 'No encontrado', 'text/plain; charset=utf-8');
      const ext = path.extname(file);
      send(res, 200, data, types[ext] || 'application/octet-stream', { 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300' });
    });
  } catch (e) { send(res, 500, { error: 'Error interno' }); }
}).listen(port, () => console.log(`\n  Química III Lab listo en  http://localhost:${port}\n  Cuentas: ${ENV.url ? 'Supabase configurado' : 'desactivadas (sin variables de entorno)'}\n  (Ctrl+C para detener)\n`));
