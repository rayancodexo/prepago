    /* The group Z/12Z drawn as a clock: the walk 0, k, 2k, … closes after 12/gcd(12, k) steps, the order of k. */
    mpGroupesOrdre(lab) {
      const N = 12, gcd = (a, b) => b ? gcd(b, a % b) : a, order = k => N / gcd(N, k);
      const at = (k, r) => [210 + r * Math.sin(2 * Math.PI * k / N), 150 - r * Math.cos(2 * Math.PI * k / N)];
      slide(lab, k => {
        const d = order(k), inside = x => x % (N / d) === 0, all = Array.from({ length: N }, (_, x) => x);
        const walk = Array.from({ length: d + 1 }, (_, i) => at(i * k % N, 104).map(v => v.toFixed(1)).join(' ')).join('L');
        const dots = all.map(x => { const [a, b] = at(x, 104); return inside(x) ? point(a, b) : `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5" style="fill:#fff;stroke:#7F8DA6;stroke-width:2"/>`; }).join('');
        const names = all.map(x => { const [a, b] = at(x, 130); return word(a.toFixed(1), (b + 6).toFixed(1), x, `text-anchor="middle"${inside(x) ? ' font-weight="700"' : ''}`); }).join('');
        const [x0, y0] = at(0, 104), [x1, y1] = at(k, 104), size = Math.hypot(x1 - x0, y1 - y0) || 1, back = 9 / size;
        lab.querySelector('[data-plot=clock]').innerHTML = `<circle class="ax" cx="210" cy="150" r="104" style="fill:none"/><path class="curve is-thin" d="M${walk}"/>${dots}${k ? arrow(x0, y0, x1 - (x1 - x0) * back, y1 - (y1 - y0) * back, WARM, 4) : ''}${names}`;
        const rows = [1, 2, 3, 4, 6, 12].map((o, i) => {
          const y = 66 + i * 42, cells = all.filter(x => order(x) === o).map((x, j) => {
            const cx = 112 + j * 48, now = x === k;
            return `<circle cx="${cx}" cy="${y}" r="16" style="fill:${now ? WARM : inside(x) ? 'var(--tone)' : '#fff'};stroke:${now ? WARM : inside(x) ? 'var(--tone)' : '#B9C3D6'};stroke-width:2"/>${`<text class="sm" style="font-size:16px;fill:${inside(x) ? '#fff' : '#121E35'}" x="${cx}" y="${y + 6}" text-anchor="middle">${x}</text>`}`;
          }).join('');
          return `${o === d ? `<rect x="8" y="${y - 20}" width="284" height="40" rx="9" style="fill:var(--tone-bg)"/>` : ''}${word(44, y + 6, o, 'text-anchor="middle"')}${cells}`;
        }).join('');
        lab.querySelector('[data-plot=orders]').innerHTML = `${word(44, 30, 'ordre', 'text-anchor="middle"')}${word(96, 30, 'classes de cet ordre')}${rows}`;
        return `k = ${k} · ordre ${d}`;
      });
    },
