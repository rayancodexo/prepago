/* Free particle: a Gaussian band of plane waves (centre 10 nm-1, standard deviation dk) gives a packet of standard deviation dx = 1/(2 dk). */
mpLibrePaquet(lab) {
  slide(lab, tenths => {
    const dk = tenths / 10, dx = dk ? 1 / (2 * dk) : Infinity, k0 = 10, tx = x => 216 + x * 32, kx = k => 24 + k * 12.4;
    const shape = x => dk ? Math.exp(-x * x / (4 * dx * dx)) : 1, wave = p => { const x = -5.8 + 11.6 * p; return [tx(x), 84 - 56 * shape(x) * Math.cos(k0 * x)]; }, chance = p => { const x = -5.8 + 11.6 * p; return [tx(x), 262 - 78 * shape(x) ** 2]; };
    const a = tx(-Math.min(dx, 5.8)), b = tx(Math.min(dx, 5.8));
    lab.querySelector('[data-plot=space]').innerHTML = `<path class="ax" d="M24 84H408M24 262H408"/><path d="${curve(900, wave)}" style="fill:none;stroke:${BLUE};stroke-width:1.8"/><path d="${curve(240, chance)}L${tx(5.8).toFixed(1)} 262L${tx(-5.8).toFixed(1)} 262Z" style="fill:var(--tone);opacity:.14;stroke:none"/><path class="curve" d="${curve(240, chance)}"/>${label(26, 22, 'Re Ψ')}${label(26, 176, '|Ψ|²')}${dk && dx < 5.8 ? `<path class="dash" d="M${a.toFixed(1)} 262V206M${b.toFixed(1)} 262V206"/>` : ''}${[-4, -2, 0, 2, 4].map(x => word(tx(x), 282, fr(x), 'text-anchor="middle"')).join('')}${word(410, 180, 'x en nm', 'text-anchor="end"')}`;
    lab.querySelector('[data-plot=band]').innerHTML = `<path class="ax" d="M20 236H290"/>${dk ? `<path d="${curve(240, p => [kx(21 * p), 236 - 180 * Math.exp(-((21 * p - k0) ** 2) / (2 * dk * dk))])}" class="curve"/><path class="dash" d="M${kx(k0 - dk).toFixed(1)} 236V126M${kx(k0 + dk).toFixed(1)} 236V126"/>` : `<path class="curve" d="M${kx(k0)} 236V56"/>`}${[0, 5, 10, 15, 20].map(k => word(kx(k), 258, k, 'text-anchor="middle"')).join('')}${word(290, 282, 'k en nm⁻¹', 'text-anchor="end"')}`;
    if (!dk) return 'Δk = 0 · Δx infini';
    const seen = Number(dx.toFixed(2)), sign = Math.abs(seen - dx) < 1e-9 ? '=' : '≈';
    return `Δk = ${fr(dk)} nm⁻¹ · Δx ${sign} ${fr(seen)} nm`;
  });
},
