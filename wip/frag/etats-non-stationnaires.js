/* Infinite well, states 1 and 2 with equal weights: the density sloshes from left to right, and the probability of the left half follows a cosine. */
mpEtatsBattement(lab) {
  const s = (n, u) => Math.sin(n * Math.PI * u), chance = tau => .5 + 4 / (3 * Math.PI) * Math.cos(2 * Math.PI * tau);
  slide(lab, value => {
    const tau = value / 20, c = Math.cos(2 * Math.PI * tau), rho = (u, k) => s(1, u) ** 2 + s(2, u) ** 2 + 2 * s(1, u) * s(2, u) * k;
    const tx = u => 50 + 320 * u, ty = v => 256 - 68 * v, sx = t => 46 + 116 * t, sy = p => 246 - 200 * p;
    lab.querySelector('[data-plot=density]').innerHTML = `<path d="${curve(80, p => [tx(p / 2), ty(rho(p / 2, c))])}L${tx(.5)} 256L${tx(0)} 256Z" fill="var(--tone)" fill-opacity=".2"/><path class="v" style="stroke:#121E35;stroke-width:3" d="M50 24V256H370V24"/><path class="dash" d="M210 256V24"/><path class="dash" style="stroke:${BLUE}" d="${curve(120, p => [tx(p), ty(rho(p, 0))])}"/><path class="curve" d="${curve(160, p => [tx(p), ty(rho(p, c))])}"/>${word(50, 280, '0', 'text-anchor="middle"')}${label(196, 280, 'L/2')}${label(365, 280, 'L')}${word(210, 16, 'pointillés bleus : sans le terme croisé', 'text-anchor="middle"')}`;
    lab.querySelector('[data-plot=left]').innerHTML = `<path class="ax" d="M46 20V246H292"/>${word(38, sy(1) + 5, '1', 'text-anchor="end"')}${word(38, sy(.5) + 5, '0,5', 'text-anchor="end"')}${word(38, 251, '0', 'text-anchor="end"')}<path class="dash" d="M46 ${sy(.5)}H284M46 ${sy(1)}H284"/>${label(sx(1) - 6, 268, 'T')}${label(sx(2) - 14, 268, '2T')}${label(280, 292, 't')}<path class="curve" d="${curve(120, p => [sx(2 * p), sy(chance(2 * p))])}"/>${point(sx(tau), sy(chance(tau)))}`;
    return `t = ${fr(tau)} T · à gauche : ${Math.round(100 * chance(tau))} %`;
  });
},
