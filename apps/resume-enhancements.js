/**
 * 个人简历站交互增强引擎（零构建纯原生 JS）：
 * 1. 全站明暗主题切换（持久化 localStorage['resume_theme']）
 * 2. #capstone 术语 ⓘ 提示气泡（悬停/点击弹出，自适应视口，Esc/点击空白关闭）
 * 3. 可拖拽 + 明暗黑白互换 EyeTracker 导览挂件（复刻 EyeTrackerBot.tsx）
 * 4. 投递岗位视角高亮筛选（#galleryRoleFilter）与精简速览模式
 * 5. 全局复制 30 秒简介辅助
 */
(function () {
  'use strict';

  const THEME_KEY = 'resume_theme';
  const EYE_POS_KEY = 'resume_eyetracker_pos_v1';
  const HR_KEY = 'resume_hr_concise';

  const EYE_PROJECTS = [
    { id: 'credit', code: '01', name: '信贷标尺', color: '#E85D3F' },
    { id: 'site', code: '02', name: '网点罗盘', color: '#65A30D' },
    { id: 'retail', code: '03', name: '留存雷达', color: '#059669' },
    { id: 'ops', code: '04', name: '交易哨兵', color: '#0891B2' },
    { id: 'clickstream', code: '05', name: '实验天平', color: '#2563EB' },
    { id: 'paylens', code: '06', name: '薪资透镜', color: '#7C3AED' },
  ];

  const ROLE_CONFIG = {
    all: {
      hint: '展示全部 6 大作品，点击卡片左下按钮复制 30 秒简介，点击卡片直达下方交互实验室。',
    },
    da: {
      hint: '推荐重点查看：03 留存雷达、05 实验天平、06 薪资透镜（兼顾 01/02/04 业务洞察与指标分析）。',
    },
    risk: {
      hint: '推荐重点查看：01 信贷标尺、02 网点罗盘（金融信用评分卡 + 珠三角地理选址决策闭环）。',
    },
    de: {
      hint: '推荐重点查看：04 交易哨兵、03 留存雷达、06 薪资透镜（Spark 实时流 / Hive 分层 / 百万压测与双端对拍）。',
    },
  };

  function toast(msg) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
      return;
    }
    const el = document.getElementById('appleToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__appleToastTimer);
    window.__appleToastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (__) {}
      ta.remove();
    }
    toast(label ? `已复制${label}` : '已复制到剪贴板');
  }
  window.resumeCopyPitch = function (projectId) {
    const map = window.RESUME_PITCH_MAP || {};
    const txt = map[projectId];
    if (!txt) {
      toast('暂未找到该项目简介');
      return;
    }
    copyText(txt, ' 30 秒项目简介（可直接分享或复述）');
  };

  // ---------- 1. 全站明暗主题切换 ----------
  function applyTheme(dark, persist) {
    const isDark = Boolean(dark);
    document.documentElement.classList.toggle('theme-dark', isDark);
    const navBtn = document.getElementById('themeToggleBtn');
    if (navBtn) {
      navBtn.setAttribute('aria-pressed', String(isDark));
      navBtn.setAttribute('title', isDark ? '切换为明亮模式' : '切换为暗黑模式');
    }
    const eyeThemeBtn = document.getElementById('eyeThemeToggleBtn');
    if (eyeThemeBtn) {
      eyeThemeBtn.textContent = isDark ? '☀ 亮色模式' : '☾ 暗黑模式';
      eyeThemeBtn.classList.toggle('active', isDark);
    }
    if (persist) {
      try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (_) {}
    }
  }

  function initTheme() {
    let saved = 'light';
    try { saved = localStorage.getItem(THEME_KEY) || 'light'; } catch (_) {}
    applyTheme(saved === 'dark', false);
    const navBtn = document.getElementById('themeToggleBtn');
    if (navBtn) {
      navBtn.addEventListener('click', () => {
        applyTheme(!document.documentElement.classList.contains('theme-dark'), true);
      });
    }
  }

  // ---------- 2. 精简速览模式 ----------
  function applyHrMode(on, persist) {
    const active = Boolean(on);
    document.documentElement.classList.toggle('hr-concise-mode', active);
    const btn = document.getElementById('eyeHrToggleBtn');
    if (btn) {
      btn.textContent = active ? '✓ 精简速览' : '精简速览';
      btn.classList.toggle('active', active);
    }
    if (persist) {
      try { localStorage.setItem(HR_KEY, active ? '1' : '0'); } catch (_) {}
    }
  }

  // ---------- 3. 投递岗位视角筛选（#galleryRoleFilter · 自动滚动定位至最近匹配作品） ----------
  function initRoleFilter() {
    const bar = document.getElementById('galleryRoleFilter');
    if (!bar) return;
    const pills = Array.from(bar.querySelectorAll('.role-pill'));
    const hintEl = document.getElementById('roleFilterHint');
    const galleryTrack = document.getElementById('gallery');
    const galleryViewport = document.querySelector('#gallery .gallery-viewport');
    const galleryRail = document.getElementById('galleryRail');

    function scrollToNearestMatch(role) {
      if (role === 'all' || !galleryRail) return;
      const cards = Array.from(galleryRail.querySelectorAll('.apple-proj-card'));
      const matched = cards.filter((c) => (c.dataset.roles || '').split(',').includes(role));
      if (!matched.length) return;

      const vpRect = (galleryViewport || galleryRail).getBoundingClientRect();
      const vpCenter = vpRect.left + vpRect.width / 2;

      // 若所有匹配卡均已完全可见则不动；否则优先将首个匹配卡（若数量<=2且同屏放得下）或最近的匹配卡完整拉入视野
      let anyFullyVisible = false;
      matched.forEach((card) => {
        const cr = card.getBoundingClientRect();
        if (cr.left >= vpRect.left + 8 && cr.right <= vpRect.right - 8) {
          anyFullyVisible = true;
        }
      });
      if (anyFullyVisible) return;

      let bestCard = matched[0];
      if (matched.length > 2) {
        let bestDist = Infinity;
        matched.forEach((card) => {
          const cr = card.getBoundingClientRect();
          const d = Math.abs(cr.left + cr.width / 2 - vpCenter);
          if (d < bestDist) {
            bestDist = d;
            bestCard = card;
          }
        });
      }

      if (window.innerWidth <= 960 && galleryViewport) {
        const targetLeft = Math.max(0, bestCard.offsetLeft - 20);
        galleryViewport.scrollTo({ left: targetLeft, behavior: 'smooth' });
        return;
      }

      if (!galleryTrack) return;
      const maxTranslate = Math.max(1, galleryRail.scrollWidth - window.innerWidth + 48);
      const padLeft = parseFloat(getComputedStyle(galleryRail).paddingLeft) || 28;
      // 目标：让该卡片尽量靠左留出舒适边距，同时尽可能把同组另一张匹配卡也带入视野
      const desiredOffset = Math.max(0, bestCard.offsetLeft - padLeft);
      const ratio = Math.max(0, Math.min(1, desiredOffset / maxTranslate));
      const scrollable = Math.max(0, galleryTrack.offsetHeight - window.innerHeight);
      const targetY = galleryTrack.offsetTop + ratio * scrollable;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }

    function setRole(role, shouldScroll) {
      pills.forEach((p) => p.classList.toggle('active', p.dataset.role === role));
      if (hintEl && ROLE_CONFIG[role]) {
        hintEl.textContent = ROLE_CONFIG[role].hint;
      }
      const cards = document.querySelectorAll('#galleryRail .apple-proj-card');
      cards.forEach((card) => {
        const roles = (card.dataset.roles || '').split(',').filter(Boolean);
        if (role === 'all') {
          card.classList.remove('role-match', 'role-dimmed');
        } else if (roles.includes(role)) {
          card.classList.add('role-match');
          card.classList.remove('role-dimmed');
        } else {
          card.classList.remove('role-match');
          card.classList.add('role-dimmed');
        }
      });
      if (shouldScroll) {
        window.requestAnimationFrame(() => scrollToNearestMatch(role));
      }
    }

    pills.forEach((p) => {
      p.addEventListener('click', () => setRole(p.dataset.role || 'all', true));
    });
    setRole('all', false);
  }

  // ---------- 4. #capstone 术语提示气泡（ⓘ） ----------
  function initTermTooltips() {
    const pop = document.createElement('div');
    pop.id = 'termTipPopover';
    pop.className = 'term-tip-popover';
    pop.setAttribute('role', 'tooltip');
    document.body.appendChild(pop);

    let activeBtn = null;

    function hide() {
      pop.classList.remove('show');
      if (activeBtn) {
        activeBtn.setAttribute('aria-expanded', 'false');
        activeBtn = null;
      }
    }

    function showFor(btn) {
      const tip = btn.dataset.tip || '';
      const term = btn.dataset.term || btn.textContent.replace('ⓘ', '').trim();
      if (!tip) return;
      pop.innerHTML = '';
      const titleEl = document.createElement('strong');
      titleEl.textContent = term;
      const bodyEl = document.createElement('span');
      bodyEl.textContent = tip;
      pop.appendChild(titleEl);
      pop.appendChild(bodyEl);
      pop.classList.add('show');

      if (activeBtn && activeBtn !== btn) activeBtn.setAttribute('aria-expanded', 'false');
      activeBtn = btn;
      btn.setAttribute('aria-expanded', 'true');

      // 测量位置并自适应视口防裁切
      const br = btn.getBoundingClientRect();
      const pr = pop.getBoundingClientRect();
      let left = br.left + br.width / 2 - pr.width / 2;
      left = Math.max(12, Math.min(window.innerWidth - pr.width - 12, left));
      let top = br.top - pr.height - 10;
      if (top < 68) {
        top = Math.min(window.innerHeight - pr.height - 12, br.bottom + 8);
      }
      pop.style.left = `${left.toFixed(1)}px`;
      pop.style.top = `${top.toFixed(1)}px`;
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.term-tip-btn');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        if (activeBtn === btn && pop.classList.contains('show')) hide();
        else showFor(btn);
        return;
      }
      if (!e.target.closest('#termTipPopover')) hide();
    });

    document.addEventListener('pointerover', (e) => {
      const btn = e.target.closest('.term-tip-btn');
      if (btn && window.matchMedia('(hover: hover)').matches) {
        showFor(btn);
      }
    });

    document.addEventListener('pointerout', (e) => {
      const btn = e.target.closest('.term-tip-btn');
      if (btn && window.matchMedia('(hover: hover)').matches) {
        const next = e.relatedTarget;
        if (!next || (!next.closest('.term-tip-btn') && !next.closest('#termTipPopover'))) {
          hide();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hide();
    });
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('resize', hide, { passive: true });
  }

  // ---------- 5. 可拖拽 + 明暗黑白互换 EyeTracker 导览挂件 ----------
  function initEyeTracker() {
    if (document.getElementById('resumeEyeTrackerDock')) return;

    const privatePhone = document.body.dataset.privatePhone || '';
    const dock = document.createElement('div');
    dock.id = 'resumeEyeTrackerDock';
    dock.className = 'resume-eye-dock';

    dock.innerHTML = `
      <button type="button" class="resume-eye-btn" id="resumeEyeBtn"
        title="点击打开导览助手 · 按住可拖拽 · 双击归位右下角"
        aria-label="简历导览助手（按住可拖拽，眼睛跟随鼠标）"
        aria-expanded="false">
        <div class="resume-eye-group" id="resumeEyeGroup">
          <span class="resume-eye-dot" id="resumeEyeL"></span>
          <span class="resume-eye-dot" id="resumeEyeR"></span>
        </div>
      </button>
      <div class="resume-eye-panel" id="resumeEyePanel" role="dialog" aria-label="快捷导览面板">
        <div class="eye-panel-head">
          <span>快捷导览助手</span>
          <button type="button" id="eyeCloseBtn" style="font-size:12px;color:#94a3b8;cursor:pointer" aria-label="关闭面板">✕</button>
        </div>
        <div class="eye-panel-toggles">
          <button type="button" class="eye-chip-btn" id="eyeThemeToggleBtn">☾ 暗黑模式</button>
          <button type="button" class="eye-chip-btn" id="eyeHrToggleBtn">精简速览</button>
        </div>
        <div class="eye-section-label">直达 6 大项目交互区</div>
        <div class="eye-proj-grid">
          ${EYE_PROJECTS.map(
            (p) => `<button type="button" class="eye-proj-btn" data-eye-proj="${p.id}">
              <span class="eye-proj-dot" style="background:${p.color}"></span>
              <span>${p.code} ${p.name}</span>
            </button>`
          ).join('')}
        </div>
        <div class="eye-section-label">常用操作</div>
        <div class="eye-actions-list">
          <button type="button" class="eye-act-btn" id="eyeCopyEmailBtn">复制邮箱</button>
          ${privatePhone ? '<button type="button" class="eye-act-btn" id="eyeCopyPhoneBtn">复制手机号</button>' : ''}
          <a class="eye-act-btn" href="resume.pdf" download="黎浚宇_个人简历.pdf">导出 PDF</a>
          <button type="button" class="eye-act-btn" id="eyeTopBtn">回到顶部</button>
          <button type="button" class="eye-act-btn" id="eyeResetPosBtn">挂件归位</button>
        </div>
      </div>
    `;

    document.body.appendChild(dock);

    const btn = document.getElementById('resumeEyeBtn');
    const panel = document.getElementById('resumeEyePanel');
    const eyeGroup = document.getElementById('resumeEyeGroup');
    const eyeR = document.getElementById('resumeEyeR');

    const SIZE = 52;
    const MARGIN = 12;

    function clampPos(x, y) {
      return {
        x: Math.max(MARGIN, Math.min(window.innerWidth - SIZE - MARGIN, x)),
        y: Math.max(MARGIN, Math.min(window.innerHeight - SIZE - MARGIN, y)),
      };
    }

    function applyPos(pos) {
      if (window.innerWidth <= 680) {
        dock.style.left = '';
        dock.style.top = '';
        dock.style.right = '';
        dock.style.bottom = '';
        return;
      }
      if (pos) {
        const c = clampPos(pos.x, pos.y);
        dock.style.left = `${c.x}px`;
        dock.style.top = `${c.y}px`;
        dock.style.right = 'auto';
        dock.style.bottom = 'auto';
      } else {
        dock.style.left = 'auto';
        dock.style.top = 'auto';
        dock.style.right = '22px';
        dock.style.bottom = '26px';
      }
      positionPanel();
    }

    function positionPanel() {
      const r = dock.getBoundingClientRect();
      const openUp = r.top > window.innerHeight * 0.48;
      const openLeft = r.left + r.width / 2 > window.innerWidth * 0.5;
      panel.style.top = openUp ? 'auto' : 'calc(100% + 10px)';
      panel.style.bottom = openUp ? 'calc(100% + 10px)' : 'auto';
      panel.style.left = openLeft ? 'auto' : '0';
      panel.style.right = openLeft ? '0' : 'auto';
    }

    let customPos = null;
    try {
      const raw = localStorage.getItem(EYE_POS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
          customPos = clampPos(parsed.x, parsed.y);
        }
      }
    } catch (_) {}
    applyPos(customPos);

    // 鼠标指针眼球追踪（RAF 平滑插值）
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let isDragging = false;
    const maxOffset = 7;

    function tickEye() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (eyeGroup) eyeGroup.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.08 || Math.abs(ty - cy) > 0.08) {
        raf = requestAnimationFrame(tickEye);
      } else {
        raf = 0;
      }
    }

    window.addEventListener(
      'pointermove',
      (e) => {
        if (isDragging) return;
        const rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const strength = Math.min(1, dist / 220);
        tx = (dx / dist) * maxOffset * strength;
        ty = (dy / dist) * maxOffset * strength;
        if (!raf) raf = requestAnimationFrame(tickEye);
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(tickEye);
    });

    // 拖拽移动与点击区分（5px 阈值）
    let dragStart = null;
    let moved = false;

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const r = dock.getBoundingClientRect();
      dragStart = { px: e.clientX, py: e.clientY, x: r.left, y: r.top };
      moved = false;
      if (window.innerWidth > 680) {
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    btn.addEventListener('pointermove', (e) => {
      if (!dragStart || window.innerWidth <= 680) return;
      const dx = e.clientX - dragStart.px;
      const dy = e.clientY - dragStart.py;
      if (!moved && Math.hypot(dx, dy) > 5) {
        moved = true;
        isDragging = true;
        btn.classList.add('dragging');
      }
      if (moved) {
        customPos = clampPos(dragStart.x + dx, dragStart.y + dy);
        applyPos(customPos);
      }
    });

    function endDrag(e) {
      if (!dragStart) return;
      try { btn.releasePointerCapture(e.pointerId); } catch (_) {}
      const wasMoved = moved;
      dragStart = null;
      moved = false;
      isDragging = false;
      btn.classList.remove('dragging');
      if (wasMoved && customPos) {
        try { localStorage.setItem(EYE_POS_KEY, JSON.stringify(customPos)); } catch (_) {}
      } else {
        // 短点击 -> 眨眼 + 开关面板
        eyeR.classList.add('wink');
        setTimeout(() => eyeR.classList.remove('wink'), 280);
        const nextOpen = !panel.classList.contains('open');
        positionPanel();
        panel.classList.toggle('open', nextOpen);
        btn.setAttribute('aria-expanded', String(nextOpen));
      }
    }

    btn.addEventListener('pointerup', endDrag);
    btn.addEventListener('pointercancel', () => {
      dragStart = null;
      moved = false;
      isDragging = false;
      btn.classList.remove('dragging');
    });

    function resetPos() {
      customPos = null;
      try { localStorage.removeItem(EYE_POS_KEY); } catch (_) {}
      applyPos(null);
      toast('导览助手已归位右下角');
    }

    btn.addEventListener('dblclick', (e) => {
      e.preventDefault();
      resetPos();
    });

    window.addEventListener('resize', () => {
      if (customPos) {
        customPos = clampPos(customPos.x, customPos.y);
        applyPos(customPos);
      }
    });

    // 面板交互按钮
    function closePanel() {
      panel.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }

    document.getElementById('eyeCloseBtn').addEventListener('click', closePanel);
    document.getElementById('eyeThemeToggleBtn').addEventListener('click', () => {
      applyTheme(!document.documentElement.classList.contains('theme-dark'), true);
    });
    document.getElementById('eyeHrToggleBtn').addEventListener('click', () => {
      applyHrMode(!document.documentElement.classList.contains('hr-concise-mode'), true);
    });
    panel.querySelectorAll('[data-eye-proj]').forEach((b) => {
      b.addEventListener('click', () => {
        if (typeof window.openPortfolioProject === 'function') {
          window.openPortfolioProject(b.dataset.eyeProj, true);
        }
        closePanel();
      });
    });
    document.getElementById('eyeCopyEmailBtn').addEventListener('click', () => {
      copyText('206490694@qq.com', '邮箱：206490694@qq.com');
    });
    const phoneBtn = document.getElementById('eyeCopyPhoneBtn');
    if (phoneBtn && privatePhone) {
      phoneBtn.addEventListener('click', () => {
        copyText(privatePhone, `手机号：${privatePhone}`);
      });
    }
    document.getElementById('eyeTopBtn').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      closePanel();
    });
    document.getElementById('eyeResetPosBtn').addEventListener('click', () => {
      resetPos();
      closePanel();
    });

    // 点击空白或 Esc 关闭面板
    document.addEventListener('click', (e) => {
      if (panel.classList.contains('open') && !e.target.closest('#resumeEyeTrackerDock')) {
        closePanel();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });

    // 同步当前主题与精简速览模式状态
    applyTheme(document.documentElement.classList.contains('theme-dark'), false);
    let savedHr = false;
    try { savedHr = localStorage.getItem(HR_KEY) === '1'; } catch (_) {}
    applyHrMode(savedHr, false);
  }

  // ---------- 6. 移动端章节直达抽屉导航 ----------
  function initMobileNav() {
    const toggle = document.getElementById('mobileNavToggle');
    const drawer = document.getElementById('mobileNavDrawer');
    if (!toggle || !drawer) return;

    function closeDrawer() {
      drawer.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      toggle.setAttribute('aria-expanded', String(willOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('click', (e) => {
      if (!drawer.hidden && !e.target.closest('#appleNav')) closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) closeDrawer();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && !drawer.hidden) closeDrawer();
    });
  }

  function boot() {
    initTheme();
    initMobileNav();
    initRoleFilter();
    initTermTooltips();
    initEyeTracker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
