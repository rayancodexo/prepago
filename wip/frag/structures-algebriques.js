    /* The morphism z → z^k on the twelfth roots of unity: its kernel, the points with the same image as ω, and its image. */
    mpNoyauRacines(lab) {
      const N = 12, gcd = (a, b) => b ? gcd(b, a % b) : a, all = Array.from({ length: N }, (_, x) => x);
      const at = (cx, x, r) => [cx + r * Math.cos(2 * Math.PI * x / N), 150 - r * Math.sin(2 * Math.PI * x / N)];
      const hollow = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" style="fill:#fff;stroke:#7F8DA6;stroke-width:2"/>`;
      const diamond = (x, y) => `<path d="M0 -10L10 0L0 10L-10 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" fill="${WARM}"/>`;
      const full = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#121E35"/>`;
      const names = cx => all.map(x => {
        const [a, b] = at(cx, x, 130), power = x > 1 ? `<tspan font-size="70%" dy="-6">${up(x)}</tspan>` : '';
        return `<text class="it" x="${a.toFixed(1)}" y="${(b + 6).toFixed(1)}" font-size="18" text-anchor="middle">${x ? `ω${power}` : up(1)}</text>`;
      }).join('');
      const draw = (cx, mark) => `<circle class="ax" cx="${cx}" cy="150" r="104" style="fill:none"/>${all.map(x => mark(x)(...at(cx, x, 104))).join('')}${names(cx)}`;
      slide(lab, k => {
        const d = gcd(N, k);
        lab.querySelector('[data-plot=from]').innerHTML = draw(210, x => x * k % N === 0 ? point : (x - 1) * k % N === 0 ? diamond : hollow);
        lab.querySelector('[data-plot=to]').innerHTML = draw(150, x => x === 0 ? point : x === k % N ? diamond : x % d === 0 ? full : hollow);
        return `k = ${k} · noyau : ${d} · image : ${N / d}${d === 1 ? ' · injectif' : ''}`;
      });
    },
