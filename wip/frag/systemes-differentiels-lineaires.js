    /* x'' + 0.4x' + 1.04x = 0 (roots -0.2 ± i): x1 starts from (1,0), x2 from (0,1). Their Wronskian e^(-0.4t) is the area of a parallelogram that never goes flat. */
    mpSystWronskien(lab) {
      const one = t => [Math.exp(-.2 * t) * (Math.cos(t) + .2 * Math.sin(t)), -1.04 * Math.exp(-.2 * t) * Math.sin(t)];
      const two = t => [Math.exp(-.2 * t) * Math.sin(t), Math.exp(-.2 * t) * (Math.cos(t) - .2 * Math.sin(t))];
      const area = t => Math.exp(-.4 * t), tx = t => 40 + t * 44, ty = v => 170 - v * 130, px = v => 118 + v * 120, py = v => 150 - v * 120;
      const line = (at, style) => `<path class="curve is-thin" style="${style}" d="${curve(160, p => at(p * 8))}"/>`;
      const dot = (x, y, colour) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${colour}"/>`;
      slide(lab, t => {
        const u = one(t), v = two(t), w = area(t), spot = (a, b) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M40 285V16M40 170H412"/><path class="dash" d="M${tx(t).toFixed(1)} 270V30"/>
          ${line(s => [tx(s), ty(one(s)[0])], 'stroke:var(--tone)')}${line(s => [tx(s), ty(two(s)[0])], `stroke:${WARM}`)}${line(s => [tx(s), ty(area(s))], 'stroke:#121E35;stroke-dasharray:3 7')}
          ${dot(tx(t), ty(u[0]), 'var(--tone)')}${dot(tx(t), ty(v[0]), WARM)}${dot(tx(t), ty(w), '#121E35')}
          ${label(170, 262, `x${low(up('1'))}`, 20)}${label(290, 262, `x${low(up('2'))}`, 20)}${label(248, 104, 'W', 20)}${label(402, 192, 't', 20)}${word(28, ty(1) + 6, '1', 'text-anchor="end"')}${word(28, 176, '0', 'text-anchor="end"')}`;
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" d="M10 150H292M118 288V12"/>
          <path style="fill:var(--tone);fill-opacity:.16;stroke:var(--tone);stroke-width:1.4" d="M${spot(0, 0)}L${spot(...u)}L${spot(u[0] + v[0], u[1] + v[1])}L${spot(...v)}Z"/>
          <path class="dash" d="${curve(160, p => { const s = one(p * 8); return [px(s[0]), py(s[1])]; })}"/><path class="dash" style="stroke:${WARM}" d="${curve(160, p => { const s = two(p * 8); return [px(s[0]), py(s[1])]; })}"/>
          ${arrow(118, 150, px(u[0]), py(u[1]), 'var(--tone)', 4)}${arrow(118, 150, px(v[0]), py(v[1]), WARM, 4)}${label(280, 172, 'x', 20)}${label(92, 24, 'x′', 20)}`;
        return `t = ${fr(t)} · W = ${fr(w.toFixed(2))}`;
      });
    },
