    /* Band-pass filter (Q = 10) tuned along the spectrum of a 1 kHz square wave of ±1 V: what comes out, and which lines pass. */
    mpFiltreAccord(lab) {
      const Q = 10, RANKS = Array.from({ length: 30 }, (_, k) => 2 * k + 1), size = n => 4 / Math.PI / n;
      const sx = f => 28 + f * 34, sy = a => 246 - a * 148, tx = t => 24 + t * 372, ty = s => 150 - s * 84;
      slide(lab, f0 => {
        const gap = f => Q * (f / f0 - f0 / f), gain = f => 1 / Math.hypot(1, gap(f));
        const out = t => RANKS.reduce((s, n) => s + size(n) * gain(n) * Math.sin(2 * Math.PI * n * t - Math.atan(gap(n))), 0);
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 20V280M24 150H408"/>${label(398, 174, 't')}<path d="M24 ${ty(1)}H${tx(.25)}V${ty(-1)}H${tx(.5)}V${ty(1)}H${tx(.75)}V${ty(-1)}H${tx(1)}V150" style="fill:none;stroke:${BLUE};stroke-width:1.6"/><path class="curve" d="${curve(600, p => [tx(p), ty(out(2 * p))])}"/>`;
        const line = (n, height, colour, width) => `<path d="M${sx(n)} 246V${sy(height).toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:${width}"/>`;
        lab.querySelector('[data-plot=lines]').innerHTML = `<path class="ax" d="M28 20V246H292"/>${[1, 3, 5, 7].map(n => line(n, size(n), '#B9C7EE', 16) + line(n, size(n) * gain(n), 'var(--tone)', 7) + word(sx(n), 268, n, 'text-anchor="middle"')).join('')}${word(292, 290, 'fréquence (kHz)', 'text-anchor="end"')}
          <path class="dash" d="${curve(500, p => { const f = .05 + p * 7.65; return [sx(f), sy(size(1) * gain(f))]; })}"/>${label(sx(f0) - 6, 44, `f${low(up('0'))}`)}`;
        const best = [1, 3, 5, 7].reduce((a, n) => size(n) * gain(n) > size(a) * gain(a) ? n : a), top = size(best) * gain(best);
        return `f₀ = ${fr(f0)} kHz · ${top > .16 ? `sort : ${best} kHz, ${fr(top.toFixed(2))} V` : 'presque rien ne sort'}`;
      });
    },
