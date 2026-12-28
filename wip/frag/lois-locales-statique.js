    /* Uniformly charged cylinder seen end-on: a small box at distance r (0.4 a deep). Flux in and out in % of the outer flux, then E(r) and div E(r). */
    mpGaussLocal(lab) {
      const X0 = 60, Y0 = 150, S = 100, HALF = 16, field = r => r < 1 ? r : 1 / r, gx = r => 34 + r * 88, ey = e => 124 - e * 84, dy = d => 262 - d * 72;
      const at = (r, angle) => [X0 + S * r * Math.cos(angle * Math.PI / 180), Y0 - S * r * Math.sin(angle * Math.PI / 180)], spot = (r, angle) => at(r, angle).map(v => v.toFixed(1)).join(' ');
      let plus = '';
      for (let i = -1; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(i, j) < 3.2 && (j || i > 0)) plus += `M${X0 + i * 27 - 4} ${Y0 + j * 27}h8m-4 -4v8`;
      slide(lab, value => {
        const near = (value - 2) / 10, far = (value + 2) / 10, r = value / 10, share = tenths => Math.min(tenths, 10) ** 2;
        const flow = (edge, colour) => [-10, 0, 10].map(angle => {
          const size = field(edge) * .36;
          return size < .13 ? '' : arrow(...at(edge, angle), ...at(edge + size, angle), colour, 2.6);
        }).join('');
        lab.querySelector('[data-plot=carte]').innerHTML = `<circle cx="${X0}" cy="${Y0}" r="${S}" style="fill:#EEF1F6;stroke:#9AA6BA;stroke-width:1.6"/><path d="${plus}" style="fill:none;stroke:#7F8DA6;stroke-width:1.6"/><path class="dash" d="M${X0} ${Y0}H412"/>
          <path d="M${spot(near, -HALF)}L${spot(far, -HALF)}A${S * far} ${S * far} 0 0 0 ${spot(far, HALF)}L${spot(near, HALF)}A${S * near} ${S * near} 0 0 1 ${spot(near, -HALF)}Z" style="fill:#fff;fill-opacity:.8;stroke:#121E35;stroke-width:2.4"/>
          ${flow(near, BLUE)}${flow(far, 'var(--tone)')}<circle cx="${X0}" cy="${Y0}" r="4" fill="#121E35"/>${label(X0 - 24, Y0 + 7, 'O')}${label(128, 66, 'a')}${word(170, 286, 'cylindre chargé : ρ &gt; 0', 'text-anchor="start"')}`;
        const band = (top, bottom) => `<rect x="${gx(near).toFixed(1)}" y="${top}" width="${(gx(far) - gx(near)).toFixed(1)}" height="${bottom - top}" style="fill:var(--tone-bg)"/>`;
        lab.querySelector('[data-plot=courbes]').innerHTML = `${band(34, 124)}${band(176, 262)}<path class="ax" d="M34 18V124H290M34 164V262H290"/><path class="dash" d="M${gx(1)} 34V262"/>
          <path class="curve" d="${curve(120, p => [gx(p * 2.7), ey(field(p * 2.7))])}"/><path class="curve" d="M34 ${dy(1)}H${gx(1)}M${gx(1)} ${dy(0)}H${gx(2.7)}"/>
          ${point(gx(r), ey(field(r)))}${label(12, 32, 'E')}${label(4, 158, `${up('div')} E`)}${label(gx(1) - 5, 282, 'a')}${label(282, 282, 'r')}${label(282, 144, 'r')}`;
        return `r = ${fr(r)} a · entre ${share(value - 2)}, sort ${share(value + 2)}`;
      });
    },
