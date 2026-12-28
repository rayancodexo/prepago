    /* Stationary state (first excited state of a harmonic well, real φ): Re ψ and Im ψ take turns while |ψ|² stays the same, and the phase factor turns clockwise. */
    mpSchroStationnaire(lab) {
      const shape = x => x * Math.exp((1 - x * x) / 2), tx = x => 210 + x * 50;
      slide(lab, step => {
        const turn = -2 * Math.PI * step / 20, re = Math.cos(turn), im = Math.sin(turn), ex = 150 + 100 * re, ey = 150 - 100 * im;
        const wave = c => curve(120, p => { const x = -3.9 + 7.8 * p; return [tx(x), 106 - 68 * c * shape(x)]; });
        const density = curve(120, p => { const x = -3.9 + 7.8 * p; return [tx(x), 278 - 72 * ((re * shape(x)) ** 2 + (im * shape(x)) ** 2)]; });
        lab.querySelector('[data-plot=wave]').innerHTML = `<path class="ax" d="M12 106H408M12 278H408"/><path class="curve" style="stroke:${BLUE}" d="${wave(im)}"/><path class="curve" d="${wave(re)}"/><path d="${density}Z" style="fill:var(--tone);fill-opacity:.18;stroke:none"/><path class="curve" d="${density}"/><text class="sm" style="font-size:16px;fill:var(--tone)" x="12" y="24">partie réelle</text><text class="sm" style="font-size:16px;fill:${BLUE}" x="408" y="24" text-anchor="end">partie imaginaire</text>${word(12, 214, '|ψ|²')}${label(398, 298, 'x')}`;
        lab.querySelector('[data-plot=phase]').innerHTML = `<path class="ax" d="M20 150H284M150 280V16"/><circle cx="150" cy="150" r="100" style="fill:none;stroke:#627087;stroke-width:1.6;stroke-dasharray:5 5"/>${word(284, 172, 'Re', 'text-anchor="end"')}${word(160, 26, 'Im')}<path d="M150 150H${ex.toFixed(1)}" style="fill:none;stroke:var(--tone);stroke-width:6"/><path d="M150 150V${ey.toFixed(1)}" style="fill:none;stroke:${BLUE};stroke-width:6"/><path class="dash" d="M${ex.toFixed(1)} 150V${ey.toFixed(1)}H150"/>${arrow(150, 150, ex, ey, '#121E35', 3)}`;
        return `t = ${fr(step / 20)} T · phase ${step ? fr(-18 * step) : 0}° · densité fixe`;
      });
    },
