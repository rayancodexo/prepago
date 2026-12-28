    /* Leibniz formula on one 3 × 3 matrix: each permutation picks one entry per column (row σ(j) in column j). The six signed terms add up to det = 42. */
    mpDetLeibniz(lab) {
      const A = [[2, 1, 3], [4, 5, 1], [1, 2, 6]], ALL = [[[0, 1, 2], 'id'], [[1, 0, 2], '(1 2)'], [[2, 1, 0], '(1 3)'], [[0, 2, 1], '(2 3)'], [[1, 2, 0], '(1 2 3)'], [[2, 0, 1], '(1 3 2)']];
      const sign = k => k > 0 && k < 4 ? -1 : 1, value = k => sign(k) * ALL[k][0].reduce((product, row, j) => product * A[row][j], 1);
      const signed = v => `${v < 0 ? '−' : '+'}${Math.abs(v)}`, mid = 'text-anchor="middle"';
      const NODES = [[150, 62], [234, 208], [66, 208]];
      slide(lab, k => {
        const [rows, name] = ALL[k], colour = sign(k) < 0 ? WARM : 'var(--tone)', cx = j => 134 + j * 76, cy = i => 62 + i * 58;
        let total = 0;
        for (let i = 0; i <= k; i++) total += value(i);
        const cells = A.map((line, i) => line.map((a, j) => {
          const on = rows[j] === i;
          return `${on ? `<rect x="${cx(j) - 27}" y="${cy(i) - 23}" width="54" height="46" rx="9" style="fill:${colour};fill-opacity:.2;stroke:${colour};stroke-width:2"/>` : ''}<text x="${cx(j)}" y="${cy(i) + 8}" font-size="23" ${mid} style="font-weight:${on ? 800 : 500}">${a}</text>`;
        }).join('')).join('');
        lab.querySelector('[data-plot=mat]').innerHTML = `${[0, 1, 2].map(j => word(cx(j), 26, `j = ${j + 1}`, mid)).join('')}${[0, 1, 2].map(i => word(44, cy(i) + 6, `i = ${i + 1}`, mid)).join('')}<path class="w" d="M88 36V206M332 36V206"/>${cells}
          <text x="210" y="246" font-size="19" ${mid} style="fill:${colour};font-weight:700">${sign(k) < 0 ? '−' : '+'} ${rows.map((row, j) => A[row][j]).join(' × ')} = ${signed(value(k))}</text>
          <text x="210" y="280" font-size="19" ${mid} style="font-weight:700">${k === 5 ? `total : det = ${total}` : `somme jusqu’ici : ${total}`}</text>`;
        const link = (a, b) => { // an arc from a node to its image, stopped at the discs
          const [x1, y1] = NODES[a], [x2, y2] = NODES[b], length = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2 + (y2 - y1) / length * 34, my = (y1 + y2) / 2 - (x2 - x1) / length * 34;
          const stop = (x, y) => { const d = Math.hypot(mx - x, my - y); return [x + (mx - x) * 25 / d, y + (my - y) * 25 / d]; }, [sx, sy] = stop(x1, y1), [ex, ey] = stop(x2, y2);
          return `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:3"/><path d="M-6 9L0 0L6 9" transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${(Math.atan2(ex - mx, my - ey) * 180 / Math.PI).toFixed(1)})" style="fill:none;stroke:${colour};stroke-width:3"/>`;
        };
        const nodes = NODES.map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="21" style="fill:#fff;stroke:${rows[j] === j ? '#55637A' : colour};stroke-width:2.4"/><text x="${x}" y="${y + 8}" font-size="22" ${mid}>${j + 1}</text>`).join('');
        lab.querySelector('[data-plot=cyc]').innerHTML = `${rows.map((row, j) => row === j ? '' : link(j, row)).join('')}${nodes}${rows.map((row, j) => row === j ? word(NODES[j][0], NODES[j][1] + (j ? 42 : -30), 'fixe', mid) : '').join('')}${word(150, 286, k === 0 ? 'rien ne bouge' : k < 4 ? 'une transposition' : 'cycle de longueur 3', mid)}`;
        return `σ = ${name} · ε = ${sign(k) < 0 ? '−1' : '+1'} · terme ${signed(value(k))}`;
      });
    },
