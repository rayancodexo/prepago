    /* x^n on [0,a]: the rank from which the whole graph is under 0.1 is the rank of the worst point, a. On [0,1[ the rank blows up and no common one exists. */
mpCuRang(lab) {
  const ENDS = [.3, .5, .7, .8, .9, .95, .99, 1], EPS = .1, need = x => x <= EPS ? 1 : Math.ceil(Math.log(EPS) / Math.log(x) - 1e-9);
  const tx = x => 48 + x * 330, ty = y => 254 - y * 214, gx = x => 50 + x * 222, gy = n => 254 - Math.log10(n) * 72;
  slide(lab, index => {
    const a = ENDS[index], open = a === 1, n = open ? 230 : need(a), rest = (from, to) => curve(300, p => { const x = from + p * (to - from); return [tx(x), ty(x ** n)]; });
    const band = (x0, x1, top, bottom) => `<rect x="${x0}" y="${top.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(bottom - top).toFixed(1)}" fill="${WARM}" opacity=".18"/>`;
    const tag = (x, y) => word(x.toFixed(1), y, open ? '1' : `a = ${fr(a)}`, `text-anchor="middle" fill="${WARM}"`);
    lab.querySelector('[data-plot=graphe]').innerHTML = `${band(tx(0), tx(a), ty(EPS), ty(0))}<path d="M${tx(0)} ${ty(EPS)}H${tx(a).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:1.8"/>
      <path class="ax" d="M48 16V254H398"/><path class="dash" d="M${tx(a).toFixed(1)} 254V${ty(1)}M48 ${ty(1)}H${tx(1)}"/>${open ? '' : `<path class="v" style="stroke:#B9C3D6;stroke-width:3" d="${rest(a, 1)}"/>`}
      <path class="curve" d="${rest(0, a)}"/>${open ? `<circle cx="${tx(1)}" cy="${ty(1)}" r="6" fill="#fff" stroke="var(--tone)" stroke-width="2.6"/>` : point(tx(a), ty(a ** n))}
      ${word(40, ty(1) + 6, '1', 'text-anchor="end"')}${word(40, ty(EPS) + 6, '0,1', 'text-anchor="end"')}${word(40, 262, '0', 'text-anchor="end"')}${tag(tx(a), 278)}${label(64, 74, `x<tspan font-size="70%" dy="-8">${up(n)}</tspan>`, 24)}`;
    const last = Math.exp(Math.log(EPS) / 1000), steps = curve(900, p => { const x = 1 - (1 - p) ** 2.5 * 1, z = Math.min(x, last); return [gx(z), gy(need(z))]; });
    lab.querySelector('[data-plot=rang]').innerHTML = `${band(gx(0), gx(a), open ? 26 : gy(n), 254)}<path class="ax" d="M50 16V254H288"/>${[1, 10, 100, 1000].map(v => word(43, gy(v) + 6, v, 'text-anchor="end"')).join('')}
      <path class="dash" d="M${gx(a).toFixed(1)} 254V26"/>${open ? '' : `<path d="M50 ${gy(n).toFixed(1)}H${gx(a).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:1.8"/>`}<path class="curve is-thin" d="${steps}"/>${open ? '' : point(gx(a), gy(n))}${tag(gx(a) - (index > 4 && !open ? 12 : 0), 278)}`;
    return open ? 'Sur [0, 1[ · aucun rang commun' : `a = ${fr(a)} · rang commun : n = ${n}`;
  });
},
