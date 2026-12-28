    /* A wheel whose centre goes at 5 m/s, for a chosen Rω: velocities of four rim points and of the contact point, and the path of one rim point (loop, cusp or wave at the ground). */
    mpSolideRoue(lab) {
      const V = 5, R = 78, X = 196, Y = 142, GROUND = Y + R, SCALE = 13;
      slide(lab, spin => {
        const slip = V - spin, ratio = spin / V;
        const speed = (px, py) => { // velocity (to the right, upwards) of the rim point (px, py), in units of R: centre + clockwise rotation
          const vx = V + spin * py, vy = -spin * px;
          return Math.hypot(vx, vy) < .01 ? '' : arrow(X + px * R, Y - py * R, X + px * R + vx * SCALE, Y - py * R - vy * SCALE, BLUE, 2.6);
        };
        const spokes = [0, 45, 90, 135].map(a => { const c = R * Math.cos(a * Math.PI / 180), s = R * Math.sin(a * Math.PI / 180); return `<path class="ax" style="stroke:#D5DCE7" d="M${(X - c).toFixed(1)} ${(Y - s).toFixed(1)}L${(X + c).toFixed(1)} ${(Y + s).toFixed(1)}"/>`; }).join('');
        lab.querySelector('[data-plot=wheel]').innerHTML = `${spokes}<circle class="w" cx="${X}" cy="${Y}" r="${R}"/><path class="w" d="M20 ${GROUND}H404"/>${speed(0, 1)}${speed(1, 0)}${speed(-1, 0)}${arrow(X, Y, X + V * SCALE, Y, '#121E35', 2.6)}<circle cx="${X}" cy="${Y}" r="5" fill="#121E35"/>${label(X - 22, Y + 6, 'C', 20)}
          ${slip ? arrow(X, GROUND, X + slip * SCALE, GROUND, 'var(--tone)', 4) : ''}${point(X, GROUND)}${label(X - 5, GROUND + 28, 'I', 20)}${word(X - 16, GROUND + 28, slip ? 'vitesse de glissement' : 'vitesse nulle', 'font-weight="700" text-anchor="end"')}`;
        const px = s => 22 + s * 20.5, py = h => 214 - h * 44, at = p => { const s = 13 * p; return [px(s - Math.sin(ratio * s)), py(1 - Math.cos(ratio * s))]; };
        lab.querySelector('[data-plot=path]').innerHTML = `<path class="w" d="M12 214H292"/><path class="dash" d="M12 ${py(2)}H292"/><path class="curve is-thin" d="${curve(500, at)}"/>${point(...at(0))}`;
        return `Rω = ${fr(spin)} m/s · ${slip ? `glissement ${slip > 0 ? '+' : '−'}${Math.abs(slip)} m/s` : 'roulement sans glissement'}`;
      });
    },
