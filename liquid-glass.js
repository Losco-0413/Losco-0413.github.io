/* ============================================================================
   Apple iOS 26 Liquid Glass (液态玻璃) 交互物理引擎（零构建原生 ES5/ES6）
   挂载全局 window.LiquidGlass，自动增强：
   - SVG 轻折射滤镜注入与 Chromium 能力探测（非 Chromium 优雅降级）
   - 纵向滚动形变导航栏（Scroll-Driven Morphing Nav Bar）
   - 环境自适应深/浅色着色（Content-Aware Adaptive Tinting）
   - 横向液滴透镜滑块（Fluid Lens Indicator：2 阶弹簧物理 + 拖拽速度拉伸）
   - 交互式液态水滴滑块（LiquidSlider：按住膨胀 + 速度流光 + 释放回弹）
   - 原地液态膨胀菜单（Contextual Morphing Popover）
   ============================================================================ */
(function (global) {
  'use strict';

  const REDUCED_MOTION =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. 标记纯 GPU 合成高透液态玻璃就绪（避免 Chromium SVG backdrop-filter 合成阻塞）
  function injectOpticalSvgFilters() {
    if (!REDUCED_MOTION) {
      document.documentElement.classList.add('lg26-gpu-ready');
    }
  }

  // 2. 纵向滚动驱动导航栏形变 + 环境自适应深/浅色着色
  function initMorphingNav(options) {
    const opts = options || {};
    const navEl = document.querySelector(opts.selector || '.lg-nav, .apple-nav-inner');
    if (!navEl) return null;

    navEl.classList.add('lg26-refract-pill');
    const darkSelectors = opts.darkSelector || '.dark-flow-section, [data-lg-theme="dark"]';
    let lastY = global.scrollY || 0;
    let collapsed = false;
    let ticking = false;

    function checkAdaptiveTint() {
      const darkSections = document.querySelectorAll(darkSelectors);
      if (!darkSections.length) return;
      const navRect = navEl.getBoundingClientRect();
      const probeY = navRect.top + navRect.height * 0.55;
      let overDark = false;
      darkSections.forEach(sec => {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) overDark = true;
      });
      navEl.classList.toggle('lg26-adaptive-dark', overDark);
    }

    function onScrollFrame() {
      ticking = false;
      const y = global.scrollY || document.documentElement.scrollTop || 0;
      const dy = y - lastY;

      if (y < 76) {
        collapsed = false;
      } else if (dy > 7 && y > 130) {
        collapsed = true;
      } else if (dy < -5) {
        collapsed = false;
      }

      navEl.classList.toggle('lg26-collapsed', collapsed);
      checkAdaptiveTint();
      lastY = y;
    }

    function schedule() {
      if (!ticking) {
        ticking = true;
        global.requestAnimationFrame(onScrollFrame);
      }
    }

    // 悬停收缩胶囊时立即展开，方便随时切换
    navEl.addEventListener('pointerenter', () => {
      if (collapsed) {
        collapsed = false;
        navEl.classList.remove('lg26-collapsed');
      }
    });

    global.addEventListener('scroll', schedule, { passive: true });
    global.addEventListener('resize', checkAdaptiveTint, { passive: true });
    checkAdaptiveTint();

    return { navEl, refresh: checkAdaptiveTint };
  }

  // 3. 横向液滴透镜滑块（Fluid Lens Indicator：2 阶弹簧物理 + 拖拽/滑动速度拉伸）
  function enhanceFluidSegment(trackEl, itemSelector) {
    if (!trackEl || trackEl.dataset.lg26Fluid === '1') return null;
    trackEl.dataset.lg26Fluid = '1';
    trackEl.classList.add('lg26-fluid-track');

    const sel = itemSelector || '.lg-seg-btn, a, button, .lg26-seg-item';
    const lens = document.createElement('span');
    lens.className = 'lg26-lens';
    lens.setAttribute('aria-hidden', 'true');
    trackEl.insertBefore(lens, trackEl.firstChild);

    // 2 阶弹簧状态
    const state = {
      x: 0, y: 0, w: 0, h: 0,
      tx: 0, ty: 0, tw: 0, th: 0,
      vx: 0, vy: 0, vw: 0,
      inited: false,
      rafId: null,
      dragging: false,
      lastPointerX: 0,
    };

    const STIFF = 380;
    const DAMP = 27;

    function getItems() {
      return Array.from(trackEl.children).filter(el => el !== lens && el.matches && el.matches(sel));
    }

    function getActiveItem() {
      const items = getItems();
      return items.find(el => el.classList.contains('active')) || items[0] || null;
    }

    function measureItem(el) {
      if (!el) return null;
      const tr = trackEl.getBoundingClientRect();
      const ir = el.getBoundingClientRect();
      if (ir.width < 4 || ir.height < 4) return null;
      return {
        x: ir.left - tr.left,
        y: ir.top - tr.top,
        w: ir.width,
        h: ir.height,
      };
    }

    function applyTransform(sx, sy) {
      lens.style.width = Math.max(8, state.w).toFixed(2) + 'px';
      lens.style.height = Math.max(8, state.h).toFixed(2) + 'px';
      lens.style.transform =
        `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) scaleX(${sx.toFixed(3)}) scaleY(${sy.toFixed(3)})`;
    }

    function step() {
      const dt = 1 / 60;
      const ax = (state.tx - state.x) * STIFF - state.vx * DAMP;
      const ay = (state.ty - state.y) * STIFF - state.vy * DAMP;
      const aw = (state.tw - state.w) * STIFF - state.vw * DAMP;
      state.vx += ax * dt;
      state.vy += ay * dt;
      state.vw += aw * dt;
      state.x += state.vx * dt;
      state.y += state.vy * dt;
      state.w += state.vw * dt;
      state.h += (state.th - state.h) * 0.28;

      const speed = Math.min(1800, Math.abs(state.vx));
      const stretch = Math.min(0.24, (speed / 1400) * 0.24);
      const sx = 1 + stretch;
      const sy = 1 - stretch * 0.42;
      lens.classList.toggle('is-stretching', stretch > 0.025 || state.dragging);
      applyTransform(sx, sy);

      const settled =
        Math.abs(state.tx - state.x) < 0.25 &&
        Math.abs(state.ty - state.y) < 0.25 &&
        Math.abs(state.tw - state.w) < 0.25 &&
        Math.abs(state.vx) < 0.8;

      if (settled && !state.dragging) {
        state.x = state.tx;
        state.y = state.ty;
        state.w = state.tw;
        state.h = state.th;
        state.vx = state.vy = state.vw = 0;
        lens.classList.remove('is-stretching');
        applyTransform(1, 1);
        state.rafId = null;
        return;
      }
      state.rafId = global.requestAnimationFrame(step);
    }

    function moveTo(el, instant) {
      const m = measureItem(el);
      if (!m) {
        lens.style.opacity = '0';
        trackEl.classList.remove('has-lens');
        return;
      }
      lens.style.opacity = '1';
      trackEl.classList.add('has-lens');
      state.tx = m.x;
      state.ty = m.y;
      state.tw = m.w;
      state.th = m.h;
      if (instant || !state.inited || REDUCED_MOTION) {
        state.x = m.x;
        state.y = m.y;
        state.w = m.w;
        state.h = m.h;
        state.vx = state.vy = state.vw = 0;
        state.inited = true;
        applyTransform(1, 1);
        return;
      }
      if (!state.rafId) {
        state.rafId = global.requestAnimationFrame(step);
      }
    }

    function sync(instant) {
      moveTo(getActiveItem(), instant);
    }

    // 支持横向按住拖动/滑动切换选项（Swipe / Drag）
    trackEl.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      state.dragging = true;
      state.lastPointerX = e.clientX;
      lens.classList.add('is-stretching');
    });

    global.addEventListener('pointermove', e => {
      if (!state.dragging) return;
      const dx = Math.abs(e.clientX - state.lastPointerX);
      if (dx < 6) return;
      const items = getItems();
      for (let i = 0; i < items.length; i++) {
        const r = items[i].getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 18 && e.clientY <= r.bottom + 18) {
          if (!items[i].classList.contains('active')) {
            items[i].click();
          }
          break;
        }
      }
    }, { passive: true });

    global.addEventListener('pointerup', () => {
      if (state.dragging) {
        state.dragging = false;
        lens.classList.remove('is-stretching');
        sync(false);
      }
    });

    // 监听子项 class/节点变化（忽略 trackEl 与 lens 自身变更，杜绝观察器死循环）
    let moScheduled = false;
    const mo = new MutationObserver((records) => {
      const relevant = records.some(r => r.target !== trackEl && r.target !== lens);
      if (!relevant || moScheduled) return;
      moScheduled = true;
      global.requestAnimationFrame(() => {
        moScheduled = false;
        sync(false);
      });
    });
    mo.observe(trackEl, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    if (typeof ResizeObserver !== 'undefined') {
      let roScheduled = false;
      const ro = new ResizeObserver(() => {
        if (roScheduled) return;
        roScheduled = true;
        global.requestAnimationFrame(() => {
          roScheduled = false;
          sync(true);
        });
      });
      ro.observe(trackEl);
    }
    global.addEventListener('resize', () => sync(true), { passive: true });
    global.requestAnimationFrame(() => sync(true));
    setTimeout(() => sync(true), 240);

    return { sync, moveTo };
  }

  function initAllFluidSegments() {
    document.querySelectorAll('.lg-segment, .lg-nav-links, .nav-menu, [data-lg-fluid]').forEach(el => {
      if (document.documentElement.dataset.bilalGlass === '1' && el.classList.contains('nav-menu')) return;
      enhanceFluidSegment(el);
    });
  }

  // 4. 交互式液态水滴滑块（Interactive Liquid Slider & Scrubber）
  function initLiquidSlider(container, opts) {
    if (!container || container.dataset.lg26Slider === '1') return null;
    container.dataset.lg26Slider = '1';
    container.dataset.lg26Bound = '1';

    const min = Number(opts && opts.min != null ? opts.min : (container.dataset.min || 0));
    const max = Number(opts && opts.max != null ? opts.max : (container.dataset.max || 100));
    const stepVal = Number(opts && opts.step != null ? opts.step : (container.dataset.step || 1));
    let val = Number(opts && opts.value != null ? opts.value : (container.dataset.value || min));
    const format = (opts && opts.format) || (v => String(v));
    const onChange = (opts && opts.onChange) || null;

    const sliderEl = container.querySelector('.lg26-slider') || container;
    const fillEl = sliderEl.querySelector('.lg26-slider-fill');
    const thumbEl = sliderEl.querySelector('.lg26-slider-thumb');
    const valEl = container.querySelector('.lg26-slider-val');

    function clampSnap(v) {
      const c = Math.max(min, Math.min(max, v));
      const snapped = Math.round((c - min) / stepVal) * stepVal + min;
      return Number(snapped.toFixed(4));
    }

    function render(nextVal, emit, velocityX) {
      val = clampSnap(nextVal);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      if (fillEl) fillEl.style.width = pct.toFixed(2) + '%';
      if (thumbEl) {
        thumbEl.style.left = pct.toFixed(2) + '%';
        const tilt = Math.max(-0.18, Math.min(0.18, (velocityX || 0) * 0.008));
        const sx = 1 + Math.abs(tilt);
        const sy = 1 - Math.abs(tilt) * 0.35;
        thumbEl.style.transform = `translate(-50%, -50%) scaleX(${sx.toFixed(3)}) scaleY(${sy.toFixed(3)})`;
        thumbEl.style.setProperty('--lg-hx', (35 + tilt * 120).toFixed(1) + '%');
      }
      if (valEl) valEl.textContent = format(val);
      sliderEl.setAttribute('aria-valuenow', String(val));
      if (emit && typeof onChange === 'function') onChange(val);
    }

    let dragging = false;
    let lastX = 0;

    function updateFromClientX(clientX, emit) {
      const r = sliderEl.getBoundingClientRect();
      if (r.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      const vx = clientX - lastX;
      lastX = clientX;
      render(min + ratio * (max - min), emit, dragging ? vx : 0);
    }

    sliderEl.setAttribute('role', 'slider');
    sliderEl.setAttribute('tabindex', '0');
    sliderEl.setAttribute('aria-valuemin', String(min));
    sliderEl.setAttribute('aria-valuemax', String(max));

    sliderEl.addEventListener('pointerdown', e => {
      dragging = true;
      lastX = e.clientX;
      sliderEl.classList.add('dragging');
      if (sliderEl.setPointerCapture) sliderEl.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX, true);
    });

    sliderEl.addEventListener('pointermove', e => {
      if (!dragging) return;
      updateFromClientX(e.clientX, true);
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      sliderEl.classList.remove('dragging');
      render(val, false, 0);
    }
    sliderEl.addEventListener('pointerup', endDrag);
    sliderEl.addEventListener('pointercancel', endDrag);

    sliderEl.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        render(val + stepVal, true, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        render(val - stepVal, true, 0);
      }
    });

    render(val, false, 0);
    return {
      setValue: (v, emit = true) => render(v, emit, 0),
      getValue: () => val,
    };
  }

  // 5. 原地液态膨胀菜单（Contextual Morphing Popover）
  function initMorphingPopovers() {
    function closeAllPopovers() {
      document.querySelectorAll('.lg26-morph-anchor.open').forEach(a => {
        a.classList.remove('open');
        const tr = a.querySelector('[data-lg26-trigger]');
        if (tr) tr.setAttribute('aria-expanded', 'false');
      });
      document.querySelectorAll('.lg26-morph-menu.open').forEach(m => m.classList.remove('open'));
    }

    document.querySelectorAll('[data-lg26-popover]').forEach(anchor => {
      const trigger = anchor.querySelector('[data-lg26-trigger]');
      const menu = anchor.querySelector('.lg26-morph-menu');
      if (!trigger || !menu || trigger.dataset.lg26MorphBound === '1') return;
      trigger.dataset.lg26MorphBound = '1';
      trigger.addEventListener('click', e => {
        e.stopPropagation();
        const willOpen = !anchor.classList.contains('open');
        closeAllPopovers();
        if (willOpen) {
          anchor.classList.add('open');
          menu.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.querySelectorAll('[data-lg-morph-trigger]').forEach(btn => {
      if (btn.dataset.lg26MorphBound === '1') return;
      btn.dataset.lg26MorphBound = '1';
      const targetId = btn.getAttribute('data-lg-morph-trigger');
      const menu = document.getElementById(targetId);
      if (!menu) return;

      btn.addEventListener('click', e => {
        e.stopPropagation();
        const willOpen = !menu.classList.contains('open');
        closeAllPopovers();
        if (willOpen) menu.classList.add('open');
      });
    });

    if (!document.documentElement.dataset.lg26PopGlobal) {
      document.documentElement.dataset.lg26PopGlobal = '1';
      document.addEventListener('click', e => {
        if (e.target && e.target.closest && e.target.closest('.lg26-morph-menu, [data-lg26-trigger], [data-lg-morph-trigger]')) return;
        closeAllPopovers();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeAllPopovers();
      });
    }
  }

  // 6. 表面镜面高光追踪（给 .lg26-surface 注入 --lg-rx / --lg-ry）
  function initSurfaceSpecular() {
    if (REDUCED_MOTION || (global.matchMedia && !global.matchMedia('(pointer: fine)').matches)) return;
    document.addEventListener('pointermove', e => {
      const el = e.target && e.target.closest ? e.target.closest('.lg26-surface') : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--lg-rx', (e.clientX - r.left).toFixed(1) + 'px');
      el.style.setProperty('--lg-ry', (e.clientY - r.top).toFixed(1) + 'px');
    }, { passive: true });
  }

  function autoBoot() {
    injectOpticalSvgFilters();
    initMorphingNav();
    initAllFluidSegments();
    initMorphingPopovers();
    initSurfaceSpecular();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot);
  } else {
    autoBoot();
  }

  // 监听 Vue 动态挂载的 .lg-segment（rAF 节流，避免高频 DOM 变更重入）
  if (typeof MutationObserver !== 'undefined') {
    let bodyMoScheduled = false;
    const bodyMo = new MutationObserver((records) => {
      if (bodyMoScheduled) return;
      if (!records.some(r => r.addedNodes && r.addedNodes.length > 0)) return;
      bodyMoScheduled = true;
      global.requestAnimationFrame(() => {
        bodyMoScheduled = false;
        document.querySelectorAll('.lg-segment:not([data-lg26-fluid="1"])').forEach(el => {
          enhanceFluidSegment(el);
        });
      });
    });
    if (document.body) {
      bodyMo.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        bodyMo.observe(document.body, { childList: true, subtree: true });
      });
    }
  }

  global.LiquidGlass = {
    initMorphingNav,
    enhanceFluidSegment,
    initAllFluidSegments,
    initLiquidSlider,
    initMorphingPopovers,
  };
})(window);
