    /* Taylor on the circle: f(t) = (cos t, sin t), a = 0, t = 2. Each term adds one arrow; the end is the Taylor sum of order n. Right: distance to f(2) and the Taylor-Lagrange bound. */
    mpTaylorCercle(lab) {
      const S = 78, tx = x => 180 + x * S, ty = y => 206 - y * S, nx = k => 44 + k * 34, ny = v => 250 - v * 104, goal = [Math.cos(2), Math.sin(2)];
      const step = (k, t) => { let size = 1; for (let i = 1; i <= k; i++) size *= t / i; return [[size, 0], [0, size], [-size, 0], [0, -size]][k % 4]; };
      const sum = (n, t) => { let x = 0, y = 0; for (let k = 0; k <= n; k++) { const [a, b] = step(k, t); x += a; y += b; } return [x, y]; };
      const miss = n => { const [x, y] = sum(n, 2); return Math.hypot(x - goal[0], y - goal[1]); }, bound = n => Math.hypot(...step(n + 1, 2)), three = value => fr(value.toPrecision(3));
      const dot = (x, y, colour, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" style="fill:${colour}"/>`;
      slide(lab, n => {
        let steps = '';
        for (let k = 0; k <= n; k++) {
          const [a, b] = k ? sum(k - 1, 2) : [0, 0], [c, d] = sum(k, 2), long = Math.hypot(c - a, d - b) * S;
          steps += long > 16 ? arrow(tx(a), ty(b), tx(c), ty(d), WARM, 3) : `<path d="M${tx(a).toFixed(1)} ${ty(b).toFixed(1)}L${tx(c).toFixed(1)} ${ty(d).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:3"/>`;
        }
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M60 206H330M180 296V10"/><circle cx="180" cy="206" r="${S}" class="dash"/>
          <path class="curve" d="${curve(80, p => { const [x, y] = sum(n, 2 * p); return [tx(x), ty(y)]; })}"/>${steps}${dot(tx(goal[0]), ty(goal[1]), '#121E35', 6)}${label(tx(goal[0]) - 42, ty(goal[1]) - 8, 'f(2)')}
          ${word(286, 60, 'flèches : les')}${word(286, 80, 'termes en t = 2')}${word(286, 112, 'courbe : la')}${word(286, 132, 'somme de Taylor')}`;
        let dots = '';
        for (let k = 0; k < 8; k++) dots += `${dot(nx(k), ny(bound(k)), WARM, k === n ? 8 : 5)}${dot(nx(k), ny(miss(k)), 'var(--tone)', k === n ? 7 : 4)}${word(nx(k), 272, k, 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=error]').innerHTML = `<path class="ax" d="M24 250H292M24 250V20"/><path class="dash" d="M${nx(n)} 250V84"/>${dots}${dot(170, 34, WARM, 5)}${word(182, 40, 'la borne')}${dot(170, 60, 'var(--tone)', 5)}${word(182, 66, 'l’écart réel')}${label(278, 292, 'n')}`;
        return `n = ${n} · écart ${three(miss(n))}, borne ${three(bound(n))}`;
      });
    },
