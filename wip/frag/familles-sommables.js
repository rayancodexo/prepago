    /* p positive terms, then q negative ones: (-1)^n/(n+1) tends to ln 2 + ln(p/q)/2, but the summable (-1)^n/(n+1)^2 always tends to π²/12. */
    mpFamillesOrdre(lab) {
      const COUNT = 160, ty = y => 224 - y * 88, three = value => fr(Math.round(value * 1000) / 1000 || 0);
      const sums = (p, q, power) => {
        const out = []; let total = 0, odd = 1, even = 2;
        while (out.length < COUNT) {
          for (let i = 0; i < p; i++, odd += 2) out.push(total += 1 / odd ** power);
          for (let i = 0; i < q; i++, even += 2) out.push(total -= 1 / even ** power);
        }
        return out.slice(0, COUNT);
      };
      const draw = (name, width, p, q, power, usual, limit) => {
        const s = sums(p, q, power), tx = i => 40 + i * (width - 60) / (COUNT - 1), moved = Math.abs(limit - usual) > .01;
        lab.querySelector(`[data-plot=${name}]`).innerHTML = `<path class="ax" d="M40 286V14M40 ${ty(0)}H${width - 6}"/>${[0, 1, 2].map(v => word(30, ty(v) + 6, v, 'text-anchor="end"')).join('')}<path class="dash" d="M40 ${ty(usual).toFixed(1)}H${width - 14}"/>${moved ? `<path class="dash" style="stroke:${WARM};stroke-width:2.4" d="M40 ${ty(limit).toFixed(1)}H${width - 14}"/>` : ''}<path class="curve is-thin" style="stroke-width:2" d="${curve(COUNT - 1, u => { const i = Math.round(u * (COUNT - 1)); return [tx(i), ty(s[i])]; })}"/>${point(tx(0), ty(s[0]))}${word(width - 14, 28, power === 1 ? 'pas sommable' : 'sommable', 'text-anchor="end"')}`;
      };
      slide(lab, value => {
        const p = value > 0 ? value + 1 : 1, q = value < 0 ? 1 - value : 1, limit = Math.log(2) + Math.log(p / q) / 2, fixed = Math.PI ** 2 / 12;
        draw('left', 420, p, q, 1, Math.log(2), limit);
        draw('right', 300, p, q, 2, fixed, fixed);
        return `${p} plus, ${q} moins · à gauche → ${three(limit)} · à droite → ${three(fixed)}`;
      });
    },
