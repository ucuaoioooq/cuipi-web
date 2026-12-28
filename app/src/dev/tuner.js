'use strict';

/* 手感调参面板。
   滑杆直接写 window.CUIPI_TUNE，物理每帧读取，所以拖动即时生效。
   碎块数和断面缝隙需要重建外壳，改完自动重建一次。 */
function createTuner({ rebuild } = {}) {
  const T = window.CUIPI_TUNE;
  const D = window.CUIPI_TUNE_DEFAULTS;
  if (!T || !D) return null;

  const SLIDERS = [
    { key: 'crisp',   label: '脆度',     min: 0.2, max: 4,   step: 0.05, hint: '一点变形就裂 —— 调高壳一点就崩' },
    { key: 'hard',    label: '硬度',     min: 0.2, max: 4,   step: 0.05, hint: '要多大的力才裂 —— 调高得使劲按' },
    { key: 'shatter', label: '破碎范围', min: 0.3, max: 3,   step: 0.05, hint: '一次裂开波及多大一片' },
    { key: 'depth',   label: '压深',     min: 0.3, max: 2,   step: 0.05, hint: '手指能压进去多深' },
    { key: 'plastic', label: '塑性',     min: 0,   max: 3,   step: 0.05, hint: '揉过之后保留多少形状' },
    { key: 'volume',  label: '体积守恒', min: 0,   max: 2,   step: 0.05, hint: '挤压时往外鼓、揉的时候不缩水' },
    { key: 'pieces',  label: '碎块数',   min: 8,   max: 300, step: 1,    hint: '蜡壳切成多少片', rebuild: true },
    { key: 'gap',     label: '断面缝隙', min: 0.002, max: 0.03, step: 0.001, hint: '碎块之间留多宽的缝', rebuild: true }
  ];

  const fmt = v => v >= 100 ? String(Math.round(v))
    : v >= 1 ? (Math.round(v * 100) / 100).toString()
    : (Math.round(v * 1000) / 1000).toString();

  // ---- 右下角悬浮「调参」按钮（不放进 .btns，窄屏顶栏放不下会被裁掉） ----
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '调参';
  btn.setAttribute('aria-label', '打开手感调参面板');
  btn.style.cssText = [
    'position:fixed', 'right:14px', 'bottom:14px', 'z-index:22',
    'pointer-events:auto', 'font:inherit', 'font-size:13px', 'font-weight:600',
    'padding:9px 15px', 'border-radius:999px', 'border:0',
    'background:rgba(26,24,22,.9)', 'color:#ffd9a8',
    'cursor:pointer', 'backdrop-filter:blur(10px)',
    'box-shadow:0 6px 20px rgba(0,0,0,.3)'
  ].join(';');

  // ---- 面板 ----
  const panel = document.createElement('div');
  panel.style.cssText = [
    'position:fixed', 'right:14px', 'bottom:62px', 'width:min(264px,calc(100vw - 28px))',
    'max-height:min(70vh,calc(100vh - 150px))', 'overflow-y:auto',
    'padding:12px 14px 14px', 'border-radius:14px', 'background:rgba(26,24,22,.93)', 'color:#f2ece4',
    'font:13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif', 'box-shadow:0 10px 32px rgba(0,0,0,.35)',
    'backdrop-filter:blur(10px)', 'z-index:21', 'pointer-events:auto', 'display:none', 'box-sizing:border-box'
  ].join(';');
  panel.addEventListener('pointerdown', e => e.stopPropagation());

  const head = document.createElement('div');
  head.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:10px';
  head.innerHTML = '<strong style="font-size:13px;letter-spacing:.02em">手感参数</strong>' +
    '<span style="flex:1"></span>';

  const resetAll = document.createElement('button');
  resetAll.type = 'button';
  resetAll.textContent = '恢复默认';
  resetAll.style.cssText = 'font:inherit;font-size:11px;padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,.22);background:transparent;color:#f2ece4;cursor:pointer';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', '收起调参面板');
  closeBtn.style.cssText = 'font:inherit;font-size:16px;line-height:1;padding:2px 6px;border-radius:7px;border:1px solid rgba(255,255,255,.22);background:transparent;color:#f2ece4;cursor:pointer';

  head.append(resetAll, closeBtn);
  panel.appendChild(head);

  let rebuildTimer = 0;
  const scheduleRebuild = () => {
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(() => { if (typeof rebuild === 'function') rebuild(); }, 320);
  };

  const rows = [];
  for (const def of SLIDERS) {
    const row = document.createElement('div');
    row.style.cssText = 'margin-bottom:9px';

    const top = document.createElement('div');
    top.style.cssText = 'display:flex;align-items:baseline;gap:6px';

    const name = document.createElement('span');
    name.textContent = def.label;
    name.style.cssText = 'font-size:12px';

    const valOut = document.createElement('span');
    valOut.textContent = fmt(T[def.key]);
    valOut.style.cssText = 'margin-left:auto;font-variant-numeric:tabular-nums;font-size:12px;color:#ffd9a8';

    top.append(name);
    if (def.rebuild) {
      const tag = document.createElement('span');
      tag.textContent = '重建';
      tag.style.cssText = 'font-size:10px;padding:1px 5px;border-radius:5px;background:rgba(255,217,168,.16);color:#ffd9a8';
      top.appendChild(tag);
    }
    top.append(valOut);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = def.min;
    input.max = def.max;
    input.step = def.step;
    input.value = T[def.key];
    input.style.cssText = 'width:100%;margin:3px 0 0;accent-color:#ffb85c;touch-action:pan-y'; // 手机上拖动滑杆别被当成页面滑动
    input.addEventListener('input', () => {
      const v = Number(input.value);
      T[def.key] = v;
      valOut.textContent = fmt(v);
      if (def.rebuild) scheduleRebuild();
    });

    const hint = document.createElement('div');
    hint.textContent = def.hint;
    hint.style.cssText = 'font-size:10.5px;color:rgba(242,236,228,.55);margin-top:1px';

    row.append(top, input, hint);
    panel.appendChild(row);
    rows.push({ def, input, valOut });
  }

  const foot = document.createElement('div');
  foot.textContent = '拖动滑杆立刻生效；改「碎块数」「断面缝隙」会自动重捏一颗。';
  foot.style.cssText = 'font-size:10.5px;color:rgba(242,236,228,.5);margin-top:6px;line-height:1.45';
  panel.appendChild(foot);

  // 实时统计：裂了多少接缝、压碎了多少片，调参数时能直接看出影响
  const stats = document.createElement('div');
  stats.style.cssText = 'margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.12);font-size:11px;color:rgba(255,217,168,.9);font-variant-numeric:tabular-nums';
  stats.textContent = '已裂接缝 —｜已压碎 —';
  panel.appendChild(stats);
  setInterval(() => {
    const s = window.CUIPI_STATS;
    if (s) stats.textContent = `已裂接缝 ${s.cracked}/${s.total}｜已压碎 ${s.crushed}/${s.pieces}`;
  }, 200);

  document.body.appendChild(panel);
  document.body.appendChild(btn);

  const syncInputs = () => {
    for (const { def, input, valOut } of rows) {
      input.value = T[def.key];
      valOut.textContent = fmt(T[def.key]);
    }
  };

  const toggle = (show) => {
    const next = show === undefined ? panel.style.display === 'none' : show;
    panel.style.display = next ? 'block' : 'none';
    btn.textContent = next ? '收起参数' : '调参';
  };

  btn.addEventListener('click', () => toggle());
  closeBtn.addEventListener('click', () => toggle(false));
  resetAll.addEventListener('click', () => {
    Object.assign(T, D);
    syncInputs();
    scheduleRebuild();
  });

  // 地址栏带 ?tune=1 时直接展开，方便反复调试
  if (new URLSearchParams(location.search).has('tune')) toggle(true);

  return { panel, button: btn, toggle };
}
