    /* One wave train of N periods (600 nm, so 2 fs each) and its spectrum sinc² centred on 500 THz: long train, narrow spectrum. */
    mpTrainOndes(lab) {
      slide(lab, n => {
        const time = 2 * n, width = 1000 / time, tx = t => 210 + t * 5.8, sx = f => 30 + (f - 300) * .65, sy = i => 236 - i * 190, sinc = u => Math.abs(u) < 1e-6 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u);
        const start = tx(-n), end = tx(n), left = sx(500 - width / 2), right = sx(500 + width / 2), level = sy(sinc(.5) ** 2);
        const tick = (x, y, turn) => `<path d="M-5 8L0 0L5 8" transform="translate(${x.toFixed(1)} ${y}) rotate(${turn})" style="fill:none;stroke:${BLUE};stroke-width:2.4"/>`;
        lab.querySelector('[data-plot=train]').innerHTML = `<path class="ax" d="M12 130H408"/>${label(14, 34, 's')}<path class="curve is-thin" d="${curve(1200, p => { const t = -34 + 68 * p; return [tx(t), 130 - (Math.abs(t) < n ? 72 * Math.sin(Math.PI * (t + n)) : 0)]; })}"/><path class="dash" d="M${start.toFixed(1)} 50V232M${end.toFixed(1)} 50V232"/><path d="M${start.toFixed(1)} 226H${end.toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:2.4"/>${tick(start, 226, -90)}${tick(end, 226, 90)}${label(200, 254, `τ${low('c')}`)}${word(406, 116, 't', 'text-anchor="end"')}${word(210, 290, `${n} oscillations`, 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=spectre]').innerHTML = `<path class="ax" d="M24 236H294"/>${[400, 500, 600].map(f => `<path class="ax" d="M${sx(f)} 236V242"/>${word(sx(f), 260, f, 'text-anchor="middle"')}`).join('')}${word(292, 290, 'f en THz', 'text-anchor="end"')}<path class="curve" d="${curve(500, p => { const f = 300 + 400 * p; return [sx(f), sy(sinc((f - 500) / width) ** 2)]; })}"/><path d="M${left.toFixed(1)} ${level.toFixed(1)}H${right.toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:4"/>${label((right + 10).toFixed(1), (level + 5).toFixed(1), 'Δf')}`;
        return `τc = ${time} fs · Δf = ${Math.round(width)} THz · Δλ = ${Math.round(600 / n)} nm`;
      });
    },
