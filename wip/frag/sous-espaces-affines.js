    /* u(x, y) = (x + 2y, x + 2y): a slides along Im u, and the solutions of u(x) = a are Ker u moved; then a leaves Im u and there is none. */
    mpAffineEquation(lab) {
      const PLACES = [[-3, -3], [-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2], [3, 3], [3, 2], [3, 1], [3, 0], [3, -1]];
      const px = x => 210 + x * 45, py = y => 150 - y * 45, qx = x => 150 + x * 38, qy = y => 150 - y * 38;
      const line = s => `M${px(-4.5)} ${py((s + 4.5) / 2).toFixed(1)}L${px(4.5)} ${py((s - 4.5) / 2).toFixed(1)}`;
      const halo = 'paint-order:stroke;stroke:#fff;stroke-width:5;stroke-linejoin:round';
      const text = (x, y, words, colour, end) => `<text class="it" x="${x}" y="${y}" font-size="18" text-anchor="${end ? 'end' : 'start'}" style="fill:${colour};${halo}">${words}</text>`;
      slide(lab, index => {
        const [a, b] = PLACES[index], solved = a === b, back = a < 0, right = a === 1 ? 320 : 296, zero = low(up('0'));
        const ker = back ? text(330, 196, `${up('Ker')} u`, WARM) : text(330, 236, `${up('Ker')} u`, WARM, true);
        const at = x => py((a - (x - 210) / 45) / 2), name = `x${zero}<tspan dy="-5"> + </tspan>${up('Ker')} u`;
        lab.querySelector('[data-plot=depart]').innerHTML = `<path class="ax" d="M8 150H412M210 292V8"/><path class="w" style="stroke:${WARM};stroke-width:3;stroke-dasharray:${solved ? 'none' : '7 6'}" d="${line(0)}"/>
          ${solved && a ? `<path class="curve" d="${line(a)}"/>${arrow(210, 150, px(a) - Math.sign(a) * 8, 150, '#121E35', 2.4)}${point(px(a), 150)}${back || a === 1 ? text(px(a) + 6, 138, `x${zero}`, '#121E35') : text(px(a) - 8, 174, `x${zero}`, '#121E35', true)}${back ? text(226, Math.round(at(226) + 24), name, 'var(--tone)', true) : text(right, Math.round(at(right) - 10), name, 'var(--tone)')}` : ''}${ker}
          ${solved ? '' : word(404, 34, 'aucune solution', 'text-anchor="end" font-weight="700"')}`;
        lab.querySelector('[data-plot=arrivee]').innerHTML = `<path class="ax" d="M8 150H292M150 292V8"/><path class="w" style="stroke:var(--tone);stroke-width:3" d="M${qx(-3.7)} ${qy(-3.7)}L${qx(3.7)} ${qy(3.7)}"/>${text(74, 268, `${up('Im')} u`, 'var(--tone)')}
          ${solved ? point(qx(a), qy(b)) : `<circle cx="${qx(a)}" cy="${qy(b)}" r="7" style="fill:${WARM}"/>`}${text(qx(a) + 10, qy(b) + (solved ? 20 : -10), 'a', solved ? '#121E35' : WARM)}`;
        return `a = (${fr(a)} ; ${fr(b)}) · ${solved ? a ? 'une droite parallèle' : 'le noyau' : 'aucune solution'}`;
      });
    },
