    /* Multiplication by a modulo 15: every x between 0 and 14 is sent to the remainder of ax. All remainders are reached, 1 included, exactly when a and 15 are coprime. */
    mpArithInverse(lab) {
      const N = 15, gcd = (a, b) => b ? gcd(b, a % b) : a, all = Array.from({ length: N }, (_, x) => x);
      const tx = x => 32 + x * 26, TOP = 62, BOTTOM = 238;
      slide(lab, a => {
        const d = gcd(a, N), inverse = all.find(x => a * x % N === 1), hit = r => r % d === 0;
        const line = (x, style) => `<path d="M${tx(x)} ${TOP}L${tx(a * x % N)} ${BOTTOM}" style="fill:none;${style}"/>`;
        const dot = (x, y, on, warm) => `<circle cx="${tx(x)}" cy="${y}" r="6" style="fill:${warm ? WARM : on ? 'var(--tone)' : '#fff'};stroke:${warm ? WARM : on ? 'var(--tone)' : '#7F8DA6'};stroke-width:2"/>`;
        const name = (x, y, warm) => word(tx(x), y, x, `text-anchor="middle"${warm ? ` font-weight="700" fill="${WARM}"` : ''}`);
        lab.querySelector('[data-plot=map]').innerHTML = word(22, 20, 'x') + word(22, 290, `reste de ${a} × x par 15`)
          + all.filter(x => x !== inverse).map(x => line(x, 'stroke:var(--tone);stroke-width:1.8;opacity:.6')).join('') + (inverse ? line(inverse, `stroke:${WARM};stroke-width:4`) : '')
          + all.map(x => dot(x, TOP, true, x === inverse) + name(x, 46, x === inverse) + dot(x, BOTTOM, hit(x), inverse && x === 1) + name(x, 264, inverse && x === 1)).join('');
        const cells = all.map(r => {
          const x = 18 + r % 5 * 54, y = 40 + Math.floor(r / 5) * 40, warm = inverse && r === 1, on = hit(r);
          return `<rect x="${x}" y="${y}" width="48" height="34" rx="8" style="fill:${warm ? WARM : on ? 'var(--tone)' : '#fff'};stroke:${warm ? WARM : on ? 'var(--tone)' : '#B9C3D6'};stroke-width:1.5"/><text class="sm" style="font-size:17px;fill:${on ? '#fff' : '#627087'}" x="${x + 24}" y="${y + 23}" text-anchor="middle">${r}</text>`;
        }).join('');
        const says = inverse ? [`${a} × ${inverse} = ${a * inverse}`, `${a * inverse} = 15 × ${(a * inverse - 1) / N} + 1`, `${inverse} est l’inverse de ${a}`] : [`que des multiples de ${d}`, 'le reste 1 est impossible', `${a} n’a pas d’inverse`];
        lab.querySelector('[data-plot=rests]').innerHTML = word(18, 24, `restes atteints : ${N / d} sur 15`) + cells
          + says.map((text, i) => word(18, 194 + i * 30, text, i === 2 ? `font-weight="700"${inverse ? ` fill="${WARM}"` : ''}` : '')).join('');
        return `${a} ∧ 15 = ${d} · ${inverse ? `inverse : ${inverse}` : 'pas d’inverse'}`;
      });
    },
