    /* One-dimensional cavity (L = 15 cm, f1 = 1 GHz): E is forced to zero on the left metal; it also vanishes on the right one only for n × f1. */
    mpCaviteModes(lab) {
      const tx = p => 50 + 320 * p, ty = v => 136 - 92 * v, sx = f => 36 + f * 54, sy = v => 136 - 92 * v;
      slide(lab, tenths => {
        const f = tenths / 10, whole = tenths % 10 === 0, edge = whole ? 0 : Math.sin(Math.PI * f), colour = whole ? BLUE : WARM;
        const dot = (x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${colour}" stroke="#fff" stroke-width="2"/>`;
        const wave = sign => curve(200, p => [tx(p), ty(sign * Math.sin(Math.PI * f * p))]);
        const nodes = Array.from({ length: Math.floor(f) + 1 }, (_, k) => k / f).filter(p => p < .999).map(p => `<circle cx="${tx(p).toFixed(1)}" cy="136" r="5" fill="#121E35"/>`).join('');
        lab.querySelector('[data-plot=wave]').innerHTML = `<rect x="22" y="30" width="28" height="212" fill="#D5DCE7"/><rect x="370" y="30" width="28" height="212" fill="#D5DCE7"/><path class="ax" d="M50 136H370"/><path class="dash" d="${wave(-1)}"/><path class="curve" d="${wave(1)}"/><path class="w" d="M50 30V242M370 30V242"/>${nodes}${dot(370, ty(edge), 8)}${word(50, 266, 'x = 0', 'text-anchor="middle"')}${word(370, 266, 'x = L', 'text-anchor="middle"')}${word(210, 290, whole ? 'E est nul sur les deux métaux' : 'E n’est pas nul à droite : impossible', 'text-anchor="middle"')}`;
        lab.querySelector('[data-plot=edge]').innerHTML = `<path class="ax" d="M36 242V30M36 136H292"/><path class="curve" d="${curve(200, p => [sx(4.6 * p), sy(Math.sin(Math.PI * 4.6 * p))])}"/>${[1, 2, 3, 4].map(n => `<circle cx="${sx(n)}" cy="136" r="5" fill="${BLUE}"/>${word(sx(n), 266, String(n), 'text-anchor="middle"')}<path class="dash" d="M${sx(n)} 144V248"/>`).join('')}${dot(sx(f), sy(edge), 8)}${word(292, 290, 'f en GHz', 'text-anchor="end"')}${word(46, 28, 'E en x = L')}`;
        return `f = ${fr(f)} GHz · ${whole ? `mode ${f} : L = ${f} × λ/2` : 'interdit entre deux métaux'}`;
      });
    },
