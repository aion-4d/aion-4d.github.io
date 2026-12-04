// Results (#numbers): one bar chart per task, shown one task at a time from the paper's camera-ready tables (c4rt-paper origin/HEAD dfdd716:
// tables/tracking, geometry, forecasting, long_horizon_tracking; Boreas LiDAR numbers from Sec. 4 / Supp.). Each bar is a method's mean
// over the benchmarks of that table (named under the card); hover a bar for the per-benchmark values. Aion blue, baselines grey,
// best first. D4RT (aligned 3D tracking only) is its author-reported numbers on the first 48 frames of each video, marked † (the paper greys them, unranked).
(() => {
  const root = document.getElementById('numbers'); if (!root) return;
  const AION = 'Aion';
  // panel: title, metric, up (higher is better), unit, rows: [dataset, {method: value}] for 'aligned' and 'metric'
  const CT3D = 'CoTracker3 + DA3', CT3W = 'CoTracker3 + VGGT-Ω', TED = 'TrackEverything + DA3', TEW = 'TrackEverything + VGGT-Ω';
  const trk = (a, b, c, d, e, f, g, h, i) => ({ 'D4RT†': a, [CT3D]: b, [CT3W]: c, [TED]: d, [TEW]: e, SpatialTrackerV2: f, '4RC': g, Point4D: h, [AION]: i });
  const geo = (a, b, c, d, e, f, g, h, i) => ({ 'π³': a, 'DA3': b, 'VGGT-Ω': c, SpatialTrackerV2: d, Any4D: e, 'V-DPM': f, '4RC': g, Point4D: h, [AION]: i });
  const P = [
    { t: '3D tracking', m: '3D-AJ', up: true, u: '', src: { aligned: 'TAPVid-3D, full-length videos · † author-reported on the first 48 frames of each video (no public code)', metric: 'TAPVid-3D, full-length videos' }, rows: {
      aligned: [['Aria Digital Twin', trk(24.0, 22.8, 28.6, 23.2, 26.4, 23.4, 18.0, 13.7, 42.3)],
                ['DriveTrack', trk(25.7, 10.2, 12.7, 10.0, 10.5, 5.3, 16.1, 1.3, 20.9)],
                ['Panoptic Studio', trk(13.8, 3.2, 2.0, 3.2, 1.9, 7.2, 3.6, 2.6, 15.7)]],
      metric: [['Aria Digital Twin', { [CT3D]: 9.1, [TED]: 8.7, [AION]: 45.1 }],
               ['DriveTrack', { [CT3D]: 4.0, [TED]: 3.9, [AION]: 11.5 }],
               ['Panoptic Studio', { [CT3D]: 0.7, [TED]: 0.7, [AION]: 5.9 }]] } },
    { t: 'Video depth', m: 'AbsRel', up: false, u: '', rows: {
      aligned: [['Sintel', geo(.205, .208, .194, .135, .234, .209, .260, .182, .128)],
                ['Bonn', geo(.037, .042, .109, .034, .045, .042, .041, .055, .030)],
                ['TUM-dynamics', geo(.048, .099, .143, .066, .104, .073, .083, .113, .060)],
                ['PD4D', geo(.037, .060, .046, .057, .086, .084, .061, .076, .035)]],
      metric: [['Sintel', null],
               ['Bonn', { 'DA3': .112, Any4D: .434, [AION]: .061 }],
               ['TUM-dynamics', { 'DA3': .119, Any4D: .411, [AION]: .080 }],
               ['PD4D', { 'DA3': .149, Any4D: .355, [AION]: .042 }]] } },
    { t: 'Camera pose', m: 'ATE', up: false, u: ' m', rows: {
      aligned: [['Sintel', geo(.074, .135, .084, .118, .210, .137, .136, .165, .036)],
                ['Bonn', geo(.011, .010, .009, .010, .030, .021, .009, .019, .008)],
                ['TUM-dynamics', geo(.014, .016, .011, .012, .030, .024, .011, .069, .008)],
                ['PD4D', geo(.047, .034, .026, .153, .223, .164, .067, .367, .025)]],
      metric: [['Sintel', null],
               ['Bonn', { 'DA3': .011, Any4D: .055, [AION]: .010 }],
               ['TUM-dynamics', { 'DA3': .032, Any4D: .074, [AION]: .013 }],
               ['PD4D', { 'DA3': .786, Any4D: 1.783, [AION]: .078 }]] } },
    { t: '3D track forecasting', m: 'ADE', up: false, u: ' cm', note: 'metric', badge: 'Metric', src: 'TAPVid-3D-Future, 1.5 s', rows: { all: [
      ['Aria Digital Twin', { 'Constant velocity': 38.7, 'Video gen. + tracking': 38.9, MolmoMotion: 34.4, MotionForesight: 37.8, [AION]: 26.9 }],
      ['DriveTrack', { 'Constant velocity': 458.4, 'Video gen. + tracking': 416.9, MolmoMotion: 552.2, MotionForesight: 501.6, [AION]: 341.2 }],
      ['Panoptic Studio', { 'Constant velocity': 86.5, 'Video gen. + tracking': 78.9, MolmoMotion: 86.9, MotionForesight: 80.2, [AION]: 34.5 }]] } },
    { t: 'Long-video tracking', m: '3D-AJ', up: true, u: '', note: 'aligned: one median scale per sequence', badge: 'Aligned', src: 'PointOdyssey, 1,149–4,325 frames; also fastest (13.3 vs ≤ 7.9 FPS)', rows: { all: [
      ['PointOdyssey', { [CT3W]: 5.1, Point4D: 1.0, [TEW]: 2.9, [AION]: 5.8 }]] }, extra: { cols: ['3D-AJ', 'APD<sub>3D</sub>', 'OA', 'FPS'], v: { [CT3W]: [5.1, 9.6, 62.0, 7.9], Point4D: [1.0, 2.4, 60.4, 7.5], [TEW]: [2.9, 6.1, 63.2, 2.2], [AION]: [5.8, 12.0, 73.4, 13.3] } } },
      // table only: the paper's other columns (Tab. long_horizon_tracking; all higher is better)
      // (CT3W row pending the intrinsics rescore, see /workspace/HANDOFF_cotracker_omega_intrinsics_bug.md)
    { t: 'Continuous-time depth', m: 'AbsRel', up: false, u: '', note: 'aligned: median scale per clip', badge: 'Aligned', rows: {
      // aligned only (user): paper Fig. 5c (figures/data/lidar_time_all.csv), median scale per clip, per 25 ms offset bin from the nearest frame
      all: [['0–25 ms', { [AION]: .1449, 'VGGT-Ω': .1633, 'VGGT-Ω + ego-motion comp.': .1638, DA3: .2399, 'DA3 + ego-motion comp.': .2421 }],
                ['25–50 ms', { [AION]: .1462, 'VGGT-Ω': .1713, 'VGGT-Ω + ego-motion comp.': .1713, DA3: .2491, 'DA3 + ego-motion comp.': .2455 }],
                ['50–75 ms', { [AION]: .1475, 'VGGT-Ω': .1777, 'VGGT-Ω + ego-motion comp.': .1724, DA3: .2600, 'DA3 + ego-motion comp.': .2626 }],
                ['75–100 ms', { [AION]: .1459, 'VGGT-Ω': .1877, 'VGGT-Ω + ego-motion comp.': .1808, DA3: .2716, 'DA3 + ego-motion comp.': .2589 }]] },
      // (metric, Sec. 4 / Supp., pooled: Aion .204, DA3 .336, DA3 + ego comp. .333; not shown on the page)
      binned: true, src: 'mean over 25 ms offset bins up to 100 ms from the nearest frame · Boreas, each return at its own time' },
  ];
  const fmt = (v) => v >= 100 ? v.toFixed(1) : v >= 1 ? v.toFixed(1) : v.toFixed(3).replace(/^0/, '');
  const tip = document.createElement('div'); tip.className = 'nm-tip'; root.appendChild(tip);
  // two-protocol tasks get an Aligned / Metric switch (remembered per task); the others show their single protocol as a badge
  const PROTO = { '3D tracking': { aligned: 'Official median scaling', metric: 'No alignment; only these baselines predict metric scale' }, 'Video depth': { aligned: 'Scale and shift per sequence', metric: 'No scale alignment; only these baselines predict metric scale' },
                  'Camera pose': { aligned: 'Sim(3) alignment', metric: 'SE(3) alignment, no scale; only these baselines predict metric scale' } };
  const SHORT = { '3D tracking': 'TAPVid-3D', '3D track forecasting': 'TAPVid-3D-Future', 'Long-video tracking': 'PointOdyssey', 'Continuous-time depth': 'Boreas LiDAR' };
  const MENU = { '3D track forecasting': '3D forecasting' };
  // one task at a time (a menu of the six tasks + one wide chart, like the other sections' pills); every row is the same height,
  // so tasks with fewer methods just have fewer rows. "Show table" opens that task's per-benchmark numbers under the chart.
  const menu = root.querySelector('#nmtabs'), el = root.querySelector('#nmchart').appendChild(document.createElement('div'));   // inner body, so the arrow overlay (pillnav.js) survives re-renders
  let cur = 0, showTable = false;

  function data(p) {
    const two = !p.rows.all, mode = p.mode || (p.mode = 'aligned');
    const rows = (p.rows.all || p.rows[mode]).filter(([, v]) => v);
    const names = Object.keys(rows[0][1]).filter(k => rows.every(([, v]) => k in v));
    const mean = Object.fromEntries(names.map(k => [k, rows.reduce((s_, [, v]) => s_ + v[k], 0) / rows.length]));
    const order = names.sort((a, b) => p.up ? mean[b] - mean[a] : mean[a] - mean[b]);
    return { two, mode, rows, mean, order };
  }
  const REF = (k) => k.endsWith('†');   // author-reported reference (D4RT): greyed and unranked, as in the paper
  function table(p, d) {
    if (p.extra) {   // one benchmark, several metrics: columns are the paper's metrics instead of benchmarks
      const X = p.extra, best = X.cols.map((_, i) => Math.max(...d.order.map(k => X.v[k][i])));
      return `<table class="nm-tab"><thead><tr><th></th>${X.cols.map(c => `<th>${c} &uarr;</th>`).join('')}</tr></thead><tbody>`
        + d.order.map(k => `<tr class="${k === AION ? 'ours' : ''}"><td>${k === AION ? 'Aion (ours)' : k}</td>${X.v[k].map((x, i) => `<td class="${x === best[i] ? 'b' : ''}">${x.toFixed(1)}</td>`).join('')}</tr>`).join('')
        + '</tbody></table>';
    }
    const ranked = d.order.filter(k => !REF(k));
    const cols = d.rows.map(([ds]) => ds.replace('TUM-dynamics', 'TUM-dyn.')), many = d.rows.length > 1;
    const best = d.rows.map(([, v]) => (p.up ? Math.max : Math.min)(...ranked.map(k => v[k])));
    const bm = (p.up ? Math.max : Math.min)(...ranked.map(k => d.mean[k]));
    let h = `<table class="nm-tab"><thead><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}${many ? '<th>Mean</th>' : ''}</tr></thead><tbody>`;
    for (const k of d.order) {
      h += `<tr class="${k === AION ? 'ours' : REF(k) ? 'ref' : ''}"><td>${k === AION ? 'Aion (ours)' : k}</td>`
        + d.rows.map(([, v], i) => `<td class="${v[k] === best[i] && !REF(k) ? 'b' : ''}">${fmt(v[k])}</td>`).join('')
        + (many ? `<td class="m ${d.mean[k] === bm && !REF(k) ? 'b' : ''}">${fmt(d.mean[k])}</td>` : '') + '</tr>';
    }
    return h + '</tbody></table>';
  }
  function render() {
    const p = P[cur], d = data(p), mx = Math.max(...d.order.map(k => d.mean[k]));
    menu.querySelectorAll('.nm-task').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur); });
    const sw = d.two ? `<span class="nm-sw">${['aligned', 'metric'].map(m => `<button data-m="${m}" class="${m === d.mode ? 'on' : ''}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</span>`
      : `<span class="nm-sw fixed" title="the only protocol for this benchmark"><button class="on" disabled>${p.badge}</button></span>`;
    const src = typeof p.src === 'object' ? p.src[d.mode] : p.src, proto = PROTO[p.t]?.[d.mode];
    const parts = [p.note && !d.two ? p.note[0].toUpperCase() + p.note.slice(1) : proto, d.rows.length > 1 && !p.binned ? `mean of ${d.rows.map(([ds]) => ds).join(', ')}` : '', src].filter(Boolean);
    let short = SHORT[p.t] || d.rows.map(([ds]) => ds.replace('TUM-dynamics', 'TUM-dyn.')).join(', ');
    if (d.order.some(k => k.endsWith('†'))) short += ' · † author-reported, first 48 frames; not ranked';
    el.innerHTML = `<div class="nm-h"><b>${p.t}</b><span title="${p.up ? 'higher' : 'lower'} is better">${p.m}${p.u ? ` (${p.u.trim()})` : ''} ${p.up ? '&uarr;' : '&darr;'}</span>${sw}</div>`
      + `<div class="nm-bars">${d.order.map(k => `<div class="nm-bar${k === AION ? ' ours' : REF(k) ? ' ref' : ''}" data-tip="${d.rows.length > 1 ? d.rows.map(([ds, v]) => `${ds} ${fmt(v[k])}`).join(' · ') : fmt(d.mean[k]) + p.u}">`
        + `<span class="nm-name">${k === AION ? 'Aion (ours)' : k}</span><span class="nm-tr"><i style="width:${(d.mean[k] / mx * 100).toFixed(1)}%"></i></span><span class="nm-v">${fmt(d.mean[k])}</span></div>`).join('')}</div>`
      + `<div class="nm-foot"><span class="nm-src" title="${parts.join(' · ')}">${short}</span>`
      + (d.rows.length > 1 || p.extra ? `<button type="button" class="nm-tt" aria-expanded="${showTable}">${showTable ? 'Hide table' : 'Show table'}</button>` : '') + '</div>'
      + (showTable && (d.rows.length > 1 || p.extra) ? table(p, d) : '');
    el.querySelectorAll('.nm-sw button:not([disabled])').forEach(b => b.addEventListener('click', () => { p.mode = b.dataset.m; render(); }));
    el.querySelector('.nm-tt')?.addEventListener('click', () => { showTable = !showTable; render(); });
  }
  P.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nm-task'; b.setAttribute('role', 'tab');
    b.innerHTML = `<span>${MENU[p.t] || p.t}</span>`;
    b.addEventListener('click', () => { if (cur !== i) { cur = i; render(); } });
    menu.appendChild(b);
  });
  render();

  root.addEventListener('pointerover', (e) => {
    const d = e.target.closest('.nm-bar');
    if (!d) { tip.style.opacity = 0; return; }
    const b = d.querySelector('.nm-tr').getBoundingClientRect(), rb = root.getBoundingClientRect();
    tip.textContent = d.dataset.tip; tip.style.opacity = 1;
    tip.style.left = Math.min(Math.max(b.left + b.width / 2 - rb.left, 150), rb.width - 150) + 'px'; tip.style.top = (b.top - rb.top - 4) + 'px';
  });
  root.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
})();
