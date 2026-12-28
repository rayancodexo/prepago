    /* Two levels -e and +e: where 100 particles sit, then the mean energy and the heat capacity against kT/e. */
mpDeuxNiveaux(lab) {
  const high = x => 1 / (1 + Math.exp(2 / x)), mean = x => -Math.tanh(1 / x), heat = x => (1 / x / Math.cosh(1 / x)) ** 2;
  const sx = x => 48 + x * 58, sy = v => 32 - v * 96, cy = v => 252 - v * 180;
  slide(lab, tenths => {
    const x = tenths / 10, top = Math.round(100 * high(x)), kT = `k${low('B')}<tspan dy="-5">T</tspan>`;
    const dots = (count, base, colour) => Array.from({ length: count }, (_, k) => `<circle cx="${70 + (k % 20) * 17}" cy="${base - 12 - Math.floor(k / 20) * 17}" r="6" fill="${colour}"/>`).join('');
    lab.querySelector('[data-plot=levels]').innerHTML = `<path class="v" d="M58 104H406M58 252H406" style="stroke:#121E35;stroke-width:2.4"/>${label(10, 110, '+ε')}${label(10, 258, '−ε')}${dots(top, 104, BLUE)}${dots(100 - top, 252, 'var(--tone)')}${word(232, 128, `${top} en haut`, 'text-anchor="middle"')}${word(232, 278, `${100 - top} en bas`, 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=curves]').innerHTML = `<path class="ax" d="M48 32H290M48 14V138M48 252H290M48 160V252"/>${word(40, 37, '0', 'text-anchor="end"')}${word(40, 133, '−1', 'text-anchor="end"')}${word(270, 122, 'énergie moyenne / ε', 'text-anchor="end"')}${word(40, 257, '0', 'text-anchor="end"')}${word(40, cy(.44) + 5, '0,44', 'text-anchor="end"')}${word(270, 170, `C / N k${low('B')}`, 'text-anchor="end"')}<path class="dash" d="M48 ${cy(.44).toFixed(1)}H${sx(.83).toFixed(1)}"/>${[1, 2, 3, 4].map(v => word(sx(v), 268, v, 'text-anchor="middle"')).join('')}${label(226, 288, `${kT} / ε`, 16)}<path class="curve" d="${curve(160, p => [sx(.04 + 3.96 * p), sy(mean(.04 + 3.96 * p))])}"/><path class="curve" style="stroke:${BLUE}" d="${curve(160, p => [sx(.04 + 3.96 * p), cy(heat(.04 + 3.96 * p))])}"/><path class="dash" d="M${sx(x).toFixed(1)} 32V252"/>${point(sx(x), sy(mean(x)))}<circle cx="${sx(x).toFixed(1)}" cy="${cy(heat(x)).toFixed(1)}" r="7" fill="${BLUE}"/>`;
    return `kBT = ${fr(x)} ε · ${top} sur 100 en haut · énergie moyenne = ${fr(Number(mean(x).toFixed(2)))} ε`;
  });
},
