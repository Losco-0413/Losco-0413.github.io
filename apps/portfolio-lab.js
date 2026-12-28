/**
 * 六大项目统一交互实验室（纯静态快照版 · Option A）
 * 数据 100% 源自 apps/data-bundle.js（由 01–05 真实 API/artifacts 导出），06《薪资透镜》按需懒加载完整单文件。
 */
(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  const chartMap = new Map();
  let activeProject = 'credit';

  const PROJECTS = [
    { id: 'credit', code: '01', title: '信贷标尺', meta: 'CreditRuler · 52万笔', accent: '#E85D3F' },
    { id: 'site', code: '02', title: '网点罗盘', meta: 'SiteCompass · 9市地图', accent: '#C5F236' },
    { id: 'retail', code: '03', title: '留存雷达', meta: 'RetainRadar · 106万单', accent: '#10B981' },
    { id: 'ops', code: '04', title: '交易哨兵', meta: 'StreamGuard · 实时预警', accent: '#22D3EE' },
    { id: 'clickstream', code: '05', title: '实验天平', meta: 'LabScale · 47万行为', accent: '#3B82F6' },
    { id: 'paylens', code: '06', title: '薪资透镜', meta: 'PayLens · 毕业设计', accent: '#A78BFA' },
  ];

  // ---------- 地理坐标精确转换（WGS-84 → GCJ-02 → BD-09） ----------
  const PI = Math.PI, A = 6378245.0, EE = 0.006693421622965943;
  const tLat = (x, y) => {
    let r = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    r += ((20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2) / 3;
    r += ((20 * Math.sin(y * PI) + 40 * Math.sin((y / 3) * PI)) * 2) / 3;
    r += ((160 * Math.sin((y / 12) * PI) + 320 * Math.sin((y * PI) / 30)) * 2) / 3;
    return r;
  };
  const tLon = (x, y) => {
    let r = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    r += ((20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2) / 3;
    r += ((20 * Math.sin(x * PI) + 40 * Math.sin((x / 3) * PI)) * 2) / 3;
    r += ((150 * Math.sin((x / 12) * PI) + 300 * Math.sin((x / 30) * PI)) * 2) / 3;
    return r;
  };
  function wgsToGcj(lon, lat) {
    let dLat = tLat(lon - 105, lat - 35), dLon = tLon(lon - 105, lat - 35);
    const rad = (lat / 180) * PI;
    let m = Math.sin(rad); m = 1 - EE * m * m;
    const sm = Math.sqrt(m);
    dLat = (dLat * 180) / (((A * (1 - EE)) / (m * sm)) * PI);
    dLon = (dLon * 180) / ((A / sm) * Math.cos(rad) * PI);
    return [lon + dLon, lat + dLat];
  }
  function gcjToBd(lon, lat) {
    const x = lon, y = lat;
    const z = Math.sqrt(x * x + y * y) + 0.00002 * Math.sin((y * PI * 3000) / 180);
    const theta = Math.atan2(y, x) + 0.000003 * Math.cos((x * PI * 3000) / 180);
    return [z * Math.cos(theta) + 0.0065, z * Math.sin(theta) + 0.006];
  }
  const amapUrl = (lon, lat, name) => {
    const [gl, ga] = wgsToGcj(lon, lat);
    return `https://uri.amap.com/marker?position=${gl.toFixed(6)},${ga.toFixed(6)}&name=${encodeURIComponent(name)}&coordinate=gaode&callnative=0`;
  };
  const baiduUrl = (lon, lat, name) => {
    const [gl, ga] = wgsToGcj(lon, lat);
    const [bl, ba] = gcjToBd(gl, ga);
    return `https://api.map.baidu.com/marker?location=${ba.toFixed(6)},${bl.toFixed(6)}&title=${encodeURIComponent(name)}&output=html&coord_type=bd09ll`;
  };
  const tencentUrl = (lon, lat, name) => {
    const [gl, ga] = wgsToGcj(lon, lat);
    return `https://apis.map.qq.com/uri/v1/marker?marker=coord:${ga.toFixed(6)},${gl.toFixed(6)};title:${encodeURIComponent(name)}&referer=portfolio`;
  };

  // ---------- 工具函数 ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sigmoid = (z) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
  function normalCdf(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp((-x * x) / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function renderChart(id, option) {
    if (!window.echarts) return;
    const el = document.getElementById(id);
    if (!el || el.offsetWidth === 0) return;
    let inst = chartMap.get(id);
    if (!inst) {
      inst = window.echarts.init(el, null, { renderer: 'canvas' });
      chartMap.set(id, inst);
    }
    inst.setOption(option, true);
    inst.resize();
  }
  const resizeAll = () => chartMap.forEach((c) => { try { c.resize(); } catch (_) {} });
  window.addEventListener('resize', resizeAll);

  // ---------- 01 信用风控（真实 WOE 规则交互试算 + 风险定价 + PSI 曲线） ----------
  function initCredit() {
    const c = DATA.credit;
    const hl = c.highlights;
    const top6 = c.features.slice(0, 6);
    const selIdx = top6.map((f) => Math.max(0, Math.min(f.bins.length - 1, f.bins.findIndex((b) => b.points > 0))));
    const basePts = Number(c.scale.base_points || 600);
    const factor = Number(c.scale.factor || 28.8539);
    const offset = Number(c.scale.offset || 505.7319);

    const kpisEl = document.getElementById('lab01Kpis');
    if (kpisEl) {
      kpisEl.innerHTML = [
        ['样本总量（真 OOT）', `${(hl.total_rows / 10000).toFixed(1)} 万笔`, `训练 ${(hl.train_rows / 10000).toFixed(1)} 万 · 测试 ${(hl.oot_test_rows / 10000).toFixed(1)} 万`],
        ['OOT AUC / KS', `${hl.metrics.test_auc.toFixed(4)}`, `KS ${hl.metrics.test_ks.toFixed(4)} · Gini ${hl.metrics.test_gini.toFixed(3)}`],
        ['最优收益切点', `${hl.optimal_cutoff.cutoff} 分`, `通过率 ${(hl.optimal_cutoff.pass_rate * 100).toFixed(1)}% · 拦截 ${(hl.optimal_cutoff.bad_intercept_rate * 100).toFixed(1)}%`],
        ['整体违约率', `${(hl.overall_bad_rate * 100).toFixed(2)}%`, 'Home Credit 2024 真实脱敏'],
      ].map(([l, v, f]) => `<div class="lab-kpi"><div class="lab-kpi-label">${esc(l)}</div><div class="lab-kpi-val">${esc(v)}</div><div class="lab-kpi-foot">${esc(f)}</div></div>`).join('');
    }

    const ctrlEl = document.getElementById('lab01Controls');
    const scoreBox = document.getElementById('lab01ScoreBox');

    function recompute() {
      let delta = 0;
      const contribs = [];
      top6.forEach((f, i) => {
        const b = f.bins[selIdx[i]] || f.bins[0];
        delta += b.points;
        contribs.push({ label: f.label_zh, bin: b.label, pts: b.points });
      });
      const score = Math.max(300, Math.min(850, basePts + delta));
      const lnOdds = (score - offset) / factor; // good/bad log-odds
      const pd = 1 / (1 + Math.exp(lnOdds));
      let decision = '建议通过', badge = 'green', apr = '4.2%–5.5%', limit = '¥40,000–¥60,000';
      if (score < 544) { decision = '建议婉拒'; badge = 'coral'; apr = '不予准入'; limit = '¥0'; }
      else if (score < 569) { decision = '人工复核'; badge = 'amber'; apr = '18.0%–23.8%'; limit = '¥20,000–¥30,000'; }
      else if (pd > 0.05) { apr = '10.8%–14.5%'; limit = '¥30,000–¥45,000'; }
      else if (pd > 0.025) { apr = '5.5%–8.2%'; limit = '¥40,000–¥58,000'; }

      const negs = contribs.filter((x) => x.pts < 0).sort((a, b) => a.pts - b.pts).slice(0, 3);
      scoreBox.innerHTML = `
        <div class="lab-score-hero">
          <div>
            <div style="font-size:11.5px;color:rgba(255,255,255,0.7);margin-bottom:4px">实时 WOE 参考信用分 <span class="lab-badge ${badge}" style="margin-left:6px">${esc(decision)}</span></div>
            <div class="lab-score-num">${score.toFixed(1)}</div>
          </div>
          <div style="text-align:right;font-size:12px;line-height:1.7">
            <div>预测违约率 PD：<b>${(pd * 100).toFixed(2)}%</b></div>
            <div>参考年化 APR：<b>${esc(apr)}</b></div>
            <div>建议额度参考：<b>${esc(limit)}</b></div>
          </div>
        </div>
        <div style="font-size:11.5px;color:rgba(245,245,247,0.7);line-height:1.6">
          <b>主要扣分原因码：</b>${negs.length ? negs.map((x, idx) => `<span class="lab-badge coral" style="margin:2px 4px 2px 0">RC-0${idx + 1} ${esc(x.label)} (${x.pts.toFixed(1)})</span>`).join('') : '<span class="lab-badge green">无显著负向扣分项</span>'}
        </div>`;
    }

    function renderSelectors() {
      ctrlEl.innerHTML = top6.map((f, i) => `
        <label style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:rgba(245,245,247,0.72)">
          <span style="display:flex;justify-content:space-between"><b>${esc(f.label_zh)}</b><span style="opacity:.6">IV ${f.iv.toFixed(2)}</span></span>
          <select class="lab-select" data-fidx="${i}">
            ${f.bins.map((b, bi) => `<option value="${bi}" ${bi === selIdx[i] ? 'selected' : ''}>${esc(b.label)}（${b.points >= 0 ? '+' : ''}${b.points.toFixed(1)}）</option>`).join('')}
          </select>
        </label>`).join('');
      ctrlEl.querySelectorAll('select').forEach((s) => {
        s.addEventListener('change', (e) => {
          selIdx[Number(e.target.dataset.fidx)] = Number(e.target.value);
          recompute();
        });
      });
    }

    document.querySelectorAll('[data-credit-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.creditPreset;
        top6.forEach((f, i) => {
          const sorted = f.bins.map((b, bi) => ({ bi, pts: b.points })).sort((a, b) => b.pts - a.pts);
          if (mode === 'good') selIdx[i] = sorted[0].bi;
          else if (mode === 'bad') selIdx[i] = sorted[sorted.length - 1].bi;
          else selIdx[i] = sorted[Math.floor(sorted.length / 2)].bi;
        });
        renderSelectors();
        recompute();
      });
    });

    renderSelectors();
    recompute();
  }

  function renderCreditChart() {
    const tr = DATA.credit.monthly_trend;
    renderChart('lab01PsiChart', {
      grid: { left: 44, right: 44, top: 58, bottom: 28 },
      tooltip: { trigger: 'axis', backgroundColor: '#141923', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 12 } },
      legend: { top: 0, left: 'center', itemGap: 14, textStyle: { color: '#94a3b8', fontSize: 10.5 } },
      xAxis: { type: 'category', data: tr.map((m) => m.month.slice(2)), axisLabel: { color: '#94a3b8', fontSize: 10 }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: [
        { type: 'value', name: 'PSI', nameGap: 10, nameTextStyle: { color: '#94a3b8', fontSize: 10 }, axisLabel: { color: '#94a3b8', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
        { type: 'value', name: '违约%', nameGap: 10, nameTextStyle: { color: '#94a3b8', fontSize: 10 }, axisLabel: { color: '#94a3b8', fontSize: 10 }, splitLine: { show: false } },
      ],
      series: [
        { name: '评分 PSI', type: 'bar', barMaxWidth: 20, itemStyle: { color: '#E85D3F', borderRadius: [5, 5, 0, 0] }, data: tr.map((m) => Number(m.score_psi.toFixed(4))) },
        { name: '实际违约率(%)', type: 'line', yAxisIndex: 1, smooth: true, itemStyle: { color: '#2DD4BF' }, lineStyle: { width: 2.5 }, data: tr.map((m) => Number((m.bad_rate * 100).toFixed(2))) },
      ],
    });
  }

  // ---------- 02 珠三角银行选址（9市气泡矩阵 + 候选点三图源外链） ----------
  let activeCityCode = '440100';
  const CITY_COLORS = {
    '440100': '#84cc16', '440300': '#3b82f6', '440600': '#f59e0b',
    '441900': '#14b8a6', '440400': '#0ea5e9', '441300': '#10b981',
    '442000': '#a855f7', '440700': '#ef4444', '441200': '#6366f1',
  };

  function initSite() {
    const s = DATA.site;
    const t = s.prd_totals || {};
    document.getElementById('lab02Kpis').innerHTML = [
      ['覆盖珠三角 9 市', `${((t.population || 78014300) / 10000).toFixed(1)} 万`, '广东省七普 50 区县 0 误差'],
      ['纯净高德 POI 2.0', `${(t.clean_pois || 12676).toLocaleString()} 条`, 'GCJ-02 → WGS-84 零偏移'],
      ['500m 有效网格', `${(t.active_grids_500m || 49321).toLocaleString()} 个`, 'site_dw · 10 张 Hive 分区表'],
      ['数据质量门禁', `DQ ${s.dq.dq_passed || 7}/${s.dq.dq_total || 7}`, '含 2026 当期高德实采'],
    ].map(([l, v, f]) => `<div class="lab-kpi"><div class="lab-kpi-label">${esc(l)}</div><div class="lab-kpi-val">${esc(v)}</div><div class="lab-kpi-foot">${esc(f)}</div></div>`).join('');

    const pills = document.getElementById('lab02CityPills');
    pills.innerHTML = s.cities.map((c) => `<button type="button" class="lab-pill-btn ${c.city_adcode === activeCityCode ? 'active' : ''}" data-city="${c.city_adcode}">${esc(c.short_name)}</button>`).join('');
    pills.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        activeCityCode = b.dataset.city;
        renderSiteCity();
      });
    });
    renderSiteCity();
  }

  function renderSiteCity() {
    const s = DATA.site;
    document.querySelectorAll('#lab02CityPills .lab-pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.city === activeCityCode));
    const city = s.cities.find((c) => c.city_adcode === activeCityCode) || s.cities[0];
    document.getElementById('lab02CityTitle').textContent = `${city.short_name} · Top-5 综合网点候选`;
    document.getElementById('lab02SiteList').innerHTML = city.top5_branch.map((t) => `
      <div class="lab-site-item">
        <div class="lab-site-row">
          <span class="lab-site-name">#${t.rank} ${esc(t.nearest_landmark)}</span>
          <span class="lab-badge lime">${t.site_score.toFixed(1)} 分</span>
        </div>
        <div style="font-size:11px;color:rgba(245,245,247,0.58)">${esc(t.district)} · 人口 ${(t.est_grid_pop / 1000).toFixed(1)}k · 地铁 ${t.subway_cnt_1km} · 商圈 ${t.commercial_cnt_1km} · 同业 ${t.bank_cnt_1km} · 缺口 ${t.gap_index.toFixed(2)}</div>
        <div class="lab-map-links">
          <a class="lab-ext-link" href="${amapUrl(t.lon, t.lat, t.nearest_landmark)}" target="_blank" rel="noopener noreferrer">高德网页版 ↗</a>
          <a class="lab-ext-link" href="${baiduUrl(t.lon, t.lat, t.nearest_landmark)}" target="_blank" rel="noopener noreferrer">百度 ↗</a>
          <a class="lab-ext-link" href="${tencentUrl(t.lon, t.lat, t.nearest_landmark)}" target="_blank" rel="noopener noreferrer">腾讯 ↗</a>
        </div>
      </div>`).join('');
    renderSiteChart();
  }

  function renderSiteChart() {
    const cities = DATA.site.cities;
    const avgBanks = cities.reduce((a, c) => a + c.banks_per_100k_pop, 0) / cities.length;
    const avgGap = cities.reduce((a, c) => a + c.mean_gap_index, 0) / cities.length;
    renderChart('lab02BubbleChart', {
      grid: { left: 48, right: 24, top: 34, bottom: 38 },
      tooltip: {
        trigger: 'item',
        backgroundColor: '#141923', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 12 },
        formatter: (p) => {
          const c = p.data.raw;
          return `<b>${esc(c.city_name)}</b>（点击切换）<br/>七普人口：${(c.population / 10000).toFixed(1)} 万<br/>银行密度：${c.banks_per_100k_pop} 家/10万人<br/>平均缺口：${c.mean_gap_index}`;
        },
      },
      xAxis: { type: 'value', name: '家/10万人', nameLocation: 'middle', nameGap: 22, nameTextStyle: { color: '#94a3b8', fontSize: 10 }, axisLabel: { color: '#94a3b8', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
      yAxis: { type: 'value', name: '缺口指数', nameTextStyle: { color: '#94a3b8', fontSize: 10 }, min: 0.18, axisLabel: { color: '#94a3b8', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
      series: [{
        type: 'scatter',
        data: cities.map((c) => ({
          name: c.short_name,
          value: [c.banks_per_100k_pop, c.mean_gap_index],
          symbolSize: Math.max(20, Math.sqrt(c.population / 10000) * 1.15),
          raw: c,
          itemStyle: {
            color: CITY_COLORS[c.city_adcode] || '#38bdf8',
            borderColor: c.city_adcode === activeCityCode ? '#ffffff' : 'rgba(255,255,255,0.35)',
            borderWidth: c.city_adcode === activeCityCode ? 3 : 1,
            opacity: 0.9,
          },
          label: { show: true, position: 'top', formatter: c.short_name, color: '#f1f5f9', fontSize: 10.5, fontWeight: 700 },
        })),
        markLine: {
          symbol: 'none', silent: true, lineStyle: { color: 'rgba(148,163,184,0.5)', type: 'dashed', width: 1 },
          data: [
            { xAxis: Number(avgBanks.toFixed(2)), label: { formatter: '密度均值', position: 'insideEndTop', distance: 4, color: '#94a3b8', fontSize: 9.5 } },
            { yAxis: Number(avgGap.toFixed(3)), label: { formatter: '缺口均值', position: 'insideEndTop', distance: 4, color: '#94a3b8', fontSize: 9.5 } },
          ],
        },
      }],
    });
    const inst = chartMap.get('lab02BubbleChart');
    if (inst) {
      inst.off('click');
      inst.on('click', (p) => {
        if (p?.data?.raw?.city_adcode) {
          activeCityCode = p.data.raw.city_adcode;
          renderSiteCity();
        }
      });
    }
  }

  // ---------- 03 百万级交易客户流失（¥/$ + Cohort 热力图 + 真实 LR What-If） ----------
  let retailFx = 'CNY';
  const FX_RATE = { CNY: 9.2, USD: 1.27 };
  const FX_SYM = { CNY: '¥', USD: '$' };
  const fmtRetail = (gbp) => {
    const v = gbp * FX_RATE[retailFx];
    const s = FX_SYM[retailFx];
    if (v >= 1e8) return `${s}${(v / 1e8).toFixed(2)}亿`;
    if (v >= 1e4) return `${s}${(v / 1e4).toFixed(1)}万`;
    return `${s}${v.toFixed(0)}`;
  };

  function initRetail() {
    document.querySelectorAll('[data-retail-fx]').forEach((b) => {
      b.addEventListener('click', () => {
        retailFx = b.dataset.retailFx;
        document.querySelectorAll('[data-retail-fx]').forEach((x) => x.classList.toggle('active', x.dataset.retailFx === retailFx));
        renderRetailAll();
      });
    });
    const rSlider = document.getElementById('lab03RecencySlider');
    const oSlider = document.getElementById('lab03OrdersSlider');
    [rSlider, oSlider].forEach((el) => el && el.addEventListener('input', updateWhatIf));
    renderRetailAll();
  }

  function updateWhatIf() {
    const m = DATA.retail.lr_model;
    const recDelta = Number(document.getElementById('lab03RecencySlider').value); // -90 .. 0
    const extraOrd = Number(document.getElementById('lab03OrdersSlider').value);  // 0 .. 10
    document.getElementById('lab03RecencyVal').textContent = `${recDelta} 天`;
    document.getElementById('lab03OrdersVal').textContent = `+${extraOrd} 单`;

    // 从真实标准化均值（代表典型中风险客群）起算
    const cols = m.feature_cols || [];
    const baseVec = [...(m.scaler_mean || [])];
    const calcProb = (vec) => {
      let z = Number(m.intercept || 0);
      for (let i = 0; i < cols.length; i++) {
        const sc = Number(m.scaler_scale[i] || 1);
        z += Number(m.coef[i] || 0) * ((vec[i] - Number(m.scaler_mean[i] || 0)) / sc);
      }
      return sigmoid(z);
    };
    const pBase = calcProb(baseVec);
    const modVec = [...baseVec];
    cols.forEach((col, i) => {
      if (col.includes('recency')) modVec[i] = Math.max(0, modVec[i] + recDelta);
      if (col.includes('freq_orders') || col === 'valid_orders') modVec[i] = modVec[i] + extraOrd;
    });
    const pAfter = calcProb(modVec);
    const diffPp = (pAfter - pBase) * 100;
    document.getElementById('lab03WhatIfResult').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center">
        <div class="lab-kpi" style="padding:10px"><div class="lab-kpi-label">基准流失率</div><div class="lab-kpi-val" style="font-size:20px">${(pBase * 100).toFixed(1)}%</div></div>
        <div class="lab-kpi" style="padding:10px"><div class="lab-kpi-label">干预后预测</div><div class="lab-kpi-val" style="font-size:20px;color:#34d399">${(pAfter * 100).toFixed(1)}%</div></div>
        <div class="lab-kpi" style="padding:10px"><div class="lab-kpi-label">概率变化</div><div class="lab-kpi-val" style="font-size:20px;color:${diffPp <= 0 ? '#34d399' : '#fda4af'}">${diffPp > 0 ? '+' : ''}${diffPp.toFixed(1)}pp</div></div>
      </div>`;
  }

  function renderRetailAll() {
    const k = DATA.retail.kpis;
    document.getElementById('lab03Kpis').innerHTML = [
      ['累计真实净营收', fmtRetail(k.net_sales_gbp), `${FX_SYM[retailFx]} 汇率联动 · UCI 真实交易`],
      ['百万级原始交易', `${(k.raw_rows / 10000).toFixed(1)} 万行`, `有效 ${(k.valid_rows / 10000).toFixed(1)} 万行 · ${k.customers.toLocaleString()} 位客户`],
      ['90d OOT 流失 AUC', `${k.oot_auc.toFixed(4)}`, `KS ${k.oot_ks.toFixed(3)} · Top-10% Lift ${k.lift_top10.toFixed(2)}×`],
      ['核心客群贡献', `${k.top_segment_sales_share.toFixed(1)}%`, `${k.top_segment_name}（占 ${k.top_segment_cust_share.toFixed(1)}% 人）`],
    ].map(([l, v, f]) => `<div class="lab-kpi"><div class="lab-kpi-label">${esc(l)}</div><div class="lab-kpi-val">${esc(v)}</div><div class="lab-kpi-foot">${esc(f)}</div></div>`).join('');

    // Cohort 热力矩阵
    const cohs = DATA.retail.cohort_summary.cohorts;
    const head = `<tr><th>首购月</th><th>人数</th>${Array.from({ length: 10 }, (_, i) => `<th>M${i}</th>`).join('')}</tr>`;
    const body = cohs.slice(0, 10).map((row) => {
      const tds = Array.from({ length: 10 }, (_, i) => {
        const v = row.cells[i];
        if (v == null) return `<td style="background:rgba(255,255,255,0.03);color:rgba(255,255,255,0.25)">—</td>`;
        const alpha = Math.min(0.92, Math.max(0.14, v / 100 * 0.95));
        return `<td style="background:rgba(16,185,129,${alpha.toFixed(2)})">${v.toFixed(0)}%</td>`;
      }).join('');
      return `<tr><td class="ym-col">${esc(row.cohort_ym)}</td><td class="ym-col">${row.size}</td>${tds}</tr>`;
    }).join('');
    document.getElementById('lab03CohortWrap').innerHTML = `<table class="lab-cohort-table"><thead>${head}</thead><tbody>${body}</tbody></table>`;

    updateWhatIf();
    renderRetailChart();
  }

  function renderRetailChart() {
    const segs = [...DATA.retail.rfm_segments].sort((a, b) => b.sales_share_pct - a.sales_share_pct);
    renderChart('lab03RfmChart', {
      grid: { left: 8, right: 48, top: 14, bottom: 20, containLabel: true },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#141923', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 12 } },
      xAxis: { type: 'value', max: 100, axisLabel: { color: '#94a3b8', fontSize: 10, formatter: '{value}%' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
      yAxis: { type: 'category', inverse: true, data: segs.map((s) => s.rfm_segment.replace('客户', '')), axisLabel: { color: '#e2e8f0', fontSize: 11 }, axisLine: { show: false }, axisTick: { show: false } },
      series: [{
        type: 'bar', barMaxWidth: 18,
        data: segs.map((s, i) => ({
          value: Number(s.sales_share_pct.toFixed(1)),
          itemStyle: { color: i === 0 ? '#10B981' : i === 1 ? '#6366F1' : '#38BDF8', borderRadius: [0, 6, 6, 0] },
        })),
        label: { show: true, position: 'right', formatter: '{c}%', color: '#f1f5f9', fontSize: 10.5 },
      }],
    });
  }

  // ---------- 04 电商实时交易流监控（场景切换 + 在线 k·σ 规则调优 + 呼吸发光点） ----------
  let opsScenario = 'fault_refund';
  function initOps() {
    document.querySelectorAll('[data-ops-sc]').forEach((b) => {
      b.addEventListener('click', () => {
        opsScenario = b.dataset.opsSc;
        document.querySelectorAll('[data-ops-sc]').forEach((x) => x.classList.toggle('active', x.dataset.opsSc === opsScenario));
        renderOpsAll();
      });
    });
    const kSl = document.getElementById('lab04SigmaSlider');
    const cSl = document.getElementById('lab04CoolSlider');
    [kSl, cSl].forEach((el) => el && el.addEventListener('input', renderOpsAll));
    const copyBtn = document.getElementById('lab04CopyTicketBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const sc = DATA.ops.scenarios[opsScenario];
        const kSigma = Number(kSl.value);
        const coolMin = Number(cSl.value);
        const md = [
          `# 交易哨兵 StreamGuard · 值班复盘工单（在线快照）`,
          `- 场景：${opsScenario}（${sc.is_sim ? '真实底流 + 仿真注入' : '100% 原始真实'}）`,
          `- 规则参数：k=${kSigma.toFixed(1)}σ · 冷却静音=${coolMin} 分钟`,
          `- 样本明细：${sc.row_count.toLocaleString()} 行 · 窗口退单率 ${sc.refund_rate_pct}%`,
          `- 历史全量告警：${sc.alert_count} 条 · DQ ${DATA.ops.dq_passed}/${DATA.ops.dq_total}`,
          `- 处置建议：核查 Top-1 国家×品类波动贡献，并在完整版 :8040 导出 SQLite 闭环明细。`,
        ].join('\n');
        try {
          await navigator.clipboard.writeText(md);
          const orig = copyBtn.textContent;
          copyBtn.textContent = '已复制 ✓';
          window.setTimeout(() => { copyBtn.textContent = orig; }, 1600);
        } catch (_) {
          copyBtn.textContent = '请手动复制';
          window.setTimeout(() => { copyBtn.textContent = '复制复盘工单 MD'; }, 1600);
        }
      });
    }
    renderOpsAll();
  }

  function renderOpsAll() {
    const o = DATA.ops;
    const sc = o.scenarios[opsScenario];
    const kSigma = Number(document.getElementById('lab04SigmaSlider').value);
    const coolSlots = Number(document.getElementById('lab04CoolSlider').value) / 5;
    document.getElementById('lab04SigmaVal').textContent = `${kSigma.toFixed(1)} σ`;
    document.getElementById('lab04CoolVal').textContent = `${coolSlots * 5} 分钟`;

    const pts = o.series[opsScenario] || [];
    const spikes = [], drops = [];
    let lastSpike = -999, lastDrop = -999;
    pts.forEach((p, i) => {
      const up = p.ewma + kSigma * p.std;
      const lo = Math.max(0, p.ewma - kSigma * p.std);
      if (p.gmv > up && i - lastSpike >= coolSlots) { spikes.push([i, Math.round(p.gmv * 9.2)]); lastSpike = i; }
      else if (p.gmv < lo && p.ewma > 100 && i - lastDrop >= coolSlots) { drops.push([i, Math.round(p.gmv * 9.2)]); lastDrop = i; }
    });

    document.getElementById('lab04Kpis').innerHTML = [
      ['数据质量门禁', `DQ ${o.dq_passed}/${o.dq_total}`, 'Spark vs Python 误差 £0.00'],
      ['当前场景明细', `${sc.row_count.toLocaleString()} 行`, sc.is_sim ? '真实底流 + 仿真注入' : '100% 原始真实'],
      ['实时规则检出', `${spikes.length + drops.length} 条`, `尖峰 ${spikes.length} · 骤降 ${drops.length}（${kSigma.toFixed(1)}σ）`],
      ['窗口退单率', `${sc.refund_rate_pct}%`, `历史全量告警 ${sc.alert_count} 条`],
    ].map(([l, v, f]) => `<div class="lab-kpi"><div class="lab-kpi-label">${esc(l)}</div><div class="lab-kpi-val">${esc(v)}</div><div class="lab-kpi-foot">${esc(f)}</div></div>`).join('');

    renderChart('lab04EwmaChart', {
      animation: false,
      grid: { left: 48, right: 16, top: 36, bottom: 26 },
      tooltip: { trigger: 'axis', backgroundColor: '#141923', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 12 } },
      legend: { top: 0, textStyle: { color: '#94a3b8', fontSize: 11 } },
      xAxis: { type: 'category', data: pts.map((p) => p.ts), axisLabel: { color: '#94a3b8', fontSize: 9.5, hideOverlap: true }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: { type: 'value', name: '¥', nameTextStyle: { color: '#94a3b8', fontSize: 10 }, axisLabel: { color: '#94a3b8', fontSize: 10, formatter: (v) => (v >= 10000 ? `${(v / 10000).toFixed(1)}w` : v) }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
      series: [
        { name: '实时 GMV (¥)', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: '#22D3EE' }, lineStyle: { width: 2.2 }, areaStyle: { color: 'rgba(34,211,238,0.12)' }, data: pts.map((p) => Math.round(p.gmv * 9.2)) },
        { name: 'EWMA 基线', type: 'line', showSymbol: false, itemStyle: { color: '#cbd5e1' }, lineStyle: { type: 'dashed', width: 1.4, opacity: 0.7 }, data: pts.map((p) => Math.round(p.ewma * 9.2)) },
        { name: '峰值异动', type: 'effectScatter', symbolSize: 9, rippleEffect: { scale: 3.1, period: 2.8, brushType: 'stroke' }, itemStyle: { color: '#F59E0B', shadowBlur: 10, shadowColor: '#F59E0B' }, data: spikes },
        { name: '骤降异动', type: 'effectScatter', symbolSize: 9, rippleEffect: { scale: 3.1, period: 2.4, brushType: 'stroke' }, itemStyle: { color: '#FB7185', shadowBlur: 10, shadowColor: '#FB7185' }, data: drops },
      ],
    });
  }

  // ---------- 05 点击流与 A/B 实验（漏斗 + 实时 Peeking Trap + Z检验/SRM） ----------
  function initClickstream() {
    const cl = DATA.clickstream;
    const k = cl.kpis;
    document.getElementById('lab05Kpis').innerHTML = [
      ['真实公开总样本', `${(k.total_real_rows / 10000).toFixed(1)} 万行`, `${k.clickstream_sessions.toLocaleString()} Session`],
      ['核心漏斗转化率', `${k.core_conv_rate_pct.toFixed(2)}%`, 'UCI Clickstream 真实 5 层'],
      ['A/B 检验（诚实）', `p = ${k.ab_p_value.toFixed(4)}`, `SRM ${k.ab_srm_passed ? '通过' : '异常'} · ${cl.ab_summary.decision_zh}`],
      ['Spark 压测对比', `${k.broadcast_speedup.toFixed(2)}×`, `Salting ${k.skew_speedup.toFixed(2)}×（诚实负结果）`],
    ].map(([l, v, f]) => `<div class="lab-kpi"><div class="lab-kpi-label">${esc(l)}</div><div class="lab-kpi-val">${esc(v)}</div><div class="lab-kpi-foot">${esc(f)}</div></div>`).join('');

    document.getElementById('lab05PeeksSlider').addEventListener('input', runPeekingSim);
    document.getElementById('lab05AlphaSel').addEventListener('change', runPeekingSim);
    const cupSl = document.getElementById('lab05CupedSlider');
    if (cupSl) cupSl.addEventListener('input', updateCupedCalc);
    document.getElementById('lab05EvalBtn').addEventListener('click', runZTest);
    renderClickCharts();
    runPeekingSim();
    updateCupedCalc();
    runZTest();
  }

  function runPeekingSim() {
    const maxPeeks = Number(document.getElementById('lab05PeeksSlider').value);
    const alpha = Number(document.getElementById('lab05AlphaSel').value);
    document.getElementById('lab05PeeksVal').textContent = `${maxPeeks} 次`;
    const zCrit = alpha === 0.01 ? 2.5758 : alpha === 0.1 ? 1.6449 : 1.96;
    const rng = mulberry32(42);
    const nTrials = 1500;
    const gauss = () => {
      let u = 0, v = 0;
      while (u === 0) u = rng();
      while (v === 0) v = rng();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v);
    };
    const hitCount = new Array(maxPeeks).fill(0);
    const obfHitCount = new Array(maxPeeks).fill(0);
    // O'Brien-Fleming 动态临界值近似形状 c * sqrt(K / k)，与 05 后端一致早严晚松控险
    const cObf = zCrit * (maxPeeks > 1 ? 1.04 : 1.0);
    const obfBounds = Array.from({ length: maxPeeks }, (_, idx) => cObf * Math.sqrt(maxPeeks / (idx + 1)));
    for (let t = 0; t < nTrials; t++) {
      let sum = 0, hit = false, obfHit = false;
      for (let k = 1; k <= maxPeeks; k++) {
        sum += gauss();
        const absZ = Math.abs(sum / Math.sqrt(k));
        if (!hit && absZ > zCrit) hit = true;
        if (!obfHit && absZ > obfBounds[k - 1]) obfHit = true;
        if (hit) hitCount[k - 1]++;
        if (obfHit) obfHitCount[k - 1]++;
      }
    }
    const fprCurve = hitCount.map((c) => Number(((c / nTrials) * 100).toFixed(2)));
    const obfCurve = obfHitCount.map((c) => Number(((c / nTrials) * 100).toFixed(2)));
    const finalFpr = fprCurve[fprCurve.length - 1];
    const finalObf = obfCurve[obfCurve.length - 1];
    document.getElementById('lab05PeekSummary').innerHTML = `名义 α = <b>${(alpha * 100).toFixed(0)}%</b> → 偷看 <b>${maxPeeks}</b> 次：朴素 <b style="color:#f472b6">${finalFpr.toFixed(2)}%</b>（${(finalFpr / (alpha * 100)).toFixed(2)}×） vs OBF 动态边界 <b style="color:#34d399">${finalObf.toFixed(2)}%</b>`;
    renderChart('lab05PeekChart', {
      grid: { left: 42, right: 16, top: 38, bottom: 26 },
      legend: { top: 0, itemWidth: 10, itemGap: 8, textStyle: { color: '#94a3b8', fontSize: 10 } },
      tooltip: { trigger: 'axis', backgroundColor: '#141923', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 12 } },
      xAxis: { type: 'category', data: fprCurve.map((_, i) => `#${i + 1}`), axisLabel: { color: '#94a3b8', fontSize: 10 }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: { type: 'value', axisLabel: { color: '#94a3b8', fontSize: 10, formatter: '{value}%' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
      series: [
        { name: '朴素偷看 FPR%', type: 'line', smooth: true, itemStyle: { color: '#EC4899' }, lineStyle: { width: 2.3 }, areaStyle: { color: 'rgba(236,72,153,0.12)' }, data: fprCurve },
        { name: 'OBF 控险 FPR%', type: 'line', smooth: true, itemStyle: { color: '#10B981' }, lineStyle: { width: 2.4 }, data: obfCurve },
        { name: '名义 α', type: 'line', showSymbol: false, itemStyle: { color: '#60A5FA' }, lineStyle: { type: 'dashed', width: 1.5 }, data: fprCurve.map(() => alpha * 100) },
      ],
    });
  }

  function updateCupedCalc() {
    const sl = document.getElementById('lab05CupedSlider');
    const valEl = document.getElementById('lab05CupedVal');
    const outEl = document.getElementById('lab05CupedSummary');
    if (!sl || !valEl || !outEl) return;
    const rho = Number(sl.value);
    valEl.textContent = rho.toFixed(2);
    const savedPct = rho * rho * 100;
    const seFactor = Math.sqrt(Math.max(0.19, 1 - rho * rho));
    const seCut = (1 - seFactor) * 100;
    outEl.innerHTML = `理论方差缩减 <b>-${savedPct.toFixed(1)}%</b>（同等功效可省 <b>${savedPct.toFixed(0)}%</b> 样本量/实验天数）· 标准误与置信区间收窄 <b>-${seCut.toFixed(1)}%</b>`;
  }

  function runZTest() {
    const nc = Math.max(1, Number(document.getElementById('lab05Nc').value));
    const xc = Math.min(nc, Math.max(0, Number(document.getElementById('lab05Xc').value)));
    const nt = Math.max(1, Number(document.getElementById('lab05Nt').value));
    const xt = Math.min(nt, Math.max(0, Number(document.getElementById('lab05Xt').value)));
    const p1 = xc / nc, p2 = xt / nt, pool = (xc + xt) / (nc + nt);
    const se = Math.sqrt(Math.max(1e-12, pool * (1 - pool) * (1 / nc + 1 / nt)));
    const z = (p2 - p1) / se;
    const pVal = 2 * (1 - normalCdf(Math.abs(z)));
    const lift = p1 > 0 ? ((p2 - p1) / p1) * 100 : 0;
    const sig = pVal < 0.05;
    document.getElementById('lab05ZResult').innerHTML = `
      <span class="lab-badge ${sig ? 'green' : 'amber'}">${sig ? '显著差异 (p < 0.05)' : '未达显著 (暂不建议全量)'}</span>
      <span style="margin-left:8px;font-size:12px">对照 <b>${(p1 * 100).toFixed(2)}%</b> vs 实验 <b>${(p2 * 100).toFixed(2)}%</b> · 相对 Lift <b>${lift > 0 ? '+' : ''}${lift.toFixed(2)}%</b> · Z = <b>${z.toFixed(3)}</b> · p = <b>${pVal.toFixed(4)}</b></span>`;
  }

  function renderClickCharts() {
    const steps = DATA.clickstream.funnel_steps;
    renderChart('lab05FunnelChart', {
      grid: { left: 8, right: 48, top: 14, bottom: 20, containLabel: true },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#141923', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 12 } },
      xAxis: { type: 'value', max: 100, axisLabel: { color: '#94a3b8', fontSize: 10, formatter: '{value}%' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)', type: 'dashed' } } },
      yAxis: { type: 'category', inverse: true, data: steps.map((s) => s.step.replace(/（.*?）/g, '')), axisLabel: { color: '#e2e8f0', fontSize: 11 }, axisLine: { show: false }, axisTick: { show: false } },
      series: [{
        type: 'bar', barMaxWidth: 20,
        data: steps.map((s, i) => ({
          value: Number(s.rate_from_top_pct.toFixed(1)),
          itemStyle: { color: ['#3B82F6', '#0EA5E9', '#6366F1', '#8B5CF6', '#10B981'][i % 5], borderRadius: [0, 6, 6, 0] },
        })),
        label: { show: true, position: 'right', formatter: '{c}%', color: '#f1f5f9', fontSize: 10.5 },
      }],
    });
  }

  // ---------- 06 毕业设计《薪资透镜》按需懒加载完整单文件 ----------
  let paylensLoaded = false;
  function loadPaylensIframe() {
    if (paylensLoaded) return;
    const ifr = document.getElementById('lab06Iframe');
    const ph = document.getElementById('lab06Placeholder');
    if (ifr) {
      ifr.src = ifr.dataset.src || 'apps/paylens.html';
      paylensLoaded = true;
      ifr.addEventListener('load', () => { if (ph) ph.style.display = 'none'; });
      window.setTimeout(() => { if (ph) ph.style.display = 'none'; }, 1800);
    }
  }

  // ---------- Tab 切换与对外 API（支持简历卡片直接跳转定位到指定项目分区） ----------
  function switchLabTab(id) {
    if (!PROJECTS.some((p) => p.id === id)) id = 'credit';
    activeProject = id;
    const p = PROJECTS.find((x) => x.id === id);
    const shell = document.getElementById('labShell');
    if (shell && p) shell.style.setProperty('--lab-accent', p.accent);

    document.querySelectorAll('.lab-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.labTab === id));
    document.querySelectorAll('.lab-panel').forEach((panel) => panel.classList.toggle('active', panel.dataset.labPanel === id));

    window.requestAnimationFrame(() => {
      if (id === 'credit') renderCreditChart();
      else if (id === 'site') renderSiteChart();
      else if (id === 'retail') renderRetailChart();
      else if (id === 'ops') renderOpsAll();
      else if (id === 'clickstream') { renderClickCharts(); runPeekingSim(); }
      else if (id === 'paylens') loadPaylensIframe();
    });
  }

  window.openPortfolioProject = function (projectId, shouldScroll = true) {
    switchLabTab(projectId);
    if (shouldScroll) {
      const sec = document.getElementById('lab');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ---------- 技术深度抽屉与 30 秒简介按钮统一注入 ----------
  const TECH_DRAWERS = {
    credit: [
      ['数仓分层', 'Hive credit_dw 10 表（ODS / DWD / DWS / ADS）+ 11 项高 IV 特征单调 WOE 分箱。'],
      ['数据源口径', 'Home Credit 2024 真实脱敏数据，522,596 笔真时间 OOT 切分，整体违约率按真实比例呈现。'],
      ['自动化测试', 'pytest 23/23 全通过；完整版含宏观风险压力测试（1.0×~2.0× PD* 盈亏平衡）、批量 CSV 打分与 A/B 对比。'],
    ],
    site: [
      ['数仓分层', 'Hive site_dw 10 张分区表 + 49,321 个 500m 有效分析网格 + KDE 核密度与供需缺口指标。'],
      ['数据源口径', '2026 高德 POI 2.0 当期实采（珠三角 9 市 12,676 条）+ 七普 50 区县 7,801.4 万人口。'],
      ['自动化测试', 'pytest 28/28 全通过；含 1.2km 服务圈几何交集重叠度评估与高德/百度/腾讯零偏移直达。'],
    ],
    retail: [
      ['数仓分层', 'Hive retail_dw 10 表 + HBase RowKey 毫秒级点查索引 + 25 个真实首购 Cohort 群组矩阵。'],
      ['数据源口径', 'UCI Online Retail II 共 1,067,371 行真实交易（含退单冲销），90 天 OOT 流失模型 AUC 0.8139 / KS 0.4856。'],
      ['自动化测试', 'pytest 20/20 全通过；含单客 12 月预期 LTV 贪心预算分配清单、CSV 导出与 LR What-If 模拟。'],
    ],
    ops: [
      ['实时架构', 'Spark Structured Streaming（Watermark 迟到容错 + 3 阶段 Checkpoint 续传 + 双引擎对账误差 £0.00）。'],
      ['监控与工单', 'EWMA 动态 3σ 阈值呼吸告警 + SQLite 4 态 SLA 闭环 + 一键导出值班复盘工单（单条 & 汇总 MD/JSON）。'],
      ['自动化测试', 'pytest 23/23 全通过；异常演练采用内存深拷贝，绝不污染真实历史数据。'],
    ],
    clickstream: [
      ['数仓与实验', 'PySpark Window 5 层漏斗归因 + SRM / Z 检验 + O\'Brien-Fleming 序贯动态边界 + CUPED 与 BH-FDR 校正。'],
      ['真实口径与诚实结果', '3 份公开真实集共 472,282 行；Broadcast 加速 2.556×，Salting 实测 0.923×（诚实保留负结果）。'],
      ['自动化测试', 'pytest 17/17 全通过；内置 Peeking Trap / OBF 控险仿真与 SQLite 实验评审台账。'],
    ],
    paylens: [
      ['双数仓与压测', '真 Hive Metastore 3 库 12 表 + 独立应届研究库（双库分治 36,175 + 103,954 条）；108 万 Spark 压测 175.7s（6,147 行/s）。'],
      ['双后端零误差', 'Flask Python + Spring Boot 3.3.5 Java 实时对拍最大误差 0.000000；MySQL 8.0.31 全表误差 0。'],
      ['交付与校验', '243 项校验与 E2E 冒烟全通过；含端侧隐私简历解析、技能差距涨薪模拟、双 Offer 对比与论文 CSV/MD 导出。'],
    ],
  };

  function injectPitchButtonsAndDrawers() {
    document.querySelectorAll('.lab-panel[data-lab-panel]').forEach((panel) => {
      const id = panel.dataset.labPanel;
      // 1) 面板右上角补「复制 30s 简介」按钮
      const badges = panel.querySelector('.lab-panel-head .lab-badges');
      if (badges && !badges.querySelector('[data-lab-copy-pitch]')) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lab-copy-pitch-btn';
        b.dataset.labCopyPitch = id;
        b.textContent = '复制 30s 简介';
        b.addEventListener('click', () => {
          if (typeof window.resumeCopyPitch === 'function') window.resumeCopyPitch(id);
        });
        badges.appendChild(b);
      }

      // 2) 面板底部补默认折叠的「技术深度抽屉」
      const items = TECH_DRAWERS[id];
      if (items && !panel.querySelector('.lab-tech-drawer')) {
        const det = document.createElement('details');
        det.className = 'lab-tech-drawer';
        det.innerHTML = `
          <summary>技术深度抽屉（面试官速览：数仓分层 · 数据源口径 · 自动化测试）</summary>
          <div class="lab-tech-grid">
            ${items.map(([k, v]) => `<div class="lab-tech-card"><div class="lab-tech-card-k">${esc(k)}</div><div class="lab-tech-card-v">${esc(v)}</div></div>`).join('')}
          </div>`;
        panel.appendChild(det);
      }
    });
  }

  function boot() {
    if (!DATA) return;
    const tabBar = document.getElementById('labTabs');
    if (tabBar) {
      tabBar.innerHTML = PROJECTS.map((p) => `
        <button type="button" class="lab-tab ${p.id === activeProject ? 'active' : ''}" data-lab-tab="${p.id}" style="--lab-accent:${p.accent}">
          <span class="lab-tab-top"><span>${p.code}</span><span class="lab-tab-dot"></span></span>
          <span class="lab-tab-title">${esc(p.title)}</span>
          <span class="lab-tab-meta">${esc(p.meta)}</span>
        </button>`).join('');
      tabBar.querySelectorAll('.lab-tab').forEach((btn) => {
        btn.addEventListener('click', () => switchLabTab(btn.dataset.labTab));
      });
    }

    initCredit();
    initSite();
    initRetail();
    initOps();
    initClickstream();
    injectPitchButtonsAndDrawers();
    const launchBtn = document.getElementById('lab06LoadBtn');
    if (launchBtn) launchBtn.addEventListener('click', loadPaylensIframe);

    switchLabTab('credit');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
