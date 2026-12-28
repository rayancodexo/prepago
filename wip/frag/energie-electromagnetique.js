    /* Slow sine voltage on a plane capacitor: the Poynting vector comes in through the side, then goes out; stored energy sin², incoming power sin 2ωt. */
    mpPoyntingCondensateur(lab) {
      slide(lab, degrees => {
        const angle = degrees * Math.PI / 180, field = Math.sin(angle), slope = Math.cos(angle), energy = field * field, power = Math.sin(2 * angle);
        const still = degrees % 90 === 0, flat = degrees % 180 === 90;
        const eArrow = x => Math.abs(field) < .01 ? '' : arrow(x, 150 + 44 * field, x, 150 - 44 * field);
        const mark = (x, away) => flat ? '' : `<circle cx="${x}" cy="112" r="11" style="fill:#fff;stroke:#121E35;stroke-width:2"/>${away ? `<path d="M${x - 6.6} 105.4L${x + 6.6} 118.6M${x + 6.6} 105.4L${x - 6.6} 118.6" style="stroke:#121E35;stroke-width:2"/>` : `<circle cx="${x}" cy="112" r="3.2" fill="#121E35"/>`}`;
        const size = 14 + 52 * Math.abs(power), flow = side => {
          if (still) return '';
          const near = 210 + side * 112, far = near + side * size;
          return power > 0 ? arrow(far, 160, near, 160, BLUE, 4) : arrow(near, 160, far, 160, BLUE, 4);
        };
        lab.querySelector('[data-plot=cut]').innerHTML = `<path class="ax" d="M210 20V240"/><rect x="110" y="90" width="200" height="120" fill="#fff"/><rect x="110" y="90" width="200" height="120" style="fill:var(--tone);opacity:${(.04 + .4 * energy).toFixed(3)}"/>
          <rect x="110" y="78" width="200" height="12" fill="#121E35"/><rect x="110" y="210" width="200" height="12" fill="#121E35"/>${label(218, 34, 'z')}
          ${[140, 180, 240, 280].map(eArrow).join('')}${still && !flat ? '' : label(203, 157, 'E')}
          ${mark(80, slope < 0)}${mark(340, slope > 0)}${flat ? '' : label(358, 118, 'B')}${flow(-1)}${flow(1)}
          ${still ? word(210, 262, flat ? 'B = 0 : rien ne passe' : 'E = 0 : rien ne passe', 'text-anchor="middle"') : `<text class="it" x="344" y="192" font-size="20" style="fill:${BLUE}">Π</text>${word(210, 262, power > 0 ? 'l’énergie entre par le côté' : 'l’énergie sort par le côté', 'text-anchor="middle"')}`}`;
        const tx = d => 24 + d * .7, wy = w => 126 - w * 84, py = p => 222 - p * 50;
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 30V126H288M24 160V282M24 222H288"/><path class="dash" d="M${tx(degrees).toFixed(1)} 30V126M${tx(degrees).toFixed(1)} 166V282"/>
          <path class="curve is-thin" d="${curve(180, p => [tx(360 * p), wy(Math.sin(2 * Math.PI * p) ** 2)])}"/><path class="curve is-thin" style="stroke:${BLUE}" d="${curve(180, p => [tx(360 * p), py(Math.sin(4 * Math.PI * p))])}"/>
          ${word(32, 24, 'énergie stockée')}${word(32, 158, 'puissance entrante')}${label(280, 144, 't')}${label(280, 240, 't')}${point(tx(degrees), wy(energy))}<circle cx="${tx(degrees).toFixed(1)}" cy="${py(power).toFixed(1)}" r="7" fill="${BLUE}"/>`;
        return `ωt = ${degrees}° · énergie ${Math.round(100 * energy)} % · ${still ? 'flux nul' : power > 0 ? 'elle entre' : 'elle sort'}`;
      });
    },
