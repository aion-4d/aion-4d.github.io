// Carousel arrows on the visual itself, as a second way to switch clips (the pills / thumbnails stay): ‹ › on the left and right
// edges of the How it works stage, the three comparison strip videos and the 4D gallery viewer; they step through the visible
// pills in order and wrap around, by clicking the pill, so each section's own switching code runs unchanged.
// ←/→ also work once a pill / thumbnail has focus.
(() => {
  const SETS = [
    { pills: '#mqclips button', host: '.mq-stage', row: 'mqclips' },
    { pills: '#fctabs .tab', host: '#fcvid', row: 'fctabs' },
    { pills: '#tctabs .tab', host: '#tcvid', row: 'tctabs' },
    { pills: '#lgtabs .tab', host: '#lgvid', row: 'lgtabs' },
    { pills: '#scenes .scene', host: '#viewer', row: 'scenes' },
    { pills: '#nmtabs .nm-task', host: '#nmchart', row: 'nmtabs' },
  ];
  for (const S of SETS) {
    const host = document.querySelector(S.host); if (!host) continue;
    const step = (dir) => {
      const pills = [...document.querySelectorAll(S.pills)].filter(b => !b.hidden);
      if (pills.length < 2) return;
      const i = Math.max(0, pills.findIndex(b => b.classList.contains('on')));
      pills[(i + dir + pills.length) % pills.length].click();
    };
    const ov = document.createElement('div'); ov.className = 'pnav-ov';
    for (const [dir, label, sym] of [[-1, 'Previous clip', '&#8249;'], [1, 'Next clip', '&#8250;']]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pnav ' + (dir < 0 ? 'l' : 'r'); b.setAttribute('aria-label', label); b.innerHTML = sym;
      for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });   // keep orbit / scrub handlers out
      b.addEventListener('click', (e) => { e.stopPropagation(); step(dir); });
      ov.appendChild(b);
    }
    if (host.tagName === 'VIDEO') {   // strips: an overlay box laid exactly over the video, inside its .cmp
      const box = host.parentElement; box.classList.add('has-pnav'); box.style.position = 'relative'; box.appendChild(ov);
      const fit = () => Object.assign(ov.style, { left: host.offsetLeft + 'px', top: host.offsetTop + 'px', width: host.offsetWidth + 'px', height: host.offsetHeight + 'px' });
      new ResizeObserver(fit).observe(host); fit();
    } else { host.classList.add('has-pnav'); ov.classList.add('fill'); host.appendChild(ov); }
    // peek: the first time the visual is mostly in view, show its arrows for ~2 s (then hover-only), so people see it is browsable
    const peekEl = host.tagName === 'VIDEO' ? host.parentElement : host;
    let pk = 0;   // only once the visual has stayed in view for 0.5 s (not while scrolling past)
    new IntersectionObserver((es, o) => {
      clearTimeout(pk);
      if (es[0].isIntersecting) pk = setTimeout(() => { o.disconnect(); peekEl.classList.add('peek'); setTimeout(() => peekEl.classList.remove('peek'), 2200); }, 500);
    }, { threshold: 0.6 }).observe(host);
    const row = document.getElementById(S.row);
    if (row) row.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } });
  }

  // draggable timelines: the first time each bar is in view, its handle pulses three times (stops at once on first touch)
  for (const [bar, knob] of [['mqbar', '#mqtgt'], ['lsbar', '#lsmk'], ['fcbar', '#fcknob'], ['tcbar', '#tcknob'], ['lgbar', '#lgknob']]) {
    const b = document.getElementById(bar); if (!b) continue; const k = b.querySelector(knob); if (!k) continue;
    let nt = 0; new IntersectionObserver((es, o) => { clearTimeout(nt); if (es[0].isIntersecting) nt = setTimeout(() => { o.disconnect(); k.classList.add('nudge'); }, 700); }, { threshold: 1 }).observe(b);
    b.addEventListener('pointerdown', () => k.classList.remove('nudge'), { once: true });
    k.addEventListener('animationend', () => k.classList.remove('nudge'));
  }
})();
