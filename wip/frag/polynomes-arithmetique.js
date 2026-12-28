    /* A = (X+1)(X−1)²(X−2) stays, B = (X−t)²(X−t−1) slides: the roots they share, with the smallest multiplicity, make the gcd. */
    mpPolyPgcd(lab) {
      const ROOTS = [-3, -2, -1, 0, 1, 2, 3, 4], A = r => ({ [-1]: 1, 1: 2, 2: 1 })[r] || 0;
      const tx = x => 210 + (x - .5) * 48, ty = y => 136 - y * 22, factor = (r, m) => `${r ? `(X ${r < 0 ? '+' : '−'} ${Math.abs(r)})` : 'X'}${m > 1 ? '²' : ''}`;
      slide(lab, t => {
        const B = r => r === t ? 2 : r === t + 1 ? 1 : 0, both = r => Math.min(A(r), B(r)), shared = ROOTS.filter(both);
        const degree = shared.reduce((sum, r) => sum + both(r), 0);
        const line = (f, colour) => `<path class="curve" clip-path="url(#mpPolyPgcdClip)" style="stroke:${colour}" d="${curve(420, p => { const x = -3.6 + p * 8.2; return [tx(x), Math.max(-900, Math.min(1200, ty(f(x))))]; })}"/>`;
        lab.querySelector('[data-plot=curves]').innerHTML = `<defs><clipPath id="mpPolyPgcdClip"><rect x="8" y="8" width="404" height="252"/></clipPath></defs><path class="ax" d="M8 136H412"/>
          ${shared.map(r => `<path class="dash" d="M${tx(r)} 136V264"/>`).join('')}${line(x => (x + 1) * (x - 1) ** 2 * (x - 2), 'var(--tone)')}${line(x => (x - t) ** 2 * (x - t - 1), WARM)}
          ${shared.map(r => `<circle cx="${tx(r)}" cy="136" r="9" style="fill:#fff;stroke:#121E35;stroke-width:3"/>`).join('')}${ROOTS.map(r => word(tx(r), 284, fr(r), `text-anchor="middle"${both(r) ? ' font-weight="700"' : ''}`)).join('')}`;
        const cx = r => 24 + (r + 3) * 36, box = (x, floor, colour, full) => `<rect x="${x}" y="${246 - floor * 62}" width="15" height="58" rx="4" style="fill:${full ? colour : '#fff'};stroke:${colour};stroke-width:2"/>`;
        const pile = (r, count, x, colour) => Array.from({ length: count }, (_, i) => box(x, i + 1, colour, i < both(r))).join('');
        lab.querySelector('[data-plot=piles]').innerHTML = `${word(150, 34, `pgcd : degré ${degree}`, 'text-anchor="middle"')}${word(150, 62, `ppcm : degré ${7 - degree}`, 'text-anchor="middle"')}<path class="ax" d="M6 246H294"/>
          ${ROOTS.map(r => pile(r, A(r), cx(r) - 17, 'var(--tone)') + pile(r, B(r), cx(r) + 2, WARM) + word(cx(r), 270, fr(r), `text-anchor="middle"${both(r) ? ' font-weight="700"' : ''}`)).join('')}`;
        const names = shared.map(r => factor(r, both(r))).join('');
        return `t = ${fr(t)} · pgcd = ${shared.length === 1 && degree === 1 ? names.replace(/[()]/g, '') : names || '1'}`;
      });
    },
