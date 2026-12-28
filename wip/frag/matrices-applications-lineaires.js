    /* One endomorphism of the plane, u of matrix (3 1; 2 2), read in the basis (1, t), (0, 1): the matrix moves, the trace stays 5. */
    mpMatBase(lab) {
      const S = 28, px = x => 150 + S * x, py = y => 200 - S * y;
      const text = (x, y, body, colour = '#121E35', more = '') => `<text class="it" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="19" style="fill:${colour}" paint-order="stroke" stroke="#fff" stroke-width="6" ${more}>${body}</text>`;
      const name = n => `e′${low(up(n))}`;
      slide(lab, k => {
        const t = k / 2, a = 3 + t, c = (2 + t) * (1 - t), d = 2 - t, stay = c === 0;
        const far = Math.min(280 / S, Math.abs(t) > 0 ? (t > 0 ? 185 : 85) / S / Math.abs(t) : 99, 255 / S), back = Math.max(-140 / S, Math.abs(t) > 0 ? -(t > 0 ? 85 : 185) / S / Math.abs(t) : -99);
        const gap = stay ? '' : `<path class="dash" style="stroke:var(--tone)" d="M${px(0)} ${py(0)}L${px(a).toFixed(1)} ${py(a * t).toFixed(1)}"/><path style="fill:none;stroke:var(--tone);stroke-width:4;stroke-dasharray:3 5" d="M${px(a).toFixed(1)} ${py(a * t).toFixed(1)}V${py(a * t + c).toFixed(1)}"/>`;
        lab.querySelector('[data-plot=plane]').innerHTML = `<path class="ax" style="stroke:#D5DCE7" d="M10 ${py(0)}H410M${px(0)} 290V10"/><path class="ax" d="M${px(back).toFixed(1)} ${py(back * t).toFixed(1)}L${px(far).toFixed(1)} ${py(far * t).toFixed(1)}"/>${gap}${arrow(px(0), py(0), px(a), py(a * t + c), WARM, 5)}${arrow(px(0), py(0), px(0), py(1))}${arrow(px(0), py(0), px(1), py(t))}
          ${text(px(0) - 34, py(1) + 4, name(2), 'var(--tone)')}${text(px(1) - (t < -2 ? 60 : t < -1 ? 42 : t > 0 ? -12 : 4), py(t) + (t < -1 ? 0 : 25), name(1), 'var(--tone)')}${text(px(a) + 12, py(a * t + c) + (t === -2 ? 16 : 4), `u(${name(1)}<tspan dx="5" dy="-5">)</tspan>`, WARM)}`;
        const cell = (x, y, value, colour) => `<text x="${x}" y="${y}" font-size="26" text-anchor="middle" style="fill:${colour}">${fr(value)}</text>`;
        lab.querySelector('[data-plot=matrix]').innerHTML = `<rect x="46" y="62" width="84" height="54" rx="9" style="fill:var(--tone);fill-opacity:.14"/><rect x="170" y="132" width="84" height="54" rx="9" style="fill:var(--tone);fill-opacity:.14"/><rect x="46" y="132" width="84" height="54" rx="9" style="fill:${WARM};fill-opacity:${stay ? .28 : .1}"/><path class="w" d="M40 52H30V196H40M260 52H270V196H260"/>
          ${cell(88, 98, a, 'var(--tone)')}${cell(212, 98, 1, '#121E35')}${cell(88, 168, c, WARM)}${cell(212, 168, d, 'var(--tone)')}
          <text x="150" y="246" font-size="20" text-anchor="middle" style="fill:var(--tone)">trace : ${fr(a)} + ${fr(d)} = ${fr(a + d)}</text>`;
        return `t = ${fr(t)} · coin ${fr(c)} · trace ${fr(a + d)}`;
      });
    },
