/* Servidor sin dependencias para desarrollo local y para Render.
   Uso: node server.js [puerto]
   Variables de entorno opcionales:
     PORT                 puerto (Render lo define solo)
     SUPABASE_URL         URL del proyecto de Supabase
     SUPABASE_ANON_KEY    llave pública (anon) de Supabase
     API_URL              URL pública de este servidor, si el frontend vive en otro dominio (Vercel)
     FRONTEND_ORIGIN      dominio del frontend permitido para CORS, ej. https://quimica3.vercel.app
   Rutas:
     /                    la aplicación
     /js/cloud/config.js  configuración generada con las variables de entorno
     /api/health          estado del servidor
     /api/reporte-grupo?group=<uuid>   CSV con el avance de un grupo (requiere el token del profesor) */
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

async function groupReport(req, res, query) {
  if (!ENV.url || !ENV.key) return send(res, 503, { error: 'Supabase no está configurado en el servidor' });
  const group = query.get('group') || '';
  if (!/^[0-9a-f-]{36}$/i.test(group)) return send(res, 400, { error: 'Parámetro group inválido' });
  const auth = req.headers.authorization || '';
  if (!/^Bearer\s+\S+$/.test(auth)) return send(res, 401, { error: 'Falta el token de sesión' });
  // Se consulta con el token del propio profesor: las políticas RLS deciden qué puede ver.
  const r = await fetch(`${ENV.url}/rest/v1/group_progress?group_id=eq.${group}&select=display_name,username,total_xp,attempts,correct,current_streak,avg_exam_grade&order=display_name`, { headers: { apikey: ENV.key, Authorization: auth } });
  if (!r.ok) return send(res, r.status, { error: 'No se pudo leer el grupo' });
  const rows = await r.json();
  const head = ['Alumno', 'Usuario', 'XP', 'Ejercicios', 'Correctos', 'Racha', 'Promedio exámenes'];
  const csv = '﻿' + [head].concat(rows.map(x => [x.display_name, x.username, x.total_xp, x.attempts, x.correct, x.current_streak, x.avg_exam_grade ?? ''])).map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  send(res, 200, csv, 'text/csv; charset=utf-8', { 'Content-Disposition': 'attachment; filename="avance-grupo.csv"' });
}

http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    let p = decodeURIComponent(u.pathname);
    cors(req, res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    if (p === '/api/health') return send(res, 200, { ok: true, cuentas: !!(ENV.url && ENV.key), hora: new Date().toISOString() });
    if (p === '/api/reporte-grupo') return await groupReport(req, res, u.searchParams);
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
