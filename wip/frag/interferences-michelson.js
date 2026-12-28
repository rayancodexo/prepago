    /* Michelson, air plate of thickness e seen at infinity (600 nm, field of 30°): the rings, and the order p(i) whose whole values are the bright rings. */
    mpMichelsonAnneaux(lab) {
      const EDGE = Math.PI / 6, tx = i => 46 + i / EDGE * 236;
      slide(lab, value => {
        const k = Number(value), centre = k / 6, top = Math.floor(centre) + 1, ty = p => 24 + (top - p) * 32;
        const light = r => Math.cos(Math.PI * centre * Math.cos(Math.atan(r * Math.tan(EDGE)))) ** 2;
        const stops = Array.from({ length: 181 }, (_, n) => { const v = light(n / 180); return `<stop offset="${(n / 180).toFixed(4)}" stop-color="rgb(${Math.round(255 * v)},${Math.round(150 * v)},${Math.round(40 * v)})"/>`; }).join('');
        lab.querySelector('[data-plot=screen]').innerHTML = `<radialGradient id="mpMichelsonRings">${stops}</radialGradient><circle cx="210" cy="136" r="130" fill="url(#mpMichelsonRings)"/><path class="ax" d="M210 282H340M210 276V288M340 276V288"/>${word(202, 288, '0°', 'text-anchor="end"')}${word(348, 288, '30°')}`;
        const lines = [], dots = [];
        for (let m = Math.max(0, top - 7); m <= top; m += 1) {
          lines.push(`<path class="dash" d="M46 ${ty(m)}H282"/>${word(38, ty(m) + 5, m, 'text-anchor="end"')}`);
          if (k && m <= centre && m >= centre * Math.cos(EDGE)) dots.push(point(tx(Math.acos(Math.min(1, m / centre))), ty(m)));
        }
        const rings = dots.length - (k && k % 6 === 0 ? 1 : 0);
        lab.querySelector('[data-plot=order]').innerHTML = `${lines.join('')}<path class="ax" d="M46 14V262H290"/>${label(54, 18, 'p')}${word(46, 284, '0°', 'text-anchor="middle"')}${word(276, 284, '30°', 'text-anchor="middle"')}${label(160, 286, 'i')}<path class="curve" d="${curve(60, q => [tx(EDGE * q), ty(centre * Math.cos(EDGE * q))])}"/>${dots.join('')}`;
        if (!k) return 'e = 0 · contact optique · écran uniforme';
        const state = k % 6 === 0 ? ' (brillant)' : k % 6 === 3 ? ' (sombre)' : '';
        return `e = ${fr(k / 20)} µm · p au centre = ${fr(Number(centre.toFixed(2)))}${state} · ${rings} ${rings > 1 ? 'anneaux brillants' : 'anneau brillant'}`;
      });
    },
