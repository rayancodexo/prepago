    /* The adjoint in the plane: u has the matrix (1 -1 ; 1/2 2), y = (3/5, 4/5) is fixed and u*(y) = (1, 1). x turns on the unit circle. The projection of u(x) on the line of y and the projection of u*(y) on the line of x always have the same signed length, cos θ + sin θ. */
    mpAdjoint(lab) {
      const Y = [.6, .8], S = [1, 1], R = 66;
      const halo = text => `<g style="paint-order:stroke;stroke:#fff;stroke-width:5px">${text}</g>`;
      slide(lab, d => {
        const t = d * Math.PI / 180, x = [Math.cos(t), Math.sin(t)], u = [x[0] - x[1], x[0] / 2 + 2 * x[1]], q = x[0] + x[1], zero = Math.abs(q) < 1e-9;
        /* v is projected on the line of the unit vector n: a wide band from 0 to the foot, and the perpendicular. */
        const plane = (name, cx, cy, wide, v, n, vName, nName, vColour, nColour) => {
          const px = a => cx + a * R, py = a => cy - a * R, size = Math.hypot(v[0], v[1]), foot = [q * n[0], q * n[1]], side = v[0] * n[1] - v[1] * n[0] > 0 ? 1 : -1;
          const far = 1 + 15 / R, nx = px(n[0] * far) - side * n[1] * 15, ny = py(n[1] * far) - side * n[0] * 15, grow = 1 + 19 / (R * size);
          lab.querySelector(`[data-plot=${name}]`).innerHTML = `<path class="ax" style="stroke:#D5DCE7" d="M${cx - wide} ${cy}H${cx + wide}M${cx} 292V8"/><circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:#B9C3D6;stroke-width:1.6"/>
            <path class="dash" d="M${px(-1.7 * n[0]).toFixed(1)} ${py(-1.7 * n[1]).toFixed(1)}L${px(2.1 * n[0]).toFixed(1)} ${py(2.1 * n[1]).toFixed(1)}M${px(v[0]).toFixed(1)} ${py(v[1]).toFixed(1)}L${px(foot[0]).toFixed(1)} ${py(foot[1]).toFixed(1)}"/>
            ${zero ? '' : `<path d="M${cx} ${cy}L${px(foot[0]).toFixed(1)} ${py(foot[1]).toFixed(1)}" style="fill:none;stroke:${WARM};stroke-width:13;stroke-opacity:.35"/>`}
            ${arrow(cx, cy, px(v[0]), py(v[1]), vColour)}${arrow(cx, cy, px(n[0]), py(n[1]), nColour)}
            ${halo(label((px(v[0] * grow) - (v[0] < -.2 ? 34 : v[0] < .4 ? 16 : 4)).toFixed(1), (py(v[1] * grow) + 6).toFixed(1), vName, 20) + label((nx - 5).toFixed(1), (ny + 6).toFixed(1), nName, 21))}`;
        };
        plane('image', 210, 168, 160, u, Y, 'u(x)', 'y', 'var(--tone)', '#121E35');
        plane('adjoint', 150, 168, 135, S, x, 'u*(y)', 'x', '#121E35', 'var(--tone)');
        return `${d}° · ⟨u(x), y⟩ = ⟨x, u*(y)⟩ ${zero || Math.abs(Math.abs(q) - 1) < 1e-9 ? '=' : '≈'} ${fr(Number(q.toFixed(2)) || 0)}`;
      });
    },
