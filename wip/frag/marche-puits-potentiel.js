    /* Electron of 1 eV on a barrier of 2 eV: exact density around a barrier of width a, and T(a) on a log scale (thin blue: 3 eV barrier). */
mpTunnel(lab) {
  const wave = V => Math.sqrt(2 * 9.109e-31 * V * 1.6022e-19) / 1.0546e-34 / 1e9, k = wave(1);
  const pass = (a, V) => 1 / (1 + V * V * Math.sinh(wave(V - 1) * a) ** 2 / (4 * (V - 1)));
  slide(lab, step => {
    const a = step / 20, q = wave(1), T = pass(a, 2), ch = Math.cosh(q * a), sh = Math.sinh(q * a);
    const density = x => {
      if (x >= a) return T;
      if (x >= 0) return T * (Math.cosh(q * (x - a)) ** 2 + (k / q * Math.sinh(q * (x - a))) ** 2);
      const C = Math.cos(k * x), S = Math.sin(k * x);
      return T * ((ch * C - q / k * sh * S) ** 2 + (-k / q * sh * C + ch * S) ** 2);
    };
    const tx = x => 206 + x * 104, ty = d => 238 - d * 48, sx = v => 56 + v * 220, sy = t => 30 + -Math.log10(t) * 35;
    lab.querySelector('[data-plot=density]').innerHTML = `<rect x="206" y="40" width="${(a * 104).toFixed(1)}" height="198" fill="${BLUE}" opacity=".16"/><path class="ax" d="M20 238H410"/>${label(18, 28, '|φ|²')}<path class="curve" d="${curve(400, p => { const x = -1.78 + 3.7 * p; return [tx(x), ty(density(x))]; })}"/>${a ? word(tx(a / 2), 28, 'barrière', 'text-anchor="middle"') : ''}${word(100, 264, 'les électrons arrivent', 'text-anchor="middle"')}${word(330, 264, 'ils sont passés', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=chance]').innerHTML = `<path class="ax" d="M56 16V246H292"/>${label(66, 24, 'T')}${['1', '10⁻²', '10⁻⁴', '10⁻⁶'].map((t, i) => word(50, sy(10 ** (-2 * i)) + 5, t, 'text-anchor="end"')).join('')}${[0, .5, 1].map(v => word(sx(v), 268, fr(v), 'text-anchor="middle"')).join('')}${word(288, 292, 'a en nm', 'text-anchor="end"')}<path class="curve is-thin" style="stroke:${BLUE}" d="${curve(100, p => [sx(p), sy(pass(p, 3))])}"/><path class="curve" d="${curve(100, p => [sx(p), sy(pass(p, 2))])}"/>${word(226, 96, '2 eV')}${word(120, 176, '3 eV')}${point(sx(a), sy(T))}`;
    return `a = ${fr(a)} nm · T = ${fr(Number((100 * T).toPrecision(2)))} %`;
  });
},
