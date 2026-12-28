    /* Neumann series of tR, R the rotation of angle π/3: the vectors tⁿRⁿx end to end, and the length of the path. */
    mpNeumann(lab) {
      const VALUES = [.2, .4, .5, .6, .7, .8, .9, 1, 1.1, 1.2], tx = x => 160 + x * 100, ty = y => 256 - y * 100, nx = n => 40 + n * 17, ly = l => 262 - l * 22;
      slide(lab, index => {
        const t = VALUES[index], meets = t < 1, inside = (x, y) => tx(x) > 8 && tx(x) < 412 && ty(y) > 8 && ty(y) < 292;
        let x = 0, y = 0, path = `M${tx(0)} ${ty(0)}`, heads = '';
        for (let n = 0; n < 60 && inside(x, y); n++) {
          const size = t ** n, a = x + size * Math.cos(n * Math.PI / 3), b = y + size * Math.sin(n * Math.PI / 3);
          path += `L${tx(a).toFixed(1)} ${ty(b).toFixed(1)}`;
          if (n < 6 && size > .15) heads += arrow(tx(x), ty(y), tx(a), ty(b));
          x = a; y = b;
        }
        const d = 1 - t + t * t, end = [(1 - t / 2) / d, t * Math.sqrt(3) / 2 / d];
        lab.querySelector('[data-plot=path]').innerHTML = `<path class="ax" d="M10 256H410M160 290V10"/><path d="${path}" style="fill:none;stroke:var(--tone);stroke-width:2.4;stroke-linejoin:round"/>${heads}${label(204, 280, 'x', 20)}
          ${meets ? `<circle cx="${tx(end[0]).toFixed(1)}" cy="${ty(end[1]).toFixed(1)}" r="7" style="fill:${WARM}"/><text class="it" x="${(tx(end[0]) + 11).toFixed(1)}" y="${(ty(end[1]) - 8).toFixed(1)}" font-size="21" style="fill:${WARM};stroke:#fff;stroke-width:4;paint-order:stroke">S</text>` : ''}`;
        let sum = 0, dots = '';
        for (let n = 0; n < 15; n++) { sum += t ** n; if (sum < 10.6) dots += `<circle cx="${nx(n)}" cy="${ly(sum).toFixed(1)}" r="4.5" style="fill:var(--tone)"/>`; }
        const total = 1 / (1 - t);
        lab.querySelector('[data-plot=length]').innerHTML = `<path class="ax" d="M40 20V262H292"/>${[2, 4, 6, 8, 10].map(v => word(32, ly(v) + 5, v, 'text-anchor="end"')).join('')}${meets ? `<path d="M40 ${ly(total).toFixed(1)}H288" style="fill:none;stroke:${WARM};stroke-width:2;stroke-dasharray:6 5"/>` : ''}${dots}${label(278, 284, 'n')}`;
        return `t = ${fr(t)} · ${meets ? `longueur totale ${fr(Math.round(total * 100) / 100)}` : 'la série diverge'}`;
      });
    },
