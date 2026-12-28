/* Black body: the spectrum for a chosen temperature (peak on the Wien locus) and the total flux (Stefan). */
mpCorpsNoir(lab) {
  const C = 14387.77, W = 2897.8, shape = (l, T) => 1 / (l ** 5 * (Math.exp(C / (l * T)) - 1)), top = shape(W / 6000, 6000);
  const tx = l => 34 + l * 146, ty = v => 250 - 200 * v / top, sx = T => 44 + T * .038, flux = T => 5.67e-14 * T ** 4, sy = f => 250 - f * 2.8;
  slide(lab, T => {
    const peak = W / T, line = curve(240, p => { const l = .12 + 2.38 * p; return [tx(l), ty(shape(l, T))]; });
    lab.querySelector('[data-plot=spectrum]').innerHTML = `<rect x="${tx(.4)}" y="30" width="${(tx(.8) - tx(.4)).toFixed(1)}" height="220" fill="#EEF1F6"/><path d="${line}L${tx(2.5)} 250L${tx(.12).toFixed(1)} 250Z" style="fill:var(--tone);opacity:.14"/><path class="ax" d="M34 16V250H412"/><path class="dash" d="${curve(60, p => { const t = 3200 + 2800 * p; return [tx(W / t), ty(shape(W / t, t))]; })}"/><path class="curve" d="${line}"/><path class="dash" d="M${tx(peak).toFixed(1)} 250V${ty(shape(peak, T)).toFixed(1)}"/>${point(tx(peak), ty(shape(peak, T)))}${label(8, 28, `φ${low('λ')}`)}${[.5, 1, 1.5, 2].map(l => word(tx(l), 270, fr(l), 'text-anchor="middle"')).join('')}${word(408, 294, 'λ en µm', 'text-anchor="end"')}`;
    lab.querySelector('[data-plot=total]').innerHTML = `<path class="ax" d="M44 16V250H290"/>${label(10, 28, 'φ')}${[20, 40, 60].map(f => word(36, sy(f) + 5, f, 'text-anchor="end"')).join('')}${[2000, 4000, 6000].map(t => word(sx(t), 270, t, 'text-anchor="middle"')).join('')}${word(54, 24, 'en MW/m²')}${word(288, 294, 'T en K', 'text-anchor="end"')}<path class="dash" d="M${sx(T).toFixed(1)} 250V${sy(flux(T)).toFixed(1)}H44"/><path class="curve" d="${curve(100, p => [sx(6000 * p), sy(flux(6000 * p))])}"/>${point(sx(T), sy(flux(T)))}`;
    return `T = ${T} K · λm = ${fr(peak.toFixed(2))} µm · φ = ${fr(flux(T).toFixed(1))} MW/m²`;
  });
},
