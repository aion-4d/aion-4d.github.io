// Hero timeline: the head follows the teaser video. Knots map video frames (30 fps) to the clip's time in input-frame units
// (0..3 = the four input frames, 4 = the withheld future frame), read off the teaser: each input frame's colour copy lands at the knot.
(() => {
  const v = document.getElementById('hhvid'), root = document.getElementById('hh'); if (!v || !root) return;
  const bar = root.querySelector('.hh-bar'), frs = [...root.querySelectorAll('.hh-fr')];
  const K = [[0, -0.2], [32, -0.02], [33, 0], [81, 1], [117, 2], [169, 3], [226, 4], [1e9, 4]];   // steady between frames (the grey copies land at uneven times)
  const tau = f => { for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * (f - a) / (b - a); } return 4; };
  const fit = () => root.style.setProperty('--cwp', frs[0].offsetWidth + 'px');   // the card width, for the bar's time scale
  fit(); new ResizeObserver(fit).observe(frs[0]);
  let last = -1;
  const draw = () => {
    const t = tau(v.currentTime * 30); if (Math.abs(t - last) < 1e-3) return; last = t;
    bar.style.setProperty("--t", Math.max(t, 0).toFixed(4)); bar.classList.toggle('fut', t > 3.001);
    frs.forEach((el, k) => el.classList.toggle('on', t >= k - 0.02));
  };
  const loop = () => { draw(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
