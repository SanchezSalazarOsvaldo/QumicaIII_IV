/* Tabla periódica: símbolo, nombre, masa atómica, posición y estados de oxidación comunes. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});

  const RAW = `H|Hidrógeno|1.008
He|Helio|4.0026
Li|Litio|6.94
Be|Berilio|9.0122
B|Boro|10.81
C|Carbono|12.011
N|Nitrógeno|14.007
O|Oxígeno|15.999
F|Flúor|18.998
Ne|Neón|20.180
Na|Sodio|22.990
Mg|Magnesio|24.305
Al|Aluminio|26.982
Si|Silicio|28.085
P|Fósforo|30.974
S|Azufre|32.06
Cl|Cloro|35.45
Ar|Argón|39.948
K|Potasio|39.098
Ca|Calcio|40.078
Sc|Escandio|44.956
Ti|Titanio|47.867
V|Vanadio|50.942
Cr|Cromo|51.996
Mn|Manganeso|54.938
Fe|Hierro|55.845
Co|Cobalto|58.933
Ni|Níquel|58.693
Cu|Cobre|63.546
Zn|Zinc|65.38
Ga|Galio|69.723
Ge|Germanio|72.630
As|Arsénico|74.922
Se|Selenio|78.971
Br|Bromo|79.904
Kr|Kriptón|83.798
Rb|Rubidio|85.468
Sr|Estroncio|87.62
Y|Itrio|88.906
Zr|Circonio|91.224
Nb|Niobio|92.906
Mo|Molibdeno|95.95
Tc|Tecnecio|98
Ru|Rutenio|101.07
Rh|Rodio|102.91
Pd|Paladio|106.42
Ag|Plata|107.87
Cd|Cadmio|112.41
In|Indio|114.82
Sn|Estaño|118.71
Sb|Antimonio|121.76
Te|Telurio|127.60
I|Yodo|126.90
Xe|Xenón|131.29
Cs|Cesio|132.91
Ba|Bario|137.33
La|Lantano|138.91
Ce|Cerio|140.12
Pr|Praseodimio|140.91
Nd|Neodimio|144.24
Pm|Prometio|145
Sm|Samario|150.36
Eu|Europio|151.96
Gd|Gadolinio|157.25
Tb|Terbio|158.93
Dy|Disprosio|162.50
Ho|Holmio|164.93
Er|Erbio|167.26
Tm|Tulio|168.93
Yb|Iterbio|173.05
Lu|Lutecio|174.97
Hf|Hafnio|178.49
Ta|Tantalio|180.95
W|Wolframio|183.84
Re|Renio|186.21
Os|Osmio|190.23
Ir|Iridio|192.22
Pt|Platino|195.08
Au|Oro|196.97
Hg|Mercurio|200.59
Tl|Talio|204.38
Pb|Plomo|207.2
Bi|Bismuto|208.98
Po|Polonio|209
At|Astato|210
Rn|Radón|222
Fr|Francio|223
Ra|Radio|226
Ac|Actinio|227
Th|Torio|232.04
Pa|Protactinio|231.04
U|Uranio|238.03
Np|Neptunio|237
Pu|Plutonio|244
Am|Americio|243
Cm|Curio|247
Bk|Berkelio|247
Cf|Californio|251
Es|Einstenio|252
Fm|Fermio|257
Md|Mendelevio|258
No|Nobelio|259
Lr|Lawrencio|266
Rf|Rutherfordio|267
Db|Dubnio|268
Sg|Seaborgio|269
Bh|Bohrio|270
Hs|Hasio|277
Mt|Meitnerio|278
Ds|Darmstatio|281
Rg|Roentgenio|282
Cn|Copernicio|285
Nh|Nihonio|286
Fl|Flerovio|289
Mc|Moscovio|290
Lv|Livermorio|293
Ts|Teneso|294
Og|Oganesón|294`;

  // Posición (grupo, periodo) calculada por número atómico.
  function position(z) {
    const starts = [[1, 1], [3, 2], [11, 3], [19, 4], [37, 5], [55, 6], [87, 7]];
    let period = 1;
    for (const [s, p] of starts) if (z >= s) period = p;
    let group = null, series = null;
    if (z === 1) group = 1;
    else if (z === 2) group = 18;
    else if (period <= 3) {
      const off = z - (period === 2 ? 3 : 11);
      group = off < 2 ? off + 1 : off + 11;
    } else if (period <= 5) {
      group = z - (period === 4 ? 19 : 37) + 1;
    } else {
      const base = period === 6 ? 55 : 87;
      const off = z - base;
      if (off < 2) group = off + 1;
      else if (off <= 16) { series = period === 6 ? 'lantánido' : 'actínido'; group = 3; }
      else group = off - 14 + 1;
    }
    return { group, period, series };
  }

  const CATEGORY = (z, g, series) => {
    if (series) return series;
    if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'no metal';
    if (g === 17) return 'halógeno';
    if (g === 18) return 'gas noble';
    if (g === 1) return 'alcalino';
    if (g === 2) return 'alcalinotérreo';
    if ([5, 14, 32, 33, 51, 52].includes(z)) return 'metaloide';
    if (g >= 3 && g <= 12) return 'transición';
    return 'otros metales';
  };

  const list = RAW.trim().split('\n').map((line, i) => {
    const [symbol, name, mass] = line.split('|');
    const z = i + 1;
    const pos = position(z);
    return { z, symbol, name, mass: parseFloat(mass), group: pos.group, period: pos.period, series: pos.series, category: CATEGORY(z, pos.group, pos.series) };
  });
  const bySymbol = {};
  list.forEach(e => { bySymbol[e.symbol] = e; });

  // Valencias usuales en compuestos orgánicos (número de enlaces).
  const VALENCE = { H: [1], C: [4], N: [3, 5], O: [2], S: [2, 4, 6], P: [3, 5], F: [1], Cl: [1], Br: [1], I: [1], B: [3], Si: [4],
    Li: [1], Na: [1], K: [1], Rb: [1], Cs: [1], Ag: [1], Mg: [2], Ca: [2], Ba: [2], Sr: [2], Zn: [2], Cd: [2], Al: [3], Fe: [2, 3], Cu: [1, 2], Pb: [2, 4], Sn: [2, 4], Hg: [1, 2], Ni: [2, 3], Co: [2, 3], Mn: [2], Cr: [3], Au: [1, 3], Pt: [2, 4], Pd: [2, 4] };

  // Estados de oxidación de metales (catión) con nombres tradicionales.
  const METAL_NOX = {
    Li: [1], Na: [1], K: [1], Rb: [1], Cs: [1], Ag: [1], NH4: [1],
    Be: [2], Mg: [2], Ca: [2], Sr: [2], Ba: [2], Zn: [2], Cd: [2], Mn: [2, 3],
    Al: [3], Sc: [3], Y: [3], Cr: [2, 3],
    Fe: [2, 3], Co: [2, 3], Ni: [2, 3], Cu: [1, 2], Hg: [1, 2], Au: [1, 3], Pb: [2, 4], Sn: [2, 4], Pt: [2, 4], Pd: [2, 4]
  };
  // raíz tradicional: oso (menor) / ico (mayor)
  const TRAD_ROOT = { Fe: 'ferr', Co: 'cobalt', Ni: 'niquel', Cu: 'cupr', Hg: 'mercuri', Au: 'aur', Pb: 'plumb', Sn: 'estann', Pt: 'platin', Pd: 'paladi', Cr: 'crom', Mn: 'mangan' };
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  function metalName(sym, nox, style) {
    const e = bySymbol[sym];
    if (sym === 'NH4') return 'amonio';
    if (!e) return sym;
    const lower = e.name.toLowerCase();
    const options = METAL_NOX[sym] || [nox];
    if (options.length <= 1) return lower;
    if (style === 'tradicional' && TRAD_ROOT[sym]) {
      const idx = options.indexOf(nox);
      return TRAD_ROOT[sym] + (idx === 0 ? 'oso' : 'ico');
    }
    return `${lower}(${ROMAN[nox] || nox})`;
  }

  SQ.Elements = { list, bySymbol, VALENCE, METAL_NOX, ROMAN, metalName,
    mass: s => (bySymbol[s] ? bySymbol[s].mass : NaN),
    isMetal: s => { const e = bySymbol[s]; return !!e && !['no metal', 'halógeno', 'gas noble', 'metaloide'].includes(e.category); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
