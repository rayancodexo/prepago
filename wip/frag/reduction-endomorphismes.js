    /* u - 2 id in a basis cut into a nilpotent 4×4 block and an invertible 2×2 block: its powers, next to the growth of dim Ker (u - 2 id)^k. */
    mpReducNoyaux(lab) {
      const BASE = [[0, 1, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1]], LAST = 5;
      const times = (a, b) => a.map(row => row.map((_, j) => row.reduce((sum, value, i) => sum + value * b[i][j], 0)));
      const powers = [BASE.map((row, i) => row.map((_, j) => i === j ? 1 : 0))];
      while (powers.length <= LAST) powers.push(times(powers[powers.length - 1], BASE));
      /* 6 minus the rank, by elimination. */
      const kernel = source => {
        const m = source.map(row => [...row]);
        let rank = 0;
        for (let j = 0; j < 6; j++) {
          const p = m.findIndex((row, i) => i >= rank && Math.abs(row[j]) > 1e-9);
          if (p < 0) continue;
          [m[p], m[rank]] = [m[rank], m[p]];
          for (let i = rank + 1; i < 6; i++) { const f = m[i][j] / m[rank][j]; m[i] = m[i].map((value, c) => value - f * m[rank][c]); }
          rank++;
        }
        return 6 - rank;
      };
      const dims = powers.map(kernel), full = dims[LAST], bx = k => 58 + k * 58, by = d => 252 - d * 46;
      const says = ['noyau nul', 'le sous-espace propre', 'le noyau grandit', 'tout le sous-espace caractéristique', 'plus rien ne bouge', 'plus rien ne bouge'];
      slide(lab, k => {
        lab.querySelector('[data-plot=stairs]').innerHTML = `<path class="ax" d="M36 252H412M36 252V24"/><path class="dash" style="stroke:${WARM}" d="M36 ${by(full)}H412"/>
          <g style="fill:${WARM}">${word(44, by(full) - 28, 'multiplicité de 2 dans χ : 4')}</g>
          ${dims.map((real, i) => [i <= k ? real : 0, i]).map(([d, i]) => `<rect x="${bx(i) - 20}" y="${by(d)}" width="40" height="${252 - by(d)}" style="fill:var(--tone);fill-opacity:${i === k ? .75 : .3}"/><text x="${bx(i)}" y="${by(d) - 7}" font-size="19" text-anchor="middle" style="fill:${i <= k ? 'var(--tone)' : '#7F8DA6'};font-weight:${i === k ? 800 : 400}">${i <= k ? d : '?'}</text>${word(bx(i), 274, i, 'text-anchor="middle"')}`).join('')}${label(398, 274, 'k')}`;
        const cells = powers[k].map((row, i) => row.map((value, j) => {
          const first = i < 4 && j < 4, second = i > 3 && j > 3;
          return first || second ? `<text x="${50 + j * 40}" y="${57 + i * 40}" font-size="${value ? 21 : 17}" text-anchor="middle" style="fill:${value ? first ? 'var(--tone)' : WARM : '#7F8DA6'};font-weight:${value ? 800 : 400}">${value}</text>` : '';
        }).join('')).join('');
        lab.querySelector('[data-plot=matrix]').innerHTML = `<rect x="30" y="30" width="160" height="160" style="fill:var(--tone);fill-opacity:.13"/><rect x="190" y="190" width="80" height="80" style="fill:${WARM};fill-opacity:.13"/>
          ${cells}<text x="230" y="120" font-size="30" text-anchor="middle">0</text><text x="110" y="240" font-size="30" text-anchor="middle">0</text>
          <path class="w" d="M34 22H20V278H34M266 22H280V278H266"/>`;
        return `k = ${k} · dimension ${dims[k]} : ${says[k]}`;
      });
    },
