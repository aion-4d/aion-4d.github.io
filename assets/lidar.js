// Continuous-time figure (#between): two looping panels. Data: media/lidar
// (Waymo Open clip, the paper's Fig. 5 scene; return times inferred from Waymo's per-return vehicle poses).
// Two loops of the same length on one clock (they play in step). One play/pause for both (the button under the pair, or a click
// on either picture); dragging either bar's marker seeks both panels to the same moment and pauses:
//   A Raw LiDAR sweep (6.4 s), one clock (ms after the image) drives the beam, the car and the bar marker:
//     0-1.6 image time -> first return (the car drives on, the beam turns towards the camera view); 1.6-4.0 the recorded
//     returns land column by column, each at its own time, and the sweep's pink depth edges and the white RGB edges are
//     drawn in together behind the scan line (the misalignment); hold; 5.6-6.4 the clock slides back to the image time (marker and car with it) while the sweep fades, loop.
//     The inset's camera wedge and dashed car stay at the image-time pose.
//   B Aion at the image time (6.4 s), from the same picture: 0-4.0 (both markers start and stop together) the returns dissolve into Aion's dense image-time depth
//     while the pink depth edges glide towards the white ones and both fade, so it ends on the depth alone;
//     hold; 5.6-6.4 back to the start. The contour motion is illustrative (morph targets).
(() => {
  const $ = (id) => document.getElementById(id);
  const root = $('ls'); if (!root) return;
  const M = 'media/lidar/', V = '?v=23';
  const cvA = $('lscvA'), cxA = cvA.getContext('2d'), cvB = $('lscvB'), cxB = cvB.getContext('2d');
  const TMIN = -1.5, TMAX = 22, xb = (t) => (t - TMIN) / (TMAX - TMIN);
  const ease = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
  const ramp = (t, t0, d) => ease((t - t0) / d);
  const img = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = M + src + V; });
  const hex = (c) => `rgb(${parseInt(c.slice(0, 2), 16)},${parseInt(c.slice(2, 4), 16)},${parseInt(c.slice(4, 6), 16)})`;

  let J, base, dense, W, H, NG, G, GC, GT, EW, EP, tr, tmid, FK = 1, FB = 0;
  const A = { t: 0, play: true, vis: false, L: 6.4 }, B = { t: 0, play: true, vis: false, L: 6.4 };
  const LW = 1.7;                                            // contour stroke width (CSS px, before the panel-size factor)
  const inout = (x) => { x = Math.min(Math.max(x, 0), 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  // ---- panel A: the sweep ---------------------------------------------------------------------------------------------
  const CAM0 = 14, CAM1 = 50;                               // camera wedge, degrees clockwise from the heading
  function inset(ctx, cw, k, th, mv, ba) {   // th: beam heading (deg); mv: 0..1 how far the car has driven since the image; ba: beam alpha
    const narrow = cw / k < 420, bw = narrow ? cw * 0.3 : Math.min(cw * 0.3, 190 * k), bh = bw * 0.78, bx = 8 * k, by = bx;
    const cx = bx + bw * 0.4, cy = by + bh * 0.68, L = bh * 0.56;
    const rad = (deg) => Math.PI / 180 * deg, ray = (deg, len, y0 = cy) => [cx + Math.sin(rad(deg)) * len, y0 - Math.cos(rad(deg)) * len];
    const cyM = cy - mv * bh * 0.16;   // the car (and the LiDAR on it) drives forward while it fires; the camera view stays at image time
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 1 * k;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8 * k); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8 * k); ctx.clip();
    ctx.fillStyle = 'rgba(74,127,214,.16)'; ctx.strokeStyle = 'rgba(74,127,214,.6)'; ctx.lineWidth = 1.2 * k;
    ctx.beginPath(); ctx.moveTo(cx, cy); for (let g = CAM0; g <= CAM1; g += 2) ctx.lineTo(...ray(g, L)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = ba;
    for (let i = 0; i < 18; i++) { const g = th - i * 2.6; ctx.strokeStyle = `rgba(255,65,164,${0.45 * (1 - i / 18)})`; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.moveTo(cx, cyM); ctx.lineTo(...ray(g, L * 0.96, cyM)); ctx.stroke(); }
    ctx.strokeStyle = '#ff41a4'; ctx.lineWidth = 2.2 * k; ctx.beginPath(); ctx.moveTo(cx, cyM); ctx.lineTo(...ray(th, L * 0.96, cyM)); ctx.stroke(); ctx.globalAlpha = 1;
    const cwid = bh * 0.15, clen = bh * 0.31;
    if (mv > 0.02) {   // ghost: where the car was when the image was taken
      ctx.globalAlpha = Math.min(mv * 3, 1) * 0.55; ctx.setLineDash([2.5 * k, 2.5 * k]); ctx.strokeStyle = '#3b4250'; ctx.lineWidth = 1.1 * k;
      ctx.beginPath(); ctx.roundRect(cx - cwid / 2, cy - clen * 0.42, cwid, clen, cwid * 0.28); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3b4250'; ctx.lineWidth = 1.5 * k;
    ctx.beginPath(); ctx.roundRect(cx - cwid / 2, cyM - clen * 0.42, cwid, clen, cwid * 0.28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#15171c'; ctx.beginPath(); ctx.arc(cx, cyM, 4 * k, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#ff41a4'; ctx.beginPath(); ctx.arc(cx, cyM, 1.8 * k, 0, 6.2832); ctx.fill();
    if (bw / k >= 150) {   // labels only where they fit
      ctx.font = `600 ${10.5 * k}px Inter, sans-serif`; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#c2267a'; ctx.textAlign = 'left'; ctx.fillText('spinning LiDAR', bx + 8 * k, by + bh - 8 * k);
      ctx.fillStyle = '#3b6fd8'; ctx.textAlign = 'right'; ctx.fillText('camera view', bx + bw - 8 * k, by + 15 * k);
    }
    ctx.restore();
  }

  function dots(ctx, s, alpha, T) {                         // the recorded returns fired by time T (all if T is null)
    if (alpha < 0.005) return;
    const rad = 1.15 * s; ctx.globalAlpha = alpha;
    for (let i = 0; i < NG; i++) {
      if (T !== null && GT[i] > T) continue;
      const fresh = T !== null && T - GT[i] < 0.35;
      ctx.fillStyle = GC[i]; ctx.beginPath(); ctx.arc(G[2 * i] * 0.1 * s, G[2 * i + 1] * 0.1 * s, fresh ? rad * 1.9 : rad, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawA() {
    const t = A.t, cw = cvA.width, ch = cvA.height, s = cw / W, k = cw / cvA.clientWidth;
    const sc = Math.min(Math.max((t - 1.6) / 2.4, 0), 1), fade = 1 - ramp(t, 5.6, 0.8);
    const T = tr[0] + sc * (tr[1] - tr[0]), back = ramp(t, 5.6, 0.8);
    const ms = t < 1.6 ? tr[0] * t / 1.6 : T * (1 - back);   // the clock: ms after the image; slides back to the image time as the loop resets (as B's does)
    cxA.globalAlpha = 1; cxA.drawImage(base, 0, 0, cw, ch);
    if (sc > 0) dots(cxA, s, fade, sc < 1 ? T : null);
    if (sc > 0 && sc < 1) {                                  // scan line: the LiDAR firing
      const x = (T - FB) / FK * s;
      cxA.fillStyle = 'rgba(255,65,164,.16)'; cxA.fillRect(x - 7 * k, 0, 14 * k, ch);
      cxA.fillStyle = 'rgba(255,65,164,.9)'; cxA.fillRect(x - 0.8 * k, 0, 1.6 * k, ch);
    }
    if (sc > 0) {                                            // contours drawn in behind the scan line: pink sweep edges + white RGB edges
      const sw = Math.min(Math.max(cvA.clientWidth / 560, 0.75), 1.2), x0 = (tr[0] - FB) / FK * s, x1 = (T - FB) / FK * s;
      cxA.lineJoin = cxA.lineCap = 'round';
      cxA.save(); cxA.beginPath(); cxA.rect(Math.min(x0, x1) - 2 * k, 0, Math.abs(x1 - x0) + 4 * k, ch); cxA.clip();
      for (const e of EW) { const X = [], Y = []; for (let j = 0; j < e.length; j += 2) { X.push(e[j] * 0.1 * s); Y.push(e[j + 1] * 0.1 * s); } stroke(cxA, X, Y, '#ffffff', k, LW * sw, fade); }
      for (const e of EP) { const X = [], Y = []; for (let j = 0; j < e.length; j += 4) { X.push(e[j] * 0.1 * s); Y.push(e[j + 1] * 0.1 * s); } stroke(cxA, X, Y, '#ff41a4', k, LW * sw, fade); }
      cxA.restore(); cxA.globalAlpha = 1;
    }
    inset(cxA, cw, k, CAM0 + (Math.max(t < 1.6 ? ms : T, 0) - tr[0]) * (CAM1 - CAM0) / (tr[1] - tr[0]), ms / tr[1], ramp(t, 0, 0.4) * fade);   // beam fades rather than spinning backwards
    const sp = $('lsspan'), mk = $('lsmk');   // bar: marker = the clock (always shown); the span grows with the firing, shrinks as it slides back
    const lo = xb(tr[0]), hi = xb(ms);
    sp.style.left = (lo * 100) + '%'; sp.style.width = (Math.max(hi - lo, 0) * 100) + '%'; sp.style.opacity = sc > 0 && ms > tr[0] ? 1 : 0;
    mk.style.left = (hi * 100) + '%'; mk.style.opacity = 1;
  }

  // ---- panel B: raw sweep -> Aion at the image time -----------------------------------------------------------------
  function curve(ctx, X, Y) {                               // quadratic through the midpoints: a smooth stroke
    const m = X.length; ctx.beginPath(); ctx.moveTo(X[0], Y[0]);
    for (let i = 1; i < m - 1; i++) ctx.quadraticCurveTo(X[i], Y[i], (X[i] + X[i + 1]) / 2, (Y[i] + Y[i + 1]) / 2);
    ctx.lineTo(X[m - 1], Y[m - 1]); ctx.stroke();
  }
  function stroke(ctx, X, Y, col, k, w, al, halo = 1) {
    if (al < 0.005) return;
    if (halo > 0.005) { ctx.globalAlpha = al * 0.85 * halo; ctx.strokeStyle = '#15171c'; ctx.lineWidth = (w + 1.2) * k; curve(ctx, X, Y); }
    ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w * k; curve(ctx, X, Y);
  }

  function drawB() {
    const t = B.t, cw = cvB.width, ch = cvB.height, s = cw / W, k = cw / cvB.clientWidth;
    const sw = Math.min(Math.max(cvB.clientWidth / 560, 0.75), 1.2);
    const back = ramp(t, 5.6, 0.8);                         // loop: cross back to the start
    const m = back > 0 ? 0 : inout(t / 4.0);                // the depth goes from the sweep to Aion's over 0-4.0 (A's marker runs over the same span), its edges gliding with it
    const dn = back > 0 ? 1 - back : m, wf = (1 - back) * ramp(t, 1.2, 2.2);   // the lines fade as they align: depth alone at the end
    cxB.globalAlpha = 1; cxB.drawImage(base, 0, 0, cw, ch);
    if (dn > 0.005) { cxB.globalAlpha = dn; cxB.drawImage(dense, 0, 0, cw, ch); cxB.globalAlpha = 1; }
    dots(cxB, s, 1 - dn, null);
    cxB.lineJoin = cxB.lineCap = 'round';
    const wa = 1 - wf;
    for (const e of EW) {
      const X = [], Y = []; for (let j = 0; j < e.length; j += 2) { X.push(e[j] * 0.1 * s); Y.push(e[j + 1] * 0.1 * s); }
      stroke(cxB, X, Y, '#ffffff', k, LW * sw, wa);
    }
    for (const e of EP) {
      const X = [], Y = [];
      for (let j = 0; j < e.length; j += 4) { X.push((e[j] + (e[j + 2] - e[j]) * m) * 0.1 * s); Y.push((e[j + 1] + (e[j + 3] - e[j + 1]) * m) * 0.1 * s); }
      stroke(cxB, X, Y, '#ff41a4', k, LW * sw, wa);
    }
    cxB.globalAlpha = 1;
    const q = back > 0 ? 1 - back : m, sp = $('lsspanB'), mk = $('lsmkB');   // bar: return times -> image time
    const lo = xb((1 - q) * tr[0]), hi = xb((1 - q) * tr[1]), x = xb((1 - q) * tmid);
    sp.style.left = (lo * 100) + '%'; sp.style.width = (Math.max(hi - lo, 0) * 100) + '%'; sp.style.opacity = q < 0.99 ? 1 : 0;
    mk.style.left = (x * 100) + '%'; mk.classList.toggle('at', q > 0.99);
  }

  // ---- shared: sizing, loop, interaction ----------------------------------------------------------------------------
  function size(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (w) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  }
  function bars() {                                        // return-time density inside both bars; ticks
    const dpr = Math.min(window.devicePixelRatio || 1, 2), nb = 60, cnt = new Array(nb).fill(0);
    for (const t of J.gt_t) { const b = Math.floor(xb(t) * nb); if (b >= 0 && b < nb) cnt[b]++; }
    const mx = Math.max(...cnt);
    for (const sfx of ['', 'B']) {
      const hist = $('lshist' + sfx); hist.width = Math.round(hist.clientWidth * dpr); hist.height = Math.round(hist.clientHeight * dpr);
      const hc = hist.getContext('2d'), w = hist.width, h = hist.height; hc.clearRect(0, 0, w, h);
      for (let b = 0; b < nb; b++) if (cnt[b]) { hc.fillStyle = `rgba(255,65,164,${0.12 + 0.3 * cnt[b] / mx})`; hc.fillRect(b * w / nb, 0, w / nb + 0.5, h); }
      $('lst0' + sfx).style.left = (xb(0) * 100) + '%'; $('lsimg' + sfx).style.left = (xb(0) * 100) + '%';
      const t1 = $('lst1' + sfx); t1.style.left = (xb((tr[0] + tr[1]) / 2) * 100) + '%'; t1.style.transform = 'translateX(-50%)';   // centred under the span
      t1.textContent = `LiDAR\u2009·\u2009${Math.round(tr[0])}–${Math.round(tr[1])}\u202Fms`;   // thin spaces round the dot, narrow no-break before ms
    }
  }
  function resize() {
    size(cvA); size(cvB);
    if (!J) return;
    bars(); drawA(); drawB();
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min((now - (last || now)) / 1000, 0.1); last = now;
    if (J) {
      if ((A.vis || B.vis) && A.play) {                   // one clock: the panels loop in step (their markers move in mirror)
        A.t = B.t = (A.t + dt) % A.L;
        if (A.vis) drawA(); if (B.vis) drawB();
      }
    }
    requestAnimationFrame(frame);
  }

  Promise.all([fetch(M + 'lidar.json' + V).then(r => r.json()), img('base.jpg'), img('dense.jpg')]).then(([j, b, dn]) => {
    J = j; base = b; dense = dn; W = j.w; H = j.h;
    NG = j.gt_col.length; G = Int32Array.from(j.gt); GC = j.gt_col.map(hex); GT = Float32Array.from(j.gt_t);
    EW = j.edges_w; EP = j.edges_p; tr = j.t_range; tmid = j.gt_t.reduce((a, v) => a + v, 0) / NG;
    { let n = 0, su = 0, st = 0, suu = 0, sut = 0;   // scan line: least-squares t = FK*u + FB over the recorded returns
      for (let i = 0; i < NG; i++) { const u = G[2 * i] * 0.1, t = GT[i]; n++; su += u; st += t; suu += u * u; sut += u * t; }
      FK = (n * sut - su * st) / (n * suu - su * su); FB = (st - FK * su) / n; }
    resize();
  });
  new ResizeObserver(resize).observe(cvA);
  const io = new IntersectionObserver((es) => es.forEach(e => { (e.target === cvA ? A : B).vis = e.isIntersecting; }), { rootMargin: '100px' });
  io.observe(cvA); io.observe(cvB);
  // controls. A's marker is its clock (ms after the image); B's slides from the returns' mean time to the image time. Each bar maps the
  // pointer back through its own marker formula to the shared loop time (0-4.0 s, the part where the markers move), so the grabbed
  // marker follows the pointer and the other panel shows the same moment.
  const btn = $('lsplay');
  const setPlay = (on) => { A.play = B.play = on; if (btn) btn.ariaLabel = on ? 'Pause' : 'Play'; };
  const seek = (t) => { A.t = B.t = Math.min(Math.max(t, 0), 4.0); drawA(); drawB(); };
  const tA = (ms) => ms <= 0 ? 0 : ms <= tr[0] ? 1.6 * ms / tr[0] : 1.6 + 2.4 * Math.min((ms - tr[0]) / (tr[1] - tr[0]), 1);   // inverse of drawA's clock
  const unio = (q) => q < 0.5 ? Math.cbrt(q / 4) : 1 - Math.cbrt(2 * (1 - q)) / 2;                                       // inverse of inout
  const tB = (ms) => 4.0 * unio(Math.min(Math.max(1 - ms / tmid, 0), 1));                                              // inverse of drawB's marker
  for (const [bar, inv] of [[$('lsbar'), tA], [$('lsbarB'), tB]]) {
    const at = (e) => { const r = bar.getBoundingClientRect(); return inv(TMIN + (e.clientX - r.left) / r.width * (TMAX - TMIN)); };
    bar.addEventListener('pointerdown', (e) => { if (!J) return; e.preventDefault(); bar.setPointerCapture(e.pointerId); bar.classList.add('drag'); setPlay(false); seek(at(e)); });
    bar.addEventListener('pointermove', (e) => { if (J && bar.hasPointerCapture(e.pointerId)) seek(at(e)); });
    for (const ev of ['pointerup', 'pointercancel']) bar.addEventListener(ev, () => bar.classList.remove('drag'));
    bar.addEventListener('keydown', (e) => {
      if (!J) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setPlay(!A.play); return; }
      const k = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key]; if (k == null) return;
      e.preventDefault(); setPlay(false); seek(Math.min(A.t, 4.0) + k);
    });
  }
  btn?.addEventListener('click', () => setPlay(!A.play));
  for (const cv of [cvA, cvB]) cv.addEventListener('click', () => setPlay(!A.play));

  window.lsState = () => ({ A: { ...A }, B: { ...B } });
  window.lsSeek = (ta, tb) => { setPlay(false); if (ta != null) { A.t = ta; drawA(); } if (tb != null) { B.t = tb; drawB(); } };
  requestAnimationFrame(frame);
})();
