'use strict';

/* 实时手感参数。
   物理代码每帧从这里读，默认值等于原版表现（倍率全为 1）。
   面板 app/src/dev/tuner.js 负责改这些值。 */
(function () {
  // node 里的回归测试没有 window，物理代码会走各自的默认倍率，这里什么都不做。
  if (typeof window === 'undefined') return;

  const DEFAULTS = {
    crisp: 1,     // 脆度：越大越容易捏裂
    hard: 1,      // 硬度：越大越抗捏，裂得更慢
    shatter: 1,   // 破碎范围：一次裂开波及多大一片
    plastic: 1,   // 塑性：捏过之后保留形状的强度
    volume: 1,    // 体积守恒：揉的时候维持体积
    depth: 1,     // 压深：能压到多深
    pieces: 100,  // 蜡壳碎块数量（改动需重建外壳）
    gap: 0.011    // 断面缝隙宽度（改动需重建外壳）
  };

  window.CUIPI_TUNE = Object.assign({}, DEFAULTS);
  window.CUIPI_TUNE_DEFAULTS = Object.assign({}, DEFAULTS);
  // 物理每帧写这里，调参面板显示，方便看清改一个滑杆到底动了什么。
  window.CUIPI_STATS = { cracked: 0, total: 0, crushed: 0, pieces: 0 };

  // 每个调用点都重新取一次，改滑杆即时生效；未加载时返回默认值。
  window.cuipiTune = function () { return window.CUIPI_TUNE || DEFAULTS; };
  window.cuipiResetTune = function () { Object.assign(window.CUIPI_TUNE, DEFAULTS); };
})();
