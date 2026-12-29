/**
 * MedScore CĐHA — Modular Tool Registry & Application Core
 * Cho phép mở rộng thêm các thang điểm mới mà không cần sửa lõi ứng dụng.
 */
(function (global) {
  'use strict';

  const tools = [];
  let activeToolId = null;
  let activeCleanup = null;
  let activeModality = 'ALL';

  const THEME_STORAGE_KEY = 'medscore_theme_v1';

  const DEFAULT_MODALITIES = {
    aspects: ['CT', 'MRI'],
    'ich-score': ['CT'],
    'aast-liver-spleen': ['CT'],
    wells: ['US', 'CT'],
    pancreatitis: ['CT'],
    'ao-ota': ['X-Ray', 'CT'],
    'ficat-arlet': ['X-Ray', 'MRI'],
    'lung-rads': ['CT'],
    'li-rads': ['CT', 'MRI'],
    'pi-rads': ['MRI'],
    'o-rads': ['US', 'MRI']
  };

  function getToolModalities(tool) {
    if (Array.isArray(tool.modalities) && tool.modalities.length) return tool.modalities;
    return DEFAULT_MODALITIES[tool.id] || [];
  }

  function register(toolConfig) {
    if (!toolConfig || !toolConfig.id) {
      throw new Error('MedTools.register: thiếu trường id');
    }
    const existingIdx = tools.findIndex((t) => t.id === toolConfig.id);
    if (existingIdx >= 0) {
      tools[existingIdx] = toolConfig;
    } else {
      tools.push(toolConfig);
    }
  }

  function getTools() {
    return tools.slice();
  }

  function getToolById(id) {
    return tools.find((t) => t.id === id) || null;
  }

  function showToast(message, durationMs) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, durationMs || 2200);
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg || 'Đã sao chép vào bộ nhớ tạm');
      return true;
    } catch (err) {
      showToast('Không thể tự động sao chép — vui lòng chọn văn bản và nhấn Ctrl+C');
      return false;
    }
  }

  function setLivePill(html, toneClass) {
    const pill = document.getElementById('topbarLivePill');
    if (!pill) return;
    pill.className = 'topbar-live-pill' + (toneClass ? ' ' + toneClass : '');
    pill.innerHTML = html || '';
  }

  function renderSidebar(filterText) {
    const nav = document.getElementById('toolNav');
    if (!nav) return;

    const q = (filterText || '').trim().toLowerCase();
    const filtered = tools.filter((t) => {
      const mods = getToolModalities(t);
      if (activeModality !== 'ALL' && !mods.includes(activeModality)) {
        return false;
      }
      if (!q) return true;
      const hay = [t.name, t.shortName, t.category, t.description, mods.join(' '), (t.keywords || []).join(' ')]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    // Group by category
    const groups = new Map();
    filtered.forEach((tool) => {
      const cat = tool.category || 'Khác';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(tool);
    });

    if (groups.size === 0) {
      nav.innerHTML = '<div style="padding:14px;color:var(--text-muted);font-size:12.5px;">Không tìm thấy thang điểm phù hợp.</div>';
      return;
    }

    let html = '';
    groups.forEach((items, category) => {
      html += `<div class="nav-group"><div class="nav-group-label">${escapeHtml(category)} (${items.length})</div>`;
      items.forEach((tool) => {
        const isActive = tool.id === activeToolId;
        const mods = getToolModalities(tool);
        const modTagsHtml = mods.length
          ? `<span class="nav-mod-tags">${mods.map((m) => `<span class="nav-mod-tag">${escapeHtml(m)}</span>`).join('')}</span>`
          : '';
        const badgeHtml = tool.status === 'ready'
          ? '<span class="nav-pill nav-pill-ready">Sẵn sàng</span>'
          : '<span class="nav-pill nav-pill-soon">Mở rộng</span>';
        html += `
          <button type="button" class="nav-item ${isActive ? 'active' : ''}" data-tool-id="${escapeHtml(tool.id)}">
            <span class="nav-item-main">
              <span class="nav-item-name">${escapeHtml(tool.shortName || tool.name)}</span>
              <span class="nav-item-desc">${escapeHtml(tool.description || '')}</span>
              ${modTagsHtml}
            </span>
            ${badgeHtml}
          </button>
        `;
      });
      html += '</div>';
    });

    nav.innerHTML = html;

    nav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectTool(btn.getAttribute('data-tool-id'));
        closeMobileSidebar();
      });
    });
  }

  function selectTool(toolId) {
    const tool = getToolById(toolId) || tools[0];
    if (!tool) return;

    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch (e) {
        console.error(e);
      }
      activeCleanup = null;
    }

    activeToolId = tool.id;
    setLivePill('');

    const titleEl = document.getElementById('activeToolTitle');
    const catEl = document.getElementById('activeToolCategory');
    if (titleEl) titleEl.textContent = tool.name;
    if (catEl) catEl.textContent = tool.category || 'Thang điểm y khoa';

    const mount = document.getElementById('toolMount');
    if (mount) {
      mount.innerHTML = '';
      const cleanup = tool.mount(mount, {
        showToast,
        copyToClipboard,
        setLivePill,
        selectTool
      });
      if (typeof cleanup === 'function') {
        activeCleanup = cleanup;
      }
    }

    if (window.location.hash !== '#' + tool.id) {
      try {
        history.replaceState(null, '', '#' + tool.id);
      } catch (e) {
        // Ignore on restricted file:// environments
      }
    }

    const searchInput = document.getElementById('toolSearchInput');
    renderSidebar(searchInput ? searchInput.value : '');
  }

  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch (e) {}

    const label = document.getElementById('themeLabel');
    const icon = document.getElementById('themeIcon');
    if (label) {
      label.textContent = resolved === 'dark' ? 'Chế độ Sáng' : 'Chế độ PACS (Tối)';
    }
    if (icon) {
      icon.innerHTML = resolved === 'dark'
        ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
        : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  function initTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
    } catch (e) {}
    applyTheme(saved);

    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(cur === 'dark' ? 'light' : 'dark');
      });
    }
  }

  function openMobileSidebar() {
    const sb = document.getElementById('appSidebar');
    const ov = document.getElementById('sidebarOverlay');
    if (sb) sb.classList.add('open');
    if (ov) ov.classList.add('open');
  }

  function closeMobileSidebar() {
    const sb = document.getElementById('appSidebar');
    const ov = document.getElementById('sidebarOverlay');
    if (sb) sb.classList.remove('open');
    if (ov) ov.classList.remove('open');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function init() {
    initTheme();

    const searchInput = document.getElementById('toolSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => renderSidebar(e.target.value));
    }

    const modFilter = document.getElementById('modalityFilter');
    if (modFilter) {
      modFilter.querySelectorAll('[data-mod-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeModality = btn.getAttribute('data-mod-filter') || 'ALL';
          modFilter.querySelectorAll('[data-mod-filter]').forEach((b) => b.classList.toggle('active', b === btn));
          renderSidebar(searchInput ? searchInput.value : '');
        });
      });
    }

    const openBtn = document.getElementById('openSidebarBtn');
    const closeBtn = document.getElementById('closeSidebarBtn');
    const overlay = document.getElementById('sidebarOverlay');
    if (openBtn) openBtn.addEventListener('click', openMobileSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileSidebar);
    if (overlay) overlay.addEventListener('click', closeMobileSidebar);

    const hashId = (window.location.hash || '').replace(/^#/, '');
    const initialTool = getToolById(hashId) || tools[0];
    if (initialTool) {
      selectTool(initialTool.id);
    }

    window.addEventListener('hashchange', () => {
      const targetId = (window.location.hash || '').replace(/^#/, '');
      if (targetId && targetId !== activeToolId && getToolById(targetId)) {
        selectTool(targetId);
      }
    });
  }

  global.MedTools = {
    register,
    getTools,
    getToolById,
    selectTool,
    showToast,
    copyToClipboard,
    escapeHtml,
    init
  };
})(window);
