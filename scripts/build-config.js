#!/usr/bin/env node
/* Escribe js/cloud/config.js con las variables de entorno.
   Lo ejecuta Vercel en cada despliegue (ver vercel.json). Localmente:
     SUPABASE_URL=https://xxxx.supabase.co SUPABASE_ANON_KEY=eyJ... node scripts/build-config.js */
const fs = require('fs');
const path = require('path');
const cfg = { supabaseUrl: process.env.SUPABASE_URL || '', supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '', apiUrl: process.env.API_URL || '' };
if (/service_role/.test(Buffer.from((cfg.supabaseAnonKey.split('.')[1] || ''), 'base64').toString())) {
  console.error('ERROR: pusiste la service_role key. Usa la anon (public) key.');
  process.exit(1);
}
const file = path.join(__dirname, '..', 'js', 'cloud', 'config.js');
fs.writeFileSync(file, `/* Generado por scripts/build-config.js */\nwindow.Q3_CONFIG = ${JSON.stringify(cfg, null, 2)};\n`);
console.log(`config.js listo · cuentas ${cfg.supabaseUrl ? 'activadas' : 'desactivadas'}`);
