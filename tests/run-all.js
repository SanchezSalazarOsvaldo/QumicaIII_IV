/* Ejecuta todas las pruebas del núcleo químico. Uso: npm test */
const { execFileSync } = require('child_process');
const path = require('path');
const suites = [
  ['Nomenclatura ida y vuelta', 'roundtrip.js', /bad 0/],
  ['Reacciones', 'reactions.js', /acetileno/],
  ['Isómeros', 'isomers.js', /C5H12 3 isómeros/],
  ['Cálculos de gases y disoluciones', 'calc.js', /32\.78 L/],
  ['Problemas de referencia (análisis dimensional)', 'dimensional.js', /referencia: (\d+)\/\1 coinciden/],
  ['Nombres de derivados del benceno (dos formas)', 'benceno-nombres.js', /problemas 0/],
  ['Generadores de ejercicios', 'generators.js', /fails 0/]
];
let failed = 0;
for (const [name, file, ok] of suites) {
  process.stdout.write(`• ${name}… `);
  try {
    const out = execFileSync(process.execPath, [path.join(__dirname, file)], { encoding: 'utf8', maxBuffer: 1e8 });
    if (ok.test(out)) console.log('OK'); else { failed++; console.log('FALLÓ'); console.log(out.split('\n').slice(-15).join('\n')); }
  } catch (e) { failed++; console.log('ERROR'); console.log(String(e.stdout || e.message).slice(-2000)); }
}
console.log(failed ? `\n${failed} grupo(s) con fallas` : '\nTodas las pruebas pasaron ✔');
process.exitCode = failed ? 1 : 0;
