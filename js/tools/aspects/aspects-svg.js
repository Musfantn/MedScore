/**
 * Trình tạo sơ đồ giải phẫu lát cắt CT sọ não ngang chuẩn ASPECTS (Interactive Vector SVG)
 * - Hỗ trợ chọn ĐỒNG THỜI cả 2 bán cầu trên cùng 1 sơ đồ chung:
 *   + Bên TRÁI màn hình = Bán cầu PHẢI (P / R) của bệnh nhân
 *   + Bên PHẢI màn hình = Bán cầu TRÁI (T / L) của bệnh nhân
 * - Hỗ trợ 3 chế độ hiển thị:
 *   1. 'map'   — Vùng chuẩn (sơ đồ 2 tông vỏ não / dưới vỏ rõ nét)
 *   2. 'atlas' — Bản đồ màu (màu phân biệt từng vùng theo phong cách Radiopaedia / HSCC)
 *   3. 'ct'    — Viền PACS CT (mô phỏng CT cửa sổ đột quỵ với viền mảnh xanh/đỏ đối chiếu 2 bán cầu kiểu iBME)
 */
(function (global) {
  'use strict';

  const REGION_MAP = (global.AspectsData && global.AspectsData.REGION_MAP) || {};

  // Biên sọ ngoài & nhu mô não — Lát cắt nhân xám trung ương (Ganglionic)
  const GANGLIONIC_SKULL_OUTER =
    'M 180,26 C 242,26 296,60 315,126 C 328,172 329,224 313,274 C 294,332 244,364 180,364 C 116,364 66,332 47,274 C 31,224 32,172 45,126 C 64,60 118,26 180,26 Z';

  const GANGLIONIC_BRAIN_RIGHT_HALF =
    'M 180,41 C 234,41 282,71 300,131 C 312,174 313,221 298,268 C 281,320 237,349 180,349 Z';

  const GANGLIONIC_BRAIN_FULL =
    'M 180,41 C 234,41 282,71 300,131 C 312,174 313,221 298,268 C 281,320 237,349 180,349 C 123,349 79,320 62,268 C 47,221 48,174 60,131 C 78,71 126,41 180,41 Z';

  const GANGLIONIC_ANATOMY = {
    frontalHorn: 'M 182,118 C 194,116 206,112 211,116 C 214,120 207,134 198,146 C 192,154 186,158 182,159 Z',
    occipitalHorn: 'M 205,235 C 214,238 225,252 230,271 C 232,279 225,284 218,281 C 209,276 202,262 199,247 C 198,240 201,234 205,235 Z',
    thalamus: 'M 184,183 C 196,181 209,188 214,202 C 218,214 215,229 205,234 C 196,238 186,234 184,225 Z',
    sylvianFissure: 'M 278,136 C 280,158 281,184 278,214 C 277,220 275,224 272,226',
    acaBoundary: 'M 224,49 L 211,116',
    pcaBoundary: 'M 230,271 L 254,327'
  };

  const GANGLIONIC_REGIONS = [
    {
      id: 'M1',
      type: 'cortical',
      clip: true,
      path: 'M 224,42 L 320,42 L 320,144 L 276,144 C 272,135 264,132 252,132 L 222,126 L 211,116 Z',
      labelX: 266,
      labelY: 103
    },
    {
      id: 'M2',
      type: 'cortical',
      clip: true,
      path: 'M 277,144 L 320,144 L 320,222 L 276,222 C 280,200 281,170 277,144 Z',
      labelX: 294,
      labelY: 184
    },
    {
      id: 'M3',
      type: 'cortical',
      clip: true,
      path: 'M 276,222 L 320,222 L 320,340 L 254,332 L 230,271 C 237,258 248,242 263,231 Z',
      labelX: 274,
      labelY: 268
    },
    {
      id: 'I',
      type: 'cortical',
      clip: false,
      path: 'M 261,142 C 269,140 275,143 276,151 C 278,170 278,195 275,213 C 274,220 268,223 261,221 C 258,220 258,215 260,208 C 263,192 263,172 260,154 C 258,147 258,143 261,142 Z',
      labelX: 268,
      labelY: 182,
      smallLabel: true
    },
    {
      id: 'C',
      type: 'subcortical',
      clip: false,
      path: 'M 211,121 C 218,125 221,137 216,150 C 212,160 205,169 197,171 C 190,172 187,166 190,158 C 196,147 204,136 208,125 C 209,122 210,120 211,121 Z',
      labelX: 204,
      labelY: 149,
      smallLabel: true
    },
    {
      id: 'IC',
      type: 'subcortical',
      clip: false,
      path: 'M 225,134 L 234,140 L 217,175 L 234,218 L 222,226 L 204,177 Z',
      labelX: 215,
      labelY: 178,
      smallLabel: true
    },
    {
      id: 'L',
      type: 'subcortical',
      clip: false,
      path: 'M 237,143 C 248,146 256,162 256,181 C 256,199 249,213 237,216 L 222,175 Z',
      labelX: 242,
      labelY: 180,
      smallLabel: true
    }
  ];

  // Lát cắt trên nhân xám (Supraganglionic)
  const SUPRA_SKULL_OUTER =
    'M 180,34 C 238,34 288,68 307,130 C 319,173 320,221 305,268 C 287,323 240,354 180,354 C 120,354 73,323 55,268 C 40,221 41,173 53,130 C 72,68 122,34 180,34 Z';

  const SUPRA_BRAIN_FULL =
    'M 180,48 C 231,48 275,78 293,134 C 304,174 305,219 291,262 C 275,311 233,340 180,340 C 127,340 85,311 69,262 C 55,219 56,174 67,134 C 85,78 129,48 180,48 Z';

  const SUPRA_VENTRICLE_BODY =
    'M 185,126 C 194,121 206,125 211,139 C 216,158 217,214 212,243 C 209,259 197,266 188,261 C 183,257 183,242 184,220 C 185,186 184,154 183,136 C 183,130 184,127 185,126 Z';

  const SUPRA_REGIONS = [
    {
      id: 'M4',
      type: 'cortical',
      clip: true,
      path: 'M 222,44 L 315,44 L 315,152 L 222,152 C 220,124 220,86 222,44 Z',
      labelX: 256,
      labelY: 112
    },
    {
      id: 'M5',
      type: 'cortical',
      clip: true,
      path: 'M 222,152 L 315,152 L 315,232 L 222,232 Z',
      labelX: 263,
      labelY: 192
    },
    {
      id: 'M6',
      type: 'cortical',
      clip: true,
      path: 'M 222,232 L 315,232 L 315,342 L 246,336 L 220,262 Z',
      labelX: 258,
      labelY: 274
    }
  ];

  function buildRegionStyleAttr(regId, visualMode, isSelected, isHovered) {
    if (visualMode !== 'atlas' || isSelected || isHovered) return '';
    const meta = REGION_MAP[regId];
    if (!meta || !meta.atlasFill) return '';
    return `style="fill:${meta.atlasFill};stroke:${meta.atlasStroke};stroke-width:1.6;"`;
  }

  function isRegionHovered(hovered, hemi, id) {
    return Boolean(hovered && hovered.hemi === hemi && hovered.id === id);
  }

  function buildHemisphereRegions(regions, hemi, selectedSet, hovered, visualMode, clipId) {
    const isCtMode = visualMode === 'ct';
    const hemiLabelVi = hemi === 'right' ? 'phải' : 'trái';

    return regions
      .map((reg) => {
        const isSelected = selectedSet.has(reg.id);
        const isHovered = isRegionHovered(hovered, hemi, reg.id);
        const classes = [
          'aspects-region',
          reg.type,
          isCtMode ? 'ct-mode' : '',
          isSelected ? 'is-selected' : '',
          isHovered ? 'is-hovered' : ''
        ]
          .filter(Boolean)
          .join(' ');

        const clipAttr = reg.clip && clipId ? `clip-path="url(#${clipId})"` : '';
        const styleAttr = buildRegionStyleAttr(reg.id, visualMode, isSelected, isHovered);
        return `<path class="${classes}" data-hemi="${hemi}" data-region-id="${reg.id}" d="${reg.path}" ${clipAttr} ${styleAttr} role="button" tabindex="0" aria-label="Bán cầu ${hemiLabelVi} - Vùng ${reg.id}" aria-pressed="${isSelected}"/>`;
      })
      .join('');
  }

  function buildHemisphereLabels(regions, hemi, selectedSet) {
    const mapX = (x) => (hemi === 'right' ? 360 - x : x);
    return regions
      .map((reg) => {
        const isSelected = selectedSet.has(reg.id);
        const cls = ['region-svg-label', reg.smallLabel ? 'small' : '', isSelected ? 'is-selected' : '']
          .filter(Boolean)
          .join(' ');
        return `<text class="${cls}" data-label-hemi="${hemi}" data-label-id="${reg.id}" x="${mapX(reg.labelX)}" y="${reg.labelY}">${reg.id}</text>`;
      })
      .join('');
  }

  function renderGanglionicSVG(options) {
    const selectedRight = options.selectedRight || new Set();
    const selectedLeft = options.selectedLeft || new Set();
    const hovered = options.hovered || null;
    const visualMode = options.visualMode || 'map'; // 'map' | 'atlas' | 'ct'
    const isCtMode = visualMode === 'ct';

    const skullStroke = isCtMode ? '#e2e8f0' : '#475569';
    const skullWidth = isCtMode ? 9 : 6;
    const cortexRing = isCtMode ? 'rgba(186, 198, 214, 0.28)' : 'rgba(100, 116, 139, 0.14)';
    const brainFill = isCtMode ? 'url(#ctBrainGradG)' : '#152036';

    const rightRegionsMarkup = buildHemisphereRegions(
      GANGLIONIC_REGIONS,
      'right',
      selectedRight,
      hovered,
      visualMode,
      'brainClipGanglionic'
    );
    const leftRegionsMarkup = buildHemisphereRegions(
      GANGLIONIC_REGIONS,
      'left',
      selectedLeft,
      hovered,
      visualMode,
      'brainClipGanglionic'
    );

    const landmarksMarkup = `
      <path d="${GANGLIONIC_ANATOMY.sylvianFissure}" fill="none" stroke="rgba(5,8,17,0.85)" stroke-width="2.2" stroke-linecap="round" pointer-events="none"/>
      <path d="${GANGLIONIC_ANATOMY.thalamus}" fill="rgba(100,116,139,0.22)" stroke="rgba(148,163,184,0.42)" stroke-width="1" stroke-dasharray="2 2" pointer-events="none"/>
      <path d="${GANGLIONIC_ANATOMY.frontalHorn}" fill="#050811" stroke="rgba(148,163,184,0.38)" stroke-width="1" pointer-events="none"/>
      <path d="${GANGLIONIC_ANATOMY.occipitalHorn}" fill="#050811" stroke="rgba(148,163,184,0.38)" stroke-width="1" pointer-events="none"/>
    `;

    const rightLabelsMarkup = buildHemisphereLabels(GANGLIONIC_REGIONS, 'right', selectedRight);
    const leftLabelsMarkup = buildHemisphereLabels(GANGLIONIC_REGIONS, 'left', selectedLeft);

    const dicomOverlay = isCtMode
      ? '<text x="-18" y="378" font-size="9" font-family="Consolas,monospace" fill="rgba(148,163,184,0.82)">W:35 L:35 HU</text>'
      : '';

    const rightMarkerClass = selectedRight.size > 0 ? 'has-lesion' : 'active-side';
    const leftMarkerClass = selectedLeft.size > 0 ? 'has-lesion' : 'active-side';

    return `
      <svg viewBox="-24 0 408 390" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ lát cắt CT ngang nhân xám trung ương ASPECTS cả 2 bán cầu">
        <defs>
          <clipPath id="brainClipGanglionic">
            <path d="${GANGLIONIC_BRAIN_RIGHT_HALF}"/>
          </clipPath>
          <radialGradient id="ctBrainGradG" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="72%" stop-color="#475569"/>
            <stop offset="92%" stop-color="#64748b"/>
            <stop offset="100%" stop-color="#475569"/>
          </radialGradient>
        </defs>

        <!-- Vòm sọ (Calvarium) -->
        <path d="${GANGLIONIC_SKULL_OUTER}" fill="#050811" stroke="${skullStroke}" stroke-width="${skullWidth}"/>
        <!-- Nhu mô não -->
        <path d="${GANGLIONIC_BRAIN_FULL}" fill="${brainFill}" stroke="${cortexRing}" stroke-width="5"/>

        <!-- Liềm đại não / Rãnh liên bán cầu -->
        <line x1="180" y1="41" x2="180" y2="122" stroke="rgba(148,163,184,0.45)" stroke-width="1.4"/>
        <line x1="180" y1="262" x2="180" y2="349" stroke="rgba(148,163,184,0.45)" stroke-width="1.4"/>
        <!-- Não thất III -->
        <rect x="177.5" y="178" width="5" height="46" rx="2.5" fill="#050811" stroke="rgba(148,163,184,0.28)" stroke-width="0.8"/>

        <!-- Bán cầu PHẢI của bệnh nhân (bên TRÁI màn hình) -->
        <g transform="translate(360, 0) scale(-1, 1)">
          <path d="${GANGLIONIC_ANATOMY.acaBoundary}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>
          <path d="${GANGLIONIC_ANATOMY.pcaBoundary}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>
          ${rightRegionsMarkup}
          ${landmarksMarkup}
        </g>

        <!-- Bán cầu TRÁI của bệnh nhân (bên PHẢI màn hình) -->
        <g>
          <path d="${GANGLIONIC_ANATOMY.acaBoundary}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>
          <path d="${GANGLIONIC_ANATOMY.pcaBoundary}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>
          ${leftRegionsMarkup}
          ${landmarksMarkup}
        </g>

        <!-- Nhãn vùng không tính điểm (2 bán cầu) -->
        <text class="territory-hint" x="158" y="82">ACA</text>
        <text class="territory-hint" x="202" y="82">ACA</text>
        <text class="territory-hint" x="148" y="316">PCA</text>
        <text class="territory-hint" x="212" y="316">PCA</text>
        <text class="territory-hint" x="163" y="213" style="font-size:8px;">Đồi thị</text>
        <text class="territory-hint" x="197" y="213" style="font-size:8px;">Đồi thị</text>

        <!-- Nhãn 7 vùng ASPECTS xuôi chiều cả 2 bán cầu -->
        ${rightLabelsMarkup}
        ${leftLabelsMarkup}
        ${dicomOverlay}

        <!-- Nhãn định hướng giải phẫu chuẩn CĐHA -->
        <text class="orientation-marker" x="180" y="15" text-anchor="middle">TRƯỚC (A)</text>
        <text class="orientation-marker" x="180" y="383" text-anchor="middle">SAU (P)</text>
        <text class="orientation-marker ${rightMarkerClass}" x="-18" y="198" text-anchor="start">P (R)</text>
        <text class="orientation-marker ${leftMarkerClass}" x="378" y="198" text-anchor="end">T (L)</text>
      </svg>
    `;
  }

  function renderSupraganglionicSVG(options) {
    const selectedRight = options.selectedRight || new Set();
    const selectedLeft = options.selectedLeft || new Set();
    const hovered = options.hovered || null;
    const visualMode = options.visualMode || 'map';
    const isCtMode = visualMode === 'ct';

    const skullStroke = isCtMode ? '#e2e8f0' : '#475569';
    const skullWidth = isCtMode ? 9 : 6;
    const cortexRing = isCtMode ? 'rgba(186, 198, 214, 0.28)' : 'rgba(100, 116, 139, 0.14)';
    const brainFill = isCtMode ? 'url(#ctBrainGradS)' : '#152036';

    const rightRegionsMarkup = buildHemisphereRegions(
      SUPRA_REGIONS,
      'right',
      selectedRight,
      hovered,
      visualMode,
      'brainClipSupra'
    );
    const leftRegionsMarkup = buildHemisphereRegions(
      SUPRA_REGIONS,
      'left',
      selectedLeft,
      hovered,
      visualMode,
      'brainClipSupra'
    );

    const rightLabelsMarkup = buildHemisphereLabels(SUPRA_REGIONS, 'right', selectedRight);
    const leftLabelsMarkup = buildHemisphereLabels(SUPRA_REGIONS, 'left', selectedLeft);

    const dicomOverlay = isCtMode
      ? '<text x="-18" y="378" font-size="9" font-family="Consolas,monospace" fill="rgba(148,163,184,0.82)">W:35 L:35 HU</text>'
      : '';

    const rightMarkerClass = selectedRight.size > 0 ? 'has-lesion' : 'active-side';
    const leftMarkerClass = selectedLeft.size > 0 ? 'has-lesion' : 'active-side';

    return `
      <svg viewBox="-24 0 408 390" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ lát cắt CT ngang trên nhân xám ASPECTS cả 2 bán cầu">
        <defs>
          <clipPath id="brainClipSupra">
            <path d="M 180,48 C 231,48 275,78 293,134 C 304,174 305,219 291,262 C 275,311 233,340 180,340 Z"/>
          </clipPath>
          <radialGradient id="ctBrainGradS" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="72%" stop-color="#475569"/>
            <stop offset="92%" stop-color="#64748b"/>
            <stop offset="100%" stop-color="#475569"/>
          </radialGradient>
        </defs>

        <!-- Vòm sọ -->
        <path d="${SUPRA_SKULL_OUTER}" fill="#050811" stroke="${skullStroke}" stroke-width="${skullWidth}"/>
        <!-- Nhu mô não -->
        <path d="${SUPRA_BRAIN_FULL}" fill="${brainFill}" stroke="${cortexRing}" stroke-width="5"/>

        <!-- Đường giữa / Liềm đại não -->
        <line x1="180" y1="48" x2="180" y2="340" stroke="rgba(148,163,184,0.45)" stroke-width="1.4"/>

        <!-- Bán cầu PHẢI của bệnh nhân (bên TRÁI màn hình) -->
        <g transform="translate(360, 0) scale(-1, 1)">
          <path d="M 222,52 L 222,262 L 246,330" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>
          ${rightRegionsMarkup}
          <path d="${SUPRA_VENTRICLE_BODY}" fill="#050811" stroke="rgba(148,163,184,0.38)" stroke-width="1" pointer-events="none"/>
        </g>

        <!-- Bán cầu TRÁI của bệnh nhân (bên PHẢI màn hình) -->
        <g>
          <path d="M 222,52 L 222,262 L 246,330" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>
          ${leftRegionsMarkup}
          <path d="${SUPRA_VENTRICLE_BODY}" fill="#050811" stroke="rgba(148,163,184,0.38)" stroke-width="1" pointer-events="none"/>
        </g>

        <!-- Nhãn ACA & PCA (2 bán cầu) -->
        <text class="territory-hint" x="158" y="88">ACA</text>
        <text class="territory-hint" x="202" y="88">ACA</text>
        <text class="territory-hint" x="152" y="314">PCA</text>
        <text class="territory-hint" x="208" y="314">PCA</text>

        <!-- Nhãn M4, M5, M6 xuôi chiều cả 2 bán cầu -->
        ${rightLabelsMarkup}
        ${leftLabelsMarkup}
        ${dicomOverlay}

        <!-- Nhãn định hướng giải phẫu chuẩn CĐHA -->
        <text class="orientation-marker" x="180" y="15" text-anchor="middle">TRƯỚC (A)</text>
        <text class="orientation-marker" x="180" y="383" text-anchor="middle">SAU (P)</text>
        <text class="orientation-marker ${rightMarkerClass}" x="-18" y="198" text-anchor="start">P (R)</text>
        <text class="orientation-marker ${leftMarkerClass}" x="378" y="198" text-anchor="end">T (L)</text>
      </svg>
    `;
  }

  /**
   * Sơ đồ định vị 4 mức lát cắt liên tiếp từ thấp lên cao (tham khảo phong cách atlas đa lát cắt của hscc.vn & Calgary)
   */
  function renderMultiSliceGuideHTML() {
    const slices = [
      {
        level: 'Mức 1 • Hạch nền thấp',
        desc: 'Bắt đầu thấy đầu nhân đuôi (C), phần dưới nhân bèo (L), rãnh Sylvius thấp & vỏ não M1–M3.',
        tags: ['C', 'L', 'I', 'M1', 'M2', 'M3'],
        cutY: 64
      },
      {
        level: 'Mức 2 • Hạch nền chuẩn (Chính)',
        desc: 'Thấy rõ đồng thời đầu nhân đuôi (C), nhân bèo (L), bao trong chữ V (IC), đồi thị, dải vỏ đảo (I) và M1–M3.',
        tags: ['C', 'L', 'IC', 'I', 'M1', 'M2', 'M3'],
        cutY: 50,
        highlight: true
      },
      {
        level: 'Mức 3 • Ranh giới chuyển tiếp',
        desc: 'Phần trên cùng nhân đuôi/bao trong, bắt đầu hiện thân não thất bên — chuyển tiếp ranh giới M1–M3 lên M4–M6.',
        tags: ['M1/M4', 'M2/M5', 'M3/M6'],
        cutY: 36
      },
      {
        level: 'Mức 4 • Trên nhân xám (Chính)',
        desc: 'Không còn thấy nhân xám trung ương, chỉ thấy thân não thất bên và trung tâm bán bầu dục — chấm M4, M5, M6.',
        tags: ['M4', 'M5', 'M6'],
        cutY: 22,
        highlight: true
      }
    ];

    return `
      <div class="multislice-grid">
        ${slices
          .map(
            (s) => `
          <div class="multislice-card ${s.highlight ? 'is-primary' : ''}">
            <div class="multislice-visual" aria-hidden="true">
              <svg viewBox="0 0 120 90" width="120" height="84" xmlns="http://www.w3.org/2000/svg">
                <path d="M 22,68 C 18,46 28,16 62,14 C 94,12 106,34 102,58 C 98,74 84,78 68,75 C 58,73 48,80 36,78 C 28,77 24,73 22,68 Z" fill="rgba(56,189,248,0.12)" stroke="rgba(148,163,184,0.45)" stroke-width="1.5"/>
                <path d="M 48,46 C 55,36 72,38 76,48 C 72,54 56,56 48,46 Z" fill="rgba(168,85,247,0.22)" stroke="rgba(192,132,252,0.5)" stroke-width="1"/>
                <line x1="10" y1="${s.cutY}" x2="112" y2="${s.cutY}" stroke="${s.highlight ? '#38bdf8' : '#94a3b8'}" stroke-width="${s.highlight ? '2.4' : '1.6'}" stroke-dasharray="${s.highlight ? 'none' : '4 3'}"/>
                <circle cx="112" cy="${s.cutY}" r="3" fill="${s.highlight ? '#38bdf8' : '#94a3b8'}"/>
              </svg>
            </div>
            <div class="multislice-title">${s.level}</div>
            <p class="multislice-desc">${s.desc}</p>
            <div class="multislice-tags">
              ${s.tags.map((t) => `<span class="ms-tag">${t}</span>`).join('')}
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  global.AspectsSVG = {
    renderGanglionicSVG,
    renderSupraganglionicSVG,
    renderMultiSliceGuideHTML
  };
})(window);
