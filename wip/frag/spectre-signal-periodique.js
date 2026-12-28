    /* A square wave rebuilt from its first N lines (odd ranks): the slope of its edge is N times that of the fundamental. */
    mpSpectreSynthese(lab) {
      const tx = p => 24 + p * 372, ty = y => 150 - y * 86, lx = n => 34 + n * 8.4;
      slide(lab, count => {
        const ranks = Array.from({ length: 15 }, (_, i) => 2 * i + 1), last = 2 * count - 1;
        const sum = p => ranks.slice(0, count).reduce((total, n) => total + 4 / (Math.PI * n) * Math.sin(4 * Math.PI * n * p), 0);
        lab.querySelector('[data-plot=time]').innerHTML = `<path class="ax" d="M24 20V280M24 150H408"/>${label(4, ty(1) + 6, 'A')}${label(398, 172, 't')}<path class="v" style="stroke:${BLUE};stroke-width:1.6" d="M24 150V${ty(1)}H${tx(.25)}V${ty(-1)}H${tx(.5)}V${ty(1)}H${tx(.75)}V${ty(-1)}H${tx(1)}V150"/><path class="curve is-thin" d="${curve(900, p => [tx(p), ty(sum(p))])}"/>`;
        lab.querySelector('[data-plot=lines]').innerHTML = `<path class="ax" d="M26 30V250H294"/>${word(34, 28, 'amplitude')}${ranks.map(n => `<path class="curve" style="stroke:${n <= last ? 'var(--tone)' : '#B9C3D6'};stroke-width:7;stroke-linecap:butt" d="M${lx(n).toFixed(1)} 250V${(250 - 200 / n).toFixed(1)}"/>`).join('')}${[1, 9, 19, 29].map(n => label(lx(n) - (n > 1 ? 12 : 4), 274, `${n > 1 ? up(n) : ''}f`)).join('')}`;
        return `${count === 1 ? 'Fondamental seul' : `Rangs 1 à ${last}`} · pente du front × ${count}`;
      });
    },
