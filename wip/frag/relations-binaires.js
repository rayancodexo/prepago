/* Congruence modulo n: the integers 0 to 23 in rows of n (one column = one class), next to the table of the relation. */
mpRelCongruence(lab) {
  const text = (x, y, value, colour) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="16" text-anchor="middle" style="fill:${colour}">${value}</text>`, INK = '#121E35';
  slide(lab, n => {
    const rest = 7 % n, wide = Math.min(56, 400 / n), rows = Math.ceil(24 / n), high = Math.min(40, 284 / rows), left = 210 - wide * n / 2, top = 150 - high * rows / 2;
    let columns = '', table = '';
    for (let r = 0; r < n; r++) columns += `<rect x="${(left + r * wide + 2).toFixed(1)}" y="${top.toFixed(1)}" width="${(wide - 4).toFixed(1)}" height="${(high * rows).toFixed(1)}" rx="8" style="fill:${r === rest ? WARM : 'var(--tone)'};fill-opacity:${r === rest ? 1 : .12}"/>`;
    for (let k = 0; k < 24; k++) columns += text(left + (k % n + .5) * wide, top + (Math.floor(k / n) + .5) * high + 6, k, k % n === rest ? '#fff' : INK);
    lab.querySelector('[data-plot=columns]').innerHTML = columns;
    for (let a = 0; a < 12; a++) {
      table += text(29, 62 + a * 20.6, a, a === 7 ? WARM : INK) + text(52.3 + a * 20.6, 40, a, INK);
      for (let b = 0; b < 12; b++) if ((a - b) % n === 0) table += `<rect x="${(43 + b * 20.6).toFixed(1)}" y="${(47 + a * 20.6).toFixed(1)}" width="18.6" height="18.6" rx="4" style="fill:${a === 7 ? WARM : 'var(--tone)'}"/>`;
    }
    const lines = Array.from({ length: 13 }, (_, k) => `M42 ${(46 + k * 20.6).toFixed(1)}H289.2M${(42 + k * 20.6).toFixed(1)} 46V293.2`).join('');
    lab.querySelector('[data-plot=table]').innerHTML = `${table}<path class="ax" style="stroke:#C3CDDC;stroke-width:1" d="${lines}"/>${label(4, 175, 'a')}${label(161, 20, 'b')}`;
    return `n = ${n} · ${n} classes · 7 ≡ ${rest} [${n}]`;
  });
},
