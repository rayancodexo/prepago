/* Subordinate norm: x runs on the unit circle, u(x) on an ellipse. Its greatest length, 4, is |||u|||. Matrix (3 2 ; -2 0). */
mpNormeOperateur(lab) {
  const S = 44, X0 = 210, Y0 = 150, gx = d => 44 + d * .66, gy = v => 254 - v * 50, rad = d => d * Math.PI / 180;
  const image = d => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [3 * c + 2 * s, -2 * c]; };
  const size = d => Math.hypot(...image(d)), at = (x, y) => [X0 + S * x, Y0 - S * y];
  slide(lab, d => {
    const [u, v] = image(d), long = size(d), [ux, uy] = at(u, v), [x, y] = at(Math.cos(rad(d)), Math.sin(rad(d)));
    const far = 1 + 24 / (S * long), [lx, ly] = at(u * far, v * far);
    lab.querySelector('[data-plot=plan]').innerHTML = `<path class="ax" d="M14 ${Y0}H406M${X0} 14V286"/><circle class="dash" cx="${X0}" cy="${Y0}" r="${S}" style="stroke:${WARM};stroke-width:2"/><path class="curve is-thin" style="stroke-opacity:.45" d="${curve(180, p => at(...image(p * 360)))}"/>${arrow(X0, Y0, ux, uy)}${arrow(X0, Y0, x, y, WARM)}<text class="it" x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" font-size="18" text-anchor="middle" style="fill:var(--tone)">u${up('(')}x${up(')')}</text>${word(406, 32, 'x : cercle unité', 'text-anchor="end"').replace('font-size:16px', `font-size:16px;fill:${WARM}`)}${word(406, 54, 'u(x) : ellipse', 'text-anchor="end"').replace('font-size:16px', 'font-size:16px;fill:var(--tone)')}`;
    lab.querySelector('[data-plot=longueur]').innerHTML = `<path class="ax" d="M44 22V254H292"/><path class="dash" style="stroke:${WARM};stroke-width:2" d="M44 ${gy(4)}H284"/>${word(164, gy(4) - 12, `${up('|||')}<tspan class="it">u</tspan>${up('||| = 4')}`, 'text-anchor="middle"')}${[1, 4].map(k => word(34, gy(k) + 6, k, 'text-anchor="end"')).join('')}${word(34, 260, '0', 'text-anchor="end"')}${[0, 180, 360].map(k => word(gx(k), 277, `${k}°`, 'text-anchor="middle"')).join('')}<path class="curve" d="${curve(180, p => [gx(p * 360), gy(size(p * 360))])}"/><path class="dash" d="M${gx(d).toFixed(1)} 254V${gy(long).toFixed(1)}"/>${point(gx(d), gy(long))}`;
    return `θ = ${d}° · ‖u(x)‖ ≈ ${fr(long.toFixed(2))}`;
  });
},
