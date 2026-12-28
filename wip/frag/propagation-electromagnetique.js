    /* Wave packet in a plasma at 1.25 times the plasma pulsation: v_phase = 5c/3 and v_group = 3c/5. In a period a crest moves by one wavelength, the envelope by 0.36. */
    mpPaquetPlasma(lab) {
      const RATIO = .36, CREST = 1.24, MIDDLE = 3.8, tx = x => 24 + x * 36, ty = s => 142 - s * 84;
      const sx = t => 46 + t * 28, sy = x => 246 - x * 21;
      slide(lab, quarters => {
        const t = quarters / 4, crest = CREST + t, middle = MIDDLE + RATIO * t, hull = x => Math.exp(-((x - middle) ** 2) / 4.5);
        const edge = sign => `<path class="dash" d="${curve(100, p => [tx(10.6 * p), ty(sign * hull(10.6 * p))])}"/>`;
        lab.querySelector('[data-plot=packet]').innerHTML = `<path class="ax" d="M24 142H410"/>${edge(1)}${edge(-1)}<path class="curve is-thin" d="${curve(420, p => { const x = 10.6 * p; return [tx(x), ty(hull(x) * Math.cos(2 * Math.PI * (x - crest)))]; })}"/><path d="M${tx(middle).toFixed(1)} 34V52" style="fill:none;stroke:var(--tone);stroke-width:4"/>${word(tx(middle), 26, 'centre du paquet', 'text-anchor="middle" font-weight="700"')}<path d="M${tx(crest).toFixed(1)} ${ty(hull(crest)).toFixed(1)}V240" style="fill:none;stroke:${BLUE};stroke-width:2"/><circle cx="${tx(crest).toFixed(1)}" cy="${ty(hull(crest)).toFixed(1)}" r="7" fill="${BLUE}"/>${word(tx(crest), 260, 'une crête', `text-anchor="middle" font-weight="700" fill="${BLUE}"`)}${label(398, 166, 'x')}`;
        const line = (from, speed, colour) => `<path d="M${sx(0)} ${sy(from).toFixed(1)}L${sx(8)} ${sy(from + 8 * speed).toFixed(1)}" style="fill:none;stroke:${colour};stroke-width:3"/>`;
        lab.querySelector('[data-plot=track]').innerHTML = `<path class="ax" d="M46 16V246H290"/>${label(18, 28, 'x')}${[4, 8].map(v => word(sx(v), 270, `${v} T`, 'text-anchor="middle"') + word(38, sy(v) + 5, `${v} λ`, 'text-anchor="end"')).join('')}<path class="dash" d="M${sx(t).toFixed(1)} 246V20"/>${line(CREST, 1, BLUE)}${line(MIDDLE, RATIO, 'var(--tone)')}${word(196, 48, 'crête', `text-anchor="end" font-weight="700" fill="${BLUE}"`)}${word(262, 154, 'centre', 'text-anchor="end" font-weight="700"')}${point(sx(t), sy(middle))}<circle cx="${sx(t).toFixed(1)}" cy="${sy(crest).toFixed(1)}" r="7" fill="${BLUE}"/>`;
        return `t = ${fr(t)} T · crête : ${fr(t)} λ · paquet : ${fr(Number((RATIO * t).toFixed(2)))} λ`;
      });
    },
