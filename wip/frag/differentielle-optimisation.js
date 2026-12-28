    /* f = xy on the ellipse x²+4y² = 8, followed by (2√2 cos t, √2 sin t): the level line of f crosses the ellipse until both gradients line up. */
    mpDiffContrainte(lab) {
      const S = 48, X = x => 205 + x * S, Y = y => 150 - y * S, tx = t => 30 + t * 1.4, ty = v => 150 - v * 56;
      const clean = value => fr(Math.round(value * 100) / 100 + 0);
      slide(lab, degrees => {
        const t = degrees * Math.PI / 180, x = 2 * Math.SQRT2 * Math.cos(t), y = Math.SQRT2 * Math.sin(t), value = 2 * Math.sin(2 * t), slope = 4 * Math.cos(2 * t);
        const flat = Math.abs(slope) < 1e-9, axes = Math.abs(value) < 1e-9, right = 4.1, high = 2.95, near = Math.abs(value) / high;
        const branch = sign => `<path class="v" d="${curve(120, p => { const u = near * (right / near) ** p; return [X(sign * u), Y(value / (sign * u))]; })}"/>`;
        const level = axes ? `<path class="v" d="M${X(-right)} 150H${X(right)}M205 ${Y(-high)}V${Y(high)}"/>` : branch(1) + branch(-1);
        lab.querySelector('[data-plot=map]').innerHTML = `<path class="ax" d="M6 150H414M205 294V6"/>${label(402, 172, 'x')}${label(186, 20, 'y')}
          <ellipse cx="205" cy="150" rx="${(2 * Math.SQRT2 * S).toFixed(1)}" ry="${(Math.SQRT2 * S).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:3"/>${level}
          ${arrow(X(x), Y(y), X(x) + 10 * x, Y(y) - 40 * y, WARM, 6)}${arrow(X(x), Y(y), X(x) + 34 * y, Y(y) - 34 * x, 'var(--tone)', 3)}<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="6" fill="#121E35"/>`;
        const run = 26, rise = slope * run * Math.PI / 180;
        lab.querySelector('[data-plot=height]').innerHTML = `<path class="ax" d="M30 150H292M30 286V14"/><path class="dash" d="M30 ${ty(2)}H282M30 ${ty(-2)}H282"/>${word(22, ty(2) + 5, '2', 'text-anchor="end"')}${word(22, ty(-2) + 5, '−2', 'text-anchor="end"')}${word(tx(90) + 7, 142, '90°')}${word(tx(180) + 6, 142, '180°', 'text-anchor="end"')}
          <path class="curve" d="${curve(120, p => [tx(180 * p), ty(2 * Math.sin(2 * Math.PI * p))])}"/><path d="M${tx(degrees - run).toFixed(1)} ${ty(value - rise).toFixed(1)}L${tx(degrees + run).toFixed(1)} ${ty(value + rise).toFixed(1)}" style="fill:none;stroke:#121E35;stroke-width:2.4"/>${point(tx(degrees), ty(value))}`;
        return `t = ${degrees}° · f = ${clean(value)} · ${flat ? 'gradients colinéaires' : slope > 0 ? 'f augmente' : 'f diminue'}`;
      });
    },
