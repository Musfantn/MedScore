/**
 * MedScore CĐHA — Shared UI Helpers for Clinical & Radiology Scoring Tools
 */
(function (global) {
  'use strict';

  function esc(str) {
    return global.MedTools.escapeHtml(str);
  }

  function tierColorVar(tier) {
    switch (tier) {
      case 'good': return 'var(--score-good)';
      case 'mod': return 'var(--score-mod)';
      case 'large': return 'var(--score-large)';
      case 'severe': return 'var(--score-severe)';
      default: return 'var(--accent)';
    }
  }

  function renderResultHero(opts) {
    const tier = opts.tier || 'neutral';
    const metrics = Array.isArray(opts.metrics) ? opts.metrics : [];
    const pillHTML = opts.pillText
      ? `<span class="tier-pill" style="background:var(--bg-input);border:1px solid ${tierColorVar(tier)};color:${tierColorVar(tier)};font-size:11.5px;padding:3px 9px;">${esc(opts.pillText)}</span>`
      : '';
    const metricsHTML = metrics.length
      ? `<div class="metric-strip">${metrics
          .map(
            (m) => `
            <div class="metric-chip">
              <div class="metric-chip-label">${esc(m.label)}</div>
              <div class="metric-chip-value" style="${m.color ? 'color:' + m.color : ''}">${esc(m.value)}</div>
            </div>`
          )
          .join('')}</div>`
      : '';

    return `
      <section class="result-hero-card tier-${esc(tier)}">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div class="result-hero-title">${esc(opts.title || 'Kết quả')}</div>
            <div class="result-badge-lg">${esc(opts.bigText)}</div>
          </div>
          ${pillHTML}
        </div>
        ${opts.subText ? `<div class="result-hero-sub">${esc(opts.subText)}</div>` : ''}
        ${metricsHTML}
      </section>
    `;
  }

  function renderReportCard(opts) {
    const prefix = opts.idPrefix || 'med';
    const text = opts.text || '';
    const heading = opts.heading || 'Mẫu trả kết quả CĐHA (PACS / RIS)';
    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">${esc(heading)}</h2>
        </div>
        <div class="card-body">
          <textarea id="${prefix}ReportOutput" class="report-textarea" readonly aria-label="Nội dung báo cáo">${esc(text)}</textarea>
          <div class="report-actions">
            <button type="button" id="${prefix}CopyBtn" class="btn btn-primary" style="flex:1;">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              <span>Sao chép kết quả</span>
            </button>
            <button type="button" id="${prefix}PrintBtn" class="btn btn-secondary">In / PDF</button>
          </div>
        </div>
      </section>
    `;
  }

  function bindReportCard(container, idPrefix, ctx, copyMsg) {
    const ta = container.querySelector(`#${idPrefix}ReportOutput`);
    const copyBtn = container.querySelector(`#${idPrefix}CopyBtn`);
    const printBtn = container.querySelector(`#${idPrefix}PrintBtn`);
    if (copyBtn && ta) {
      copyBtn.addEventListener('click', () => {
        ctx.copyToClipboard(ta.value, copyMsg || 'Đã sao chép kết quả để dán vào PACS/RIS');
      });
    }
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  function bindTabs(container) {
    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        const section = btn.closest('.reference-section') || container;
        section.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        section.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === tabId));
      });
    });
  }

  function setSafeNum(val) {
    const n = parseFloat(val);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  global.MedUI = {
    esc,
    tierColorVar,
    renderResultHero,
    renderReportCard,
    bindReportCard,
    bindTabs,
    setSafeNum
  };
})(window);
