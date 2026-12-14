(function () {
  "use strict";

  const STORAGE_KEY = "cyber_portfolio_data_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    const trimmed = String(url || "").trim();
    if (!trimmed) return "";
    if (
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("./") ||
      trimmed.startsWith("/") ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("data:image/") ||
      trimmed.startsWith("assets/")
    ) {
      return trimmed;
    }
    return "";
  }

  function loadPortfolioData() {
    const base = deepClone(window.PORTFOLIO_DATA || {});
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        // Migrate older saved browser edits: Second-Year -> First-Year
        const migrated = saved
          .replace(/SECOND-YEAR/g, "FIRST-YEAR")
          .replace(/Second-Year/g, "First-Year")
          .replace(/Second-year/g, "First-year")
          .replace(/second-year/g, "first-year")
          .replace(/Year 2/g, "Year 1");
        const parsed = JSON.parse(migrated);
        if (parsed && typeof parsed === "object" && parsed.profile) {
          if (/^\[YOUR NAME\]$/.test(String(parsed.profile.name || "").trim()) && base.profile?.name) {
            parsed.profile.name = base.profile.name;
            parsed.profile.portraitAlt = base.profile.portraitAlt;
            if (parsed.meta && base.meta) {
              parsed.meta.monogram = base.meta.monogram;
              parsed.meta.siteTitle = base.meta.siteTitle;
            }
          }
          if (/^\[UNIVERSITY NAME/.test(String(parsed.profile.university || "").trim()) && base.profile?.university) {
            parsed.profile.university = base.profile.university;
          }
          if (/^\[City,\s*Country/i.test(String(parsed.profile.location || "").trim()) && base.profile?.location) {
            parsed.profile.location = base.profile.location;
          }
          if (parsed.actions?.resumeDownloadName === "Your_Name_Cybersecurity_Resume.html" && base.actions?.resumeDownloadName) {
            parsed.actions.resumeDownloadName = base.actions.resumeDownloadName;
          }
          if (!parsed.profile.heroBgUrl && base.profile?.heroBgUrl) {
            parsed.profile.heroBgUrl = base.profile.heroBgUrl;
          }
          if (Array.isArray(parsed.skills) && Array.isArray(base.skills)) {
            parsed.skills = parsed.skills.map((s, idx) => ({
              focusLevel: base.skills[idx]?.focusLevel ?? 60,
              ...s,
            }));
          }
          if (!parsed.performance && base.performance) {
            parsed.performance = deepClone(base.performance);
          }
          if (!parsed.cyberGuide && base.cyberGuide) {
            parsed.cyberGuide = deepClone(base.cyberGuide);
          }
          return parsed;
        }
      }
    } catch (_) {
      // Ignore invalid localStorage payload
    }
    return base;
  }

  let state = loadPortfolioData();
  let certFilter = "all";
  let projectFilter = "All";
  let activeGuideSlide = 0;
  let activeEditorTab = "certificates";
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastFocusedElement = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Storage may be unavailable in restricted contexts
    }
  }

  // ==========================================================================
  // TOAST & CLIPBOARD HELPERS
  // ==========================================================================

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      showToast(`${label} copied to clipboard.`);
    } catch (_) {
      showToast(`Could not copy automatically. Address: ${text}`);
    }
  }

  // ==========================================================================
  // RENDERING ALL SECTIONS FROM PORTFOLIO DATA
  // ==========================================================================

  function renderAll() {
    renderMetaAndNav();
    renderHeroCopy();
    renderAbout();
    renderAnalytics();
    renderSkills();
    renderCertificates();
    renderExperience();
    renderProjects();
    renderCyberGuide();
    renderContactAndFooter();
    bindTiltCards();
    observeReveals();
  }

  function renderMetaAndNav() {
    const { meta, profile, actions } = state;
    document.title = meta?.siteTitle || `${profile.name} — Cybersecurity Portfolio`;

    const monogramEl = document.getElementById("nav-monogram");
    const navNameEl = document.getElementById("nav-name");
    if (monogramEl) monogramEl.textContent = meta?.monogram || "YN";
    if (navNameEl) navNameEl.textContent = profile?.name || "[YOUR NAME]";

    const resumeUrl = sanitizeUrl(actions?.resumeUrl) || "./assets/resume-placeholder.html";
    const downloadName = actions?.resumeDownloadName || "Cybersecurity_Resume.html";

    ["nav-resume-link", "mobile-resume-link", "footer-resume-link"].forEach((id) => {
      const link = document.getElementById(id);
      if (link) {
        link.setAttribute("href", resumeUrl);
        link.setAttribute("download", downloadName);
      }
    });
  }

  function renderHeroCopy() {
    const { profile } = state;
    const roleEl = document.getElementById("hero-role-label");
    const headlineEl = document.getElementById("hero-headline");
    const summaryEl = document.getElementById("hero-summary");
    const trackEl = document.getElementById("hero-track-val");
    const locEl = document.getElementById("hero-location-val");

    if (roleEl) roleEl.textContent = profile.roleLabel;
    if (headlineEl) headlineEl.textContent = profile.headline;
    if (summaryEl) summaryEl.textContent = profile.heroSummary;
    if (trackEl) trackEl.textContent = `${profile.academicYear} · ${profile.university}`;
    if (locEl) locEl.textContent = profile.location;

    const globalBg = document.getElementById("global-bg-3d-img");
    const safeHeroBg = sanitizeUrl(profile.heroBgUrl);
    if (globalBg && safeHeroBg && globalBg.getAttribute("src") !== safeHeroBg) {
      globalBg.setAttribute("src", safeHeroBg);
    }

    // Small circular intro avatar + name
    const avatarFrame = document.getElementById("hero-avatar-frame");
    const avatarName = document.getElementById("hero-profile-name");
    if (avatarName) avatarName.textContent = profile.name || "[YOUR NAME]";
    if (avatarFrame) {
      const safePortrait = sanitizeUrl(profile.portraitUrl);
      if (safePortrait) {
        avatarFrame.innerHTML = `<img src="${escapeHtml(safePortrait)}" alt="${escapeHtml(profile.portraitAlt || profile.name)}" width="72" height="72" decoding="async">`;
      } else {
        const initials = (profile.name || "YN")
          .replace(/[^A-Za-z\s]/g, "")
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join("") || "YN";
        avatarFrame.innerHTML = `<span class="hero-avatar-initials" title="Add your photo via Edit Portfolio Data → Profile">${escapeHtml(initials)}</span>`;
      }
    }
  }

  function renderAbout() {
    const { profile } = state;

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText("about-name", profile.name);
    setText("about-degree", profile.degree);
    setText("about-university", profile.university);
    setText("about-year", profile.academicYear);
    setText("about-location", profile.location);
    setText("about-availability", profile.availability);

    const bioEl = document.getElementById("about-bio");
    if (bioEl) {
      bioEl.innerHTML = (profile.bio || [])
        .map((para) => `<p>${escapeHtml(para)}</p>`)
        .join("");
    }

    const highlightsEl = document.getElementById("about-highlights");
    if (highlightsEl) {
      highlightsEl.innerHTML = (profile.highlights || [])
        .map(
          (item) => `
            <article class="highlight-card glass-panel tilt-card reveal" data-tilt>
              <span class="highlight-label">${escapeHtml(item.label)}</span>
              <strong class="highlight-value">${escapeHtml(item.value)}</strong>
              <p class="highlight-detail">${escapeHtml(item.detail)}</p>
            </article>
          `
        )
        .join("");
    }
  }

  function getSkillStageLabel(level) {
    if (level >= 75) return "Active Lab Focus";
    if (level >= 55) return "Consistent Practice";
    return "Building Foundation";
  }

  function renderAnalytics() {
    const container = document.getElementById("skills-analytics");
    if (!container) return;

    const skills = state.skills || [];
    const perf = state.performance || { isPlaceholder: true, timeline: [] };
    const timeline = Array.isArray(perf.timeline) ? perf.timeline : [];

    // 1. Build Radar SVG (supports >= 3 categories cleanly)
    const cx = 110;
    const cy = 110;
    const radius = 72;
    const count = Math.max(skills.length, 3);
    const rings = [0.25, 0.5, 0.75, 1];

    const ringPolygons = rings
      .map((r) => {
        const pts = Array.from({ length: count }, (_, i) => {
          const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
          return `${(cx + Math.cos(angle) * radius * r).toFixed(1)},${(cy + Math.sin(angle) * radius * r).toFixed(1)}`;
        }).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="rgba(159, 237, 255, 0.14)" stroke-width="1" />`;
      })
      .join("");

    const axesAndLabels = skills
      .map((s, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const x2 = cx + Math.cos(angle) * radius;
        const y2 = cy + Math.sin(angle) * radius;
        const lx = cx + Math.cos(angle) * (radius + 18);
        const ly = cy + Math.sin(angle) * (radius + 16);
        const anchor = Math.abs(Math.cos(angle)) < 0.25 ? "middle" : Math.cos(angle) > 0 ? "start" : "end";
        return `
          <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(159, 237, 255, 0.18)" stroke-width="1" />
          <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anchor}" fill="#BAC9CD" font-family="Fragment Mono, monospace" font-size="9.5">${escapeHtml(s.category)}</text>
        `;
      })
      .join("");

    const dataPts = skills
      .map((s, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const val = Math.max(5, Math.min(100, Number(s.focusLevel) || 50)) / 100;
        const px = cx + Math.cos(angle) * radius * val;
        const py = cy + Math.sin(angle) * radius * val;
        return { px, py, category: s.category, level: Math.round(val * 100) };
      });

    const dataPolygon = dataPts.map((p) => `${p.px.toFixed(1)},${p.py.toFixed(1)}`).join(" ");
    const radarDots = dataPts
      .map(
        (p) =>
          `<circle cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="3.5" fill="#0AD9F8" stroke="#080F11" stroke-width="1.5"><title>${escapeHtml(p.category)}: ${p.level}/100</title></circle>`
      )
      .join("");

    const skillBarsHtml = skills
      .map((s) => {
        const level = Math.max(0, Math.min(100, Number(s.focusLevel) || 0));
        const itemCount = (s.items || []).length;
        return `
          <div class="skill-bar-row">
            <div class="skill-bar-meta">
              <span class="skill-bar-name">${escapeHtml(s.category)} <span style="color: var(--text-dim); font-weight:400;">(${itemCount} items)</span></span>
              <span class="skill-bar-val">${level}% · ${escapeHtml(getSkillStageLabel(level))}</span>
            </div>
            <div class="skill-bar-track" role="progressbar" aria-valuenow="${level}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(s.category)} focus level">
              <div class="skill-bar-fill" style="width: ${level}%;"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // 2. Build Performance & Lab Activity Area + Bar SVG Chart
    const svgW = 420;
    const svgH = 158;
    const padL = 28;
    const padR = 16;
    const padT = 16;
    const padB = 26;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;

    const maxHours = Math.max(10, ...timeline.map((d) => Number(d.hours) || 0));
    const maxLabs = Math.max(5, ...timeline.map((d) => Number(d.labs) || 0));

    const trendPoints = timeline.map((d, idx) => {
      const x = timeline.length <= 1 ? padL + plotW / 2 : padL + (idx / (timeline.length - 1)) * plotW;
      const hours = Number(d.hours) || 0;
      const labs = Number(d.labs) || 0;
      const y = padT + plotH - (hours / maxHours) * plotH;
      const barH = (labs / maxLabs) * (plotH * 0.62);
      const barY = padT + plotH - barH;
      return { x, y, barY, barH, period: d.period, hours, labs };
    });

    const gridLines = [0, 0.5, 1]
      .map((frac) => {
        const y = padT + plotH - frac * plotH;
        const val = Math.round(frac * maxHours);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${svgW - padR}" y2="${y.toFixed(1)}" stroke="rgba(159, 237, 255, 0.1)" stroke-dasharray="3 3" />
          <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#859397" font-family="Fragment Mono, monospace" font-size="9">${val}h</text>
        `;
      })
      .join("");

    const linePath = trendPoints
      .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(" ");

    const areaPath = trendPoints.length
      ? `${linePath} L${trendPoints[trendPoints.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${trendPoints[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : "";

    const barsSvg = trendPoints
      .map(
        (pt) =>
          `<rect x="${(pt.x - 8).toFixed(1)}" y="${pt.barY.toFixed(1)}" width="16" height="${Math.max(2, pt.barH).toFixed(1)}" rx="3" fill="rgba(45, 212, 191, 0.28)" stroke="rgba(45, 212, 191, 0.5)" stroke-width="0.75" />`
      )
      .join("");

    const pointsSvg = trendPoints
      .map(
        (pt, idx) => `
          <text x="${pt.x.toFixed(1)}" y="${svgH - 6}" text-anchor="middle" fill="#859397" font-family="Fragment Mono, monospace" font-size="9.5">${escapeHtml(pt.period)}</text>
          <circle
            class="chart-point"
            cx="${pt.x.toFixed(1)}"
            cy="${pt.y.toFixed(1)}"
            r="4"
            fill="#0AD9F8"
            stroke="#080F11"
            stroke-width="1.5"
            tabindex="0"
            data-perf-idx="${idx}"
            aria-label="${escapeHtml(pt.period)}: ${pt.hours} study hours, ${pt.labs} labs"
          />
        `
      )
      .join("");

    const latestPt = trendPoints[trendPoints.length - 1];
    const totalSkillsCount = skills.reduce((sum, g) => sum + (g.items?.length || 0), 0);
    const certCount = (state.certificates || []).length;
    const projectCount = (state.projects || []).length;
    const expCount = (state.experience || []).length;

    container.innerHTML = `
      <article class="analytics-card glass-panel tilt-card" data-tilt>
        <div class="analytics-card-head">
          <div>
            <span class="eyebrow-label">Skill Level Graph</span>
            <h3 class="analytics-title">Domain Focus &amp; Practice Balance</h3>
          </div>
          <span class="badge badge-cyan">Live · Editable</span>
        </div>
        <div class="radar-layout">
          <svg class="radar-svg" viewBox="0 0 220 220" role="img" aria-label="Skill domain balance radar chart">
            ${ringPolygons}
            ${axesAndLabels}
            ${
              skills.length
                ? `<polygon points="${dataPolygon}" fill="rgba(10, 217, 248, 0.18)" stroke="#0AD9F8" stroke-width="1.8" />`
                : ""
            }
            ${radarDots}
          </svg>
          <div class="skill-bars-list">
            ${skillBarsHtml}
          </div>
        </div>
        <p class="analytics-subtitle">Self-assessed coursework &amp; lab focus index (0–100). Updates immediately when you edit skills or levels.</p>
      </article>

      <article class="analytics-card glass-panel tilt-card" data-tilt>
        <div class="analytics-card-head">
          <div>
            <span class="eyebrow-label">Performance Graph</span>
            <h3 class="analytics-title">Lab Activity &amp; Portfolio Growth</h3>
          </div>
          ${
            perf.isPlaceholder
              ? `<span class="badge badge-placeholder">Editable Sample Metrics</span>`
              : `<span class="badge badge-teal">Custom Metrics</span>`
          }
        </div>
        <div class="perf-chart-wrap">
          <svg class="perf-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Monthly lab and study activity trend chart">
            <defs>
              <linearGradient id="perfAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0AD9F8" stop-opacity="0.32" />
                <stop offset="100%" stop-color="#0AD9F8" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            ${gridLines}
            ${barsSvg}
            ${areaPath ? `<path d="${areaPath}" fill="url(#perfAreaGrad)" />` : ""}
            ${linePath ? `<path d="${linePath}" fill="none" stroke="#0AD9F8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />` : ""}
            ${pointsSvg}
          </svg>
          <div class="perf-readout" id="perf-hover-readout">
            <span>Cyan line: Study/Lab Hours · Teal bars: Completed Labs</span>
            <strong>${latestPt ? `${escapeHtml(latestPt.period)}: ${latestPt.hours}h · ${latestPt.labs} labs` : "No timeline data"}</strong>
          </div>
        </div>
        <div class="perf-summary-strip" aria-label="Live portfolio counts">
          <div class="perf-stat">
            <span class="perf-stat-num">${totalSkillsCount}</span>
            <span class="perf-stat-label">Skills</span>
          </div>
          <div class="perf-stat">
            <span class="perf-stat-num">${certCount}</span>
            <span class="perf-stat-label">Certificates</span>
          </div>
          <div class="perf-stat">
            <span class="perf-stat-num">${projectCount}</span>
            <span class="perf-stat-label">Projects</span>
          </div>
          <div class="perf-stat">
            <span class="perf-stat-num">${expCount}</span>
            <span class="perf-stat-label">Experience</span>
          </div>
        </div>
      </article>
    `;

    const readoutEl = document.getElementById("perf-hover-readout");
    container.querySelectorAll("[data-perf-idx]").forEach((dot) => {
      const updateReadout = () => {
        const pt = trendPoints[parseInt(dot.getAttribute("data-perf-idx"), 10)];
        if (pt && readoutEl) {
          const strong = readoutEl.querySelector("strong");
          if (strong) strong.textContent = `${pt.period}: ${pt.hours}h · ${pt.labs} labs`;
        }
      };
      dot.addEventListener("mouseenter", updateReadout);
      dot.addEventListener("focus", updateReadout);
    });
  }

  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    if (!grid) return;

    grid.innerHTML = (state.skills || [])
      .map(
        (group) => `
          <article class="skill-card glass-panel tilt-card reveal" data-tilt>
            <div class="skill-card-head">
              <h3 class="skill-card-title">${escapeHtml(group.category)}</h3>
              <span class="badge badge-cyan">${escapeHtml(group.indicator)}</span>
            </div>
            <p class="skill-desc">${escapeHtml(group.description)}</p>
            <ul class="tag-list">
              ${(group.items || []).map((skill) => `<li class="skill-tag">${escapeHtml(skill)}</li>`).join("")}
            </ul>
          </article>
        `
      )
      .join("");
  }

  function renderCertificates() {
    const grid = document.getElementById("certificates-grid");
    if (!grid) return;

    const certs = state.certificates || [];
    const filtered = certs.filter((cert) => {
      if (certFilter === "completed") return !cert.isPlaceholder;
      if (certFilter === "sample") return Boolean(cert.isPlaceholder);
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="glass-panel cert-card" style="grid-column: 1 / -1;">
          <p class="cert-notes">No certificates match this filter yet. Click <strong>Add Certificate</strong> to log a completed credential or training badge.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((cert) => {
        const verifyUrl = sanitizeUrl(cert.verifyUrl);
        const placeholderBadge = cert.isPlaceholder
          ? `<span class="badge badge-placeholder">Sample Placeholder</span>`
          : `<span class="badge badge-teal">${escapeHtml(cert.status || "Earned")}</span>`;
        const categoryBadge = cert.category
          ? `<span class="badge badge-cyan">${escapeHtml(cert.category)}</span>`
          : "";

        return `
          <article class="cert-card glass-panel tilt-card reveal" data-tilt>
            <div class="cert-top">
              <div class="cert-badges">
                ${categoryBadge}
                ${placeholderBadge}
              </div>
              <h4 class="cert-title">${escapeHtml(cert.title)}</h4>
              <p class="cert-issuer">${escapeHtml(cert.issuer)} · ${escapeHtml(cert.date)}</p>
              ${cert.notes ? `<p class="cert-notes">${escapeHtml(cert.notes)}</p>` : ""}
            </div>
            <div class="cert-footer">
              <span>ID: ${escapeHtml(cert.credentialId || "N/A")}</span>
              ${
                verifyUrl
                  ? `<a href="${escapeHtml(verifyUrl)}" target="_blank" rel="noopener noreferrer" class="cert-verify-link">Verify &nearr;</a>`
                  : `<span>${cert.isPlaceholder ? "Editable entry" : "No link added"}</span>`
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderExperience() {
    const list = document.getElementById("experience-list");
    if (!list) return;

    list.innerHTML = (state.experience || [])
      .map((exp) => {
        const statusBadge = exp.isPlaceholder
          ? `<span class="badge badge-placeholder">Dummy / Editable Placeholder</span>`
          : `<span class="badge badge-teal">${escapeHtml(exp.type || "Experience")}</span>`;

        return `
          <article class="exp-card glass-panel tilt-card reveal" data-tilt>
            <div class="exp-header">
              <div>
                <div class="cert-badges" style="margin-bottom: 8px;">
                  ${statusBadge}
                  ${exp.type && exp.isPlaceholder ? `<span class="badge badge-cyan">${escapeHtml(exp.type)}</span>` : ""}
                </div>
                <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
                <p class="exp-org">${escapeHtml(exp.organization)}</p>
              </div>
              <div class="exp-meta">
                <span class="exp-dates">${escapeHtml(exp.dates)}</span>
                <span class="exp-dates">${escapeHtml(exp.location)}</span>
              </div>
            </div>
            <p class="exp-summary">${escapeHtml(exp.summary)}</p>
            <ul class="exp-bullets">
              ${(exp.responsibilities || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
            <ul class="tag-list">
              ${(exp.tags || []).map((tag) => `<li class="skill-tag">${escapeHtml(tag)}</li>`).join("")}
            </ul>
          </article>
        `;
      })
      .join("");
  }

  function renderProjects() {
    const filterContainer = document.getElementById("project-filters");
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    const projects = state.projects || [];
    const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];

    if (filterContainer) {
      filterContainer.innerHTML = categories
        .map(
          (cat) => `
            <button type="button" class="filter-pill ${projectFilter === cat ? "is-active" : ""}" data-project-filter="${escapeHtml(cat)}">
              ${escapeHtml(cat)}
            </button>
          `
        )
        .join("");

      filterContainer.querySelectorAll("[data-project-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          projectFilter = btn.getAttribute("data-project-filter");
          renderProjects();
          bindTiltCards();
          observeReveals();
        });
      });
    }

    const visible = projects.filter((p) => projectFilter === "All" || p.category === projectFilter);

    grid.innerHTML = visible
      .map((proj) => {
        const repoUrl = sanitizeUrl(proj.repoUrl);
        const demoUrl = sanitizeUrl(proj.demoUrl);

        return `
          <article class="project-card glass-panel tilt-card reveal" data-tilt>
            <div class="project-top">
              <div class="project-head-row">
                <span class="eyebrow-label">${escapeHtml(proj.category)}</span>
                ${proj.isPlaceholder ? `<span class="badge badge-placeholder">Editable Sample</span>` : ""}
              </div>
              <h3 class="project-title">${escapeHtml(proj.title)}</h3>
              <p class="project-summary">${escapeHtml(proj.summary)}</p>
              <ul class="tag-list">
                ${(proj.tags || []).map((t) => `<li class="skill-tag">${escapeHtml(t)}</li>`).join("")}
              </ul>
            </div>

            <div class="project-links">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${escapeHtml(proj.id)}">
                Case Study
              </button>
              ${
                demoUrl
                  ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Demo &nearr;</a>`
                  : `<button type="button" class="btn btn-secondary btn-sm" data-open-project="${escapeHtml(proj.id)}">Lab Notes</button>`
              }
              ${
                repoUrl
                  ? `<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Repository &nearr;</a>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.getAttribute("data-open-project")));
    });
  }

  function renderCyberGuide() {
    const guide = state.cyberGuide;
    const stage = document.getElementById("cyber-slides-stage");
    const tabsEl = document.getElementById("guide-tabs");
    const dotsEl = document.getElementById("guide-dots");
    const counterEl = document.getElementById("guide-slide-counter");
    if (!guide || !Array.isArray(guide.slides) || !guide.slides.length || !stage) return;

    const slides = guide.slides;
    if (activeGuideSlide >= slides.length) activeGuideSlide = 0;
    if (activeGuideSlide < 0) activeGuideSlide = slides.length - 1;

    const eyebrowEl = document.getElementById("guide-eyebrow");
    const headingEl = document.getElementById("guide-heading");
    const subEl = document.getElementById("guide-subheading");
    if (eyebrowEl && guide.eyebrow) eyebrowEl.textContent = guide.eyebrow;
    if (headingEl && guide.heading) headingEl.textContent = guide.heading;
    if (subEl && guide.subheading) subEl.textContent = guide.subheading;

    const slide = slides[activeGuideSlide];
    const totalStr = String(slides.length).padStart(2, "0");
    const currStr = String(activeGuideSlide + 1).padStart(2, "0");
    if (counterEl) counterEl.textContent = `SLIDE ${currStr} / ${totalStr}`;

    if (tabsEl) {
      tabsEl.innerHTML = slides
        .map(
          (s, idx) => `
            <button
              type="button"
              class="guide-tab ${idx === activeGuideSlide ? "is-active" : ""}"
              role="tab"
              aria-selected="${idx === activeGuideSlide ? "true" : "false"}"
              data-guide-idx="${idx}"
            >
              <span class="guide-tab-num">${escapeHtml(s.number || String(idx + 1).padStart(2, "0"))}</span>
              <span>${escapeHtml(s.tabLabel)}</span>
            </button>
          `
        )
        .join("");

      tabsEl.querySelectorAll("[data-guide-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeGuideSlide = parseInt(btn.getAttribute("data-guide-idx"), 10);
          renderCyberGuide();
        });
      });
    }

    if (dotsEl) {
      dotsEl.innerHTML = slides
        .map(
          (s, idx) => `
            <button
              type="button"
              class="guide-dot ${idx === activeGuideSlide ? "is-active" : ""}"
              aria-label="Go to slide ${idx + 1}: ${escapeHtml(s.tabLabel)}"
              data-guide-dot="${idx}"
            ></button>
          `
        )
        .join("");

      dotsEl.querySelectorAll("[data-guide-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          activeGuideSlide = parseInt(dot.getAttribute("data-guide-dot"), 10);
          renderCyberGuide();
        });
      });
    }

    let bodyHtml = "";
    if (slide.layout === "foundations") {
      bodyHtml = `
        <div class="cia-grid">
          ${(slide.triad || [])
            .map(
              (item) => `
                <article class="cia-card">
                  <div class="cia-badge-row">
                    <span class="cia-letter" aria-hidden="true">${escapeHtml(item.letter)}</span>
                    <h4 class="cia-title">${escapeHtml(item.title)}</h4>
                  </div>
                  <p class="cia-detail">${escapeHtml(item.detail)}</p>
                </article>
              `
            )
            .join("")}
        </div>
        <div class="pillar-grid">
          ${(slide.domains || [])
            .map(
              (d) => `
                <div class="pillar-item">
                  <strong>${escapeHtml(d.name)}</strong>
                  <p>${escapeHtml(d.summary)}</p>
                </div>
              `
            )
            .join("")}
        </div>
      `;
    } else if (slide.layout === "roadmap") {
      bodyHtml = `
        <ol class="roadmap-list">
          ${(slide.steps || [])
            .map(
              (st) => `
                <li class="roadmap-step">
                  <span class="roadmap-num">${escapeHtml(st.step)}</span>
                  <div>
                    <h4>${escapeHtml(st.title)}</h4>
                    <p>${escapeHtml(st.detail)}</p>
                  </div>
                </li>
              `
            )
            .join("")}
        </ol>
      `;
    } else {
      bodyHtml = `
        <div class="mindset-grid">
          ${(slide.principles || [])
            .map(
              (pr) => `
                <article class="mindset-card">
                  <span class="badge badge-cyan" style="align-self:flex-start;">${escapeHtml(pr.tag)}</span>
                  <h4>${escapeHtml(pr.title)}</h4>
                  <p>${escapeHtml(pr.detail)}</p>
                </article>
              `
            )
            .join("")}
        </div>
        ${
          slide.starterResources?.length
            ? `
              <div class="starter-box">
                <span class="eyebrow-label" style="color: var(--accent-teal);">Recommended Starter Practice Areas</span>
                <ul class="tag-list">
                  ${slide.starterResources.map((r) => `<li class="skill-tag">${escapeHtml(r)}</li>`).join("")}
                </ul>
              </div>
            `
            : ""
        }
      `;
    }

    stage.innerHTML = `
      <div class="guide-slide">
        <div class="guide-slide-head">
          <h3 class="guide-slide-title">${escapeHtml(slide.title)}</h3>
          <p class="guide-slide-lead">${escapeHtml(slide.lead)}</p>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  function initCyberGuideControls() {
    const prevBtn = document.getElementById("guide-prev-btn");
    const nextBtn = document.getElementById("guide-next-btn");
    const section = document.getElementById("cyber-guide");

    const stepSlide = (delta) => {
      const total = state.cyberGuide?.slides?.length || 0;
      if (!total) return;
      activeGuideSlide = (activeGuideSlide + delta + total) % total;
      renderCyberGuide();
    };

    if (prevBtn) prevBtn.addEventListener("click", () => stepSlide(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepSlide(1));

    if (section) {
      section.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          stepSlide(-1);
        } else if (e.key === "ArrowRight") {
          stepSlide(1);
        }
      });
    }
  }

  function renderContactAndFooter() {
    const { contact, profile, meta } = state;
    const subEl = document.getElementById("contact-subheading");
    const emailLink = document.getElementById("contact-email-link");
    const profilesEl = document.getElementById("profile-links-grid");
    const copyEl = document.getElementById("copyright-text");

    if (subEl) subEl.textContent = contact.subheading;
    if (emailLink) {
      emailLink.textContent = contact.email;
      emailLink.setAttribute("href", `mailto:${contact.email}`);
    }

    if (profilesEl) {
      profilesEl.innerHTML = (contact.profiles || [])
        .map((item) => {
          const url = sanitizeUrl(item.url) || "#";
          return `
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="profile-link-card">
              <span class="profile-link-label">${escapeHtml(item.label)} &nearr;</span>
              <span class="profile-link-handle">${escapeHtml(item.handle)}</span>
            </a>
          `;
        })
        .join("");
    }

    if (copyEl) {
      copyEl.innerHTML = `&copy; ${escapeHtml(meta?.copyrightYear || "2026")} ${escapeHtml(profile.name)} · Cybersecurity Engineering Portfolio`;
    }
  }

  // ==========================================================================
  // HERO SCROLL-DRIVEN TIMELINE & AMBIENT 3D CANVAS
  // ==========================================================================

  function initHeroSequence() {
    const heroSection = document.getElementById("top");
    const imgStart = document.getElementById("hero-img-start");
    const imgMid = document.getElementById("hero-img-mid");
    const imgEnd = document.getElementById("hero-img-end");
    const dataPaths = document.getElementById("vector-data-paths");
    const shieldPulse = document.getElementById("vector-shield-pulse");
    const stageReadout = document.getElementById("stage-readout");
    const scrollCue = document.getElementById("scroll-cue");
    const scrubBtns = document.querySelectorAll(".scrub-btn");
    const rmToggle = document.getElementById("reduced-motion-toggle");

    if (!heroSection || !imgStart) return;

    // Graceful fallback if external reference images fail to load (e.g., offline)
    [imgStart, imgMid, imgEnd].forEach((img) => {
      if (!img) return;
      img.addEventListener("error", () => {
        img.style.display = "none";
      });
    });

    let manualOverride = null;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let lastProgress = 0;
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    const bgSequenceLayer = document.getElementById("bg-sequence-layer");

    function updateBg3dTransform(p) {
      if (!bgSequenceLayer) return;
      if (reducedMotion) {
        bgSequenceLayer.style.transform = "none";
        return;
      }
      const rotY = (pointerOffsetX * 3.0 - 0.5 + p * 1.2).toFixed(2);
      const rotX = (-pointerOffsetY * 2.2 + 0.3 - p * 0.7).toFixed(2);
      const scale = (1.02 + p * 0.04).toFixed(4);
      bgSequenceLayer.style.transform = `perspective(1200px) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      heroSection.addEventListener("mousemove", (e) => {
        if (reducedMotion) return;
        const rect = heroSection.getBoundingClientRect();
        pointerOffsetX = (e.clientX - rect.left) / rect.width - 0.5;
        pointerOffsetY = (e.clientY - rect.top) / rect.height - 0.5;
        updateBg3dTransform(lastProgress);
      });
    }

    function syncReducedMotionUi() {
      document.documentElement.setAttribute("data-reduced-motion", String(reducedMotion));
      heroSection.classList.toggle("is-static", reducedMotion);
      const globalBgImg = document.getElementById("global-bg-3d-img");
      if (globalBgImg && reducedMotion) globalBgImg.style.transform = "";
      if (rmToggle) {
        rmToggle.setAttribute("aria-pressed", String(reducedMotion));
        rmToggle.classList.toggle("is-active", reducedMotion);
      }
    }

    function applyTimeline(p) {
      lastProgress = p;
      updateBg3dTransform(p);

      if (reducedMotion) {
        imgStart.style.opacity = "0.2";
        imgStart.style.transform = "scale(1)";
        imgMid.style.opacity = "0";
        imgEnd.style.opacity = "1";
        imgEnd.style.transform = "scale(1)";
        if (dataPaths) dataPaths.style.opacity = "0.55";
        if (shieldPulse) shieldPulse.style.opacity = "0.55";
        if (stageReadout) stageReadout.textContent = "STATIC · REDUCED MOTION";
        return;
      }

      const endOpacity = clamp((p - 0.5) / 0.45, 0, 1);
      const midOpacity = clamp(p <= 0.5 ? p / 0.45 : 1 - (p - 0.55) / 0.45, 0, 1);
      const startOpacity = 1;

      imgStart.style.opacity = startOpacity.toFixed(3);
      imgMid.style.opacity = midOpacity.toFixed(3);
      imgEnd.style.opacity = endOpacity.toFixed(3);

      // Unified smooth camera push-in across all 3 pixel-aligned frames
      const pushScale = `scale(${(1 + p * 0.14).toFixed(4)})`;
      imgStart.style.transform = pushScale;
      imgMid.style.transform = pushScale;
      imgEnd.style.transform = pushScale;

      const pathAlpha = p < 0.2 ? 0 : clamp((p - 0.2) / 0.35, 0, 1) * 0.85;
      if (dataPaths) dataPaths.style.opacity = pathAlpha.toFixed(3);

      const pulseAlpha =
        p < 0.72
          ? 0
          : Math.sin(clamp((p - 0.72) / 0.28, 0, 1) * Math.PI) * 0.75 +
            clamp((p - 0.85) / 0.15, 0, 1) * 0.25;
      if (shieldPulse) shieldPulse.style.opacity = pulseAlpha.toFixed(3);

      if (stageReadout) {
        if (p < 0.33) stageReadout.textContent = "01 · OVERVIEW";
        else if (p < 0.75) stageReadout.textContent = "02 · DATA PATHS";
        else stageReadout.textContent = "03 · SHIELD COMPLETE";
      }

      if (scrollCue) {
        scrollCue.style.opacity = clamp(1 - p * 3, 0.2, 1).toFixed(2);
      }

      scrubBtns.forEach((btn) => {
        const target = parseFloat(btn.dataset.scrub);
        const isActive =
          (target === 0 && p < 0.33) ||
          (target === 0.5 && p >= 0.33 && p < 0.75) ||
          (target === 1 && p >= 0.75);
        btn.classList.toggle("is-active", isActive);
      });
    }

    const HEADER_OFFSET = 64;

    function getScrollableDistance() {
      return heroSection.offsetHeight - (window.innerHeight - HEADER_OFFSET);
    }

    function onScroll() {
      if (manualOverride !== null || reducedMotion) return;
      const rect = heroSection.getBoundingClientRect();
      const scrollable = getScrollableDistance();
      if (scrollable <= 0) return;
      const progress = clamp((HEADER_OFFSET - rect.top) / scrollable, 0, 1);
      applyTimeline(progress);
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        manualOverride = null;
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            onScroll();
            ticking = false;
          });
        }
      },
      { passive: true }
    );

    scrubBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetProgress = parseFloat(btn.dataset.scrub);
        const scrollable = getScrollableDistance();
        if (scrollable > 0 && !reducedMotion) {
          const top = targetProgress * scrollable;
          if (window.__lenis) {
            // Lenis disables native smooth scrolling, so route through it.
            window.__lenis.scrollTo(top, { duration: 1.2 });
          } else {
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
        manualOverride = targetProgress;
        applyTimeline(targetProgress);
      });
    });

    if (rmToggle) {
      rmToggle.addEventListener("click", () => {
        reducedMotion = !reducedMotion;
        syncReducedMotionUi();
        applyTimeline(manualOverride !== null ? manualOverride : 0);
      });
    }

    syncReducedMotionUi();
    applyTimeline(0);
    initAmbientCanvas();
  }

  function initAmbientCanvas() {
    const canvas = document.getElementById("hero-ambient-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nodes = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00028,
      vy: (Math.random() - 0.5) * 0.00028,
      r: Math.random() * 1.6 + 0.8,
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          n.x = (n.x + n.vx + 1) % 1;
          n.y = (n.y + n.vy + 1) % 1;
        }
        const px = n.x * w;
        const py = n.y * h;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const mx = m.x * w;
          const my = m.y * h;
          const dist = Math.hypot(px - mx, py - my);
          if (dist < 150) {
            ctx.strokeStyle = `rgba(10, 217, 248, ${(1 - dist / 150) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }

        ctx.fillStyle = "rgba(159, 237, 255, 0.35)";
        ctx.beginPath();
        ctx.arc(px, py, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!document.hidden) {
        requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) requestAnimationFrame(draw);
    });
    requestAnimationFrame(draw);
  }

  // ==========================================================================
  // 3D DEPTH TILT ON HOVER & SCROLL REVEALS
  // ==========================================================================

  function bindTiltCards() {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const targets = document.querySelectorAll("[data-tilt], #hero-scene-frame");

    targets.forEach((el) => {
      if (el.dataset.tiltBound === "true") return;
      el.dataset.tiltBound = "true";

      if (!canHover) return;

      el.addEventListener("mousemove", (e) => {
        if (reducedMotion) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const maxDeg = el.id === "hero-scene-frame" ? 5 : 4;
        const rotateY = (x * maxDeg * 2).toFixed(2);
        const rotateX = (-y * maxDeg * 2).toFixed(2);
        el.style.transform = `perspective(950px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
      });

      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  let revealObserver = null;
  function observeReveals() {
    const items = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window) || reducedMotion) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
      );
    }

    items.forEach((el) => revealObserver.observe(el));
  }

  // ==========================================================================
  // NAVIGATION, HAMBURGER MENU & SECTION SPY
  // ==========================================================================

  function initNavigation() {
    const toggleBtn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggleBtn || !drawer) return;

    function setDrawer(open) {
      drawer.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    }

    toggleBtn.addEventListener("click", () => {
      const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
      setDrawer(!isOpen);
    });

    drawer.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => setDrawer(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
        setDrawer(false);
        toggleBtn.focus();
      }
    });

    // Active section highlight
    const navLinks = document.querySelectorAll(".nav-link[data-nav-section]");
    const sections = ["top", "about", "skills", "experience", "projects", "cyber-guide", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const activeId = entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.dataset.navSection === activeId);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => spy.observe(sec));
    }
  }

  // ==========================================================================
  // MODALS: BOOK A MEET, PROJECT CASE STUDY & DATA MANAGER
  // ==========================================================================

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const focusTarget = modal.querySelector("button, a, input, select, textarea");
    if (focusTarget) focusTarget.focus();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function initModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((m) => closeModal(m.id));
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        openEditorModal("certificates");
      }
    });

    // Book a Meet triggers
    document.querySelectorAll("[data-open-booking]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bookingUrl = sanitizeUrl(state.actions?.bookingUrl);
        if (bookingUrl) {
          window.open(bookingUrl, "_blank", "noopener,noreferrer");
          return;
        }
        const noteEl = document.getElementById("booking-modal-note");
        if (noteEl && state.actions?.bookingNote) {
          noteEl.textContent = state.actions.bookingNote;
        }
        updateBookingConfirmLink();
        openModal("booking-modal");
      });
    });

    document.querySelectorAll('input[name="meet-type"]').forEach((radio) => {
      radio.addEventListener("change", updateBookingConfirmLink);
    });

    const bookingCopyBtn = document.getElementById("booking-copy-email-btn");
    if (bookingCopyBtn) {
      bookingCopyBtn.addEventListener("click", () => copyText(state.contact.email, "Email"));
    }
  }

  function updateBookingConfirmLink() {
    const selected = document.querySelector('input[name="meet-type"]:checked');
    const topic = selected ? selected.value : "Intro Call";
    const link = document.getElementById("booking-confirm-link");
    if (link) {
      const subject = encodeURIComponent(`Meeting Request: ${topic}`);
      const body = encodeURIComponent(
        `Hi ${state.profile.name},\n\nI would like to schedule a ${topic.toLowerCase()}.\n\nPreferred times:\n- `
      );
      link.setAttribute("href", `mailto:${state.contact.email}?subject=${subject}&body=${body}`);
    }
  }

  function openProjectModal(projectId) {
    const proj = (state.projects || []).find((p) => p.id === projectId);
    if (!proj) return;

    const catEl = document.getElementById("project-modal-category");
    const titleEl = document.getElementById("project-modal-title");
    const bodyEl = document.getElementById("project-modal-body");

    if (catEl) catEl.textContent = proj.category;
    if (titleEl) titleEl.textContent = proj.title;

    if (bodyEl) {
      const cs = proj.caseStudy || {};
      const repoUrl = sanitizeUrl(proj.repoUrl);
      const demoUrl = sanitizeUrl(proj.demoUrl);

      bodyEl.innerHTML = `
        ${proj.isPlaceholder ? `<span class="badge badge-placeholder" style="align-self:flex-start;">Editable Sample Project</span>` : ""}
        <p class="modal-note" style="color: var(--text-body);">${escapeHtml(cs.overview || proj.summary)}</p>
        ${
          cs.approach?.length
            ? `
              <div>
                <span class="eyebrow-label" style="margin-bottom: 8px;">Approach &amp; Implementation</span>
                <ul class="exp-bullets">
                  ${cs.approach.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
                </ul>
              </div>
            `
            : ""
        }
        ${
          cs.outcome
            ? `
              <div class="glass-panel" style="padding: 14px 16px;">
                <span class="meta-key">Outcome</span>
                <p style="margin: 4px 0 0; color: var(--text-strong);">${escapeHtml(cs.outcome)}</p>
              </div>
            `
            : ""
        }
        <ul class="tag-list">
          ${(proj.tags || []).map((t) => `<li class="skill-tag">${escapeHtml(t)}</li>`).join("")}
        </ul>
        <div class="modal-actions-row">
          ${demoUrl ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Open Demo &nearr;</a>` : ""}
          ${repoUrl ? `<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">View Repository &nearr;</a>` : ""}
        </div>
      `;
    }

    openModal("project-modal");
  }

  // ==========================================================================
  // INTERACTIVE DATA & CERTIFICATE MANAGER
  // ==========================================================================

  function openEditorModal(initialTab = "certificates") {
    activeEditorTab = initialTab;
    renderEditorTabs();
    renderEditorBody();
    openModal("editor-modal");
  }

  function renderEditorTabs() {
    document.querySelectorAll(".editor-tab").forEach((tab) => {
      const isCurrent = tab.dataset.editorTab === activeEditorTab;
      tab.classList.toggle("is-active", isCurrent);
      tab.setAttribute("aria-selected", String(isCurrent));
    });
  }

  function renderEditorBody() {
    const body = document.getElementById("editor-body");
    if (!body) return;

    if (activeEditorTab === "certificates") {
      body.innerHTML = `
        <p class="modal-note">Add new certificates anytime. Changes preview immediately in your browser; use the <strong>Export / Reset</strong> tab to download your updated <code>data/portfolio-data.js</code>.</p>
        <form id="editor-add-cert-form">
          <div class="form-row-2">
            <div class="form-field">
              <label for="cert-title-in">Certificate Title</label>
              <input type="text" id="cert-title-in" required placeholder="e.g. CompTIA Security+">
            </div>
            <div class="form-field">
              <label for="cert-issuer-in">Issuer</label>
              <input type="text" id="cert-issuer-in" required placeholder="e.g. CompTIA / TryHackMe">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="cert-date-in">Date / Target</label>
              <input type="text" id="cert-date-in" required placeholder="e.g. Dec 2026">
            </div>
            <div class="form-field">
              <label for="cert-cat-in">Category</label>
              <input type="text" id="cert-cat-in" placeholder="e.g. Networking / Blue Team">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="cert-id-in">Credential ID (Optional)</label>
              <input type="text" id="cert-id-in" placeholder="e.g. THM-XXXX">
            </div>
            <div class="form-field">
              <label for="cert-url-in">Verification URL (Optional)</label>
              <input type="url" id="cert-url-in" placeholder="https://...">
            </div>
          </div>
          <div class="form-field">
            <label for="cert-notes-in">Notes (Optional)</label>
            <input type="text" id="cert-notes-in" placeholder="Key topics or practical labs completed">
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary btn-sm">Add Certificate</button>
          </div>
        </form>
        <hr class="editor-divider">
        <span class="eyebrow-label">Current Certificates (${state.certificates.length})</span>
        <div class="editor-item-list">
          ${state.certificates
            .map(
              (c, idx) => `
              <div class="editor-item-row">
                <div class="editor-item-info">
                  <strong>${escapeHtml(c.title)}</strong>
                  <span>${escapeHtml(c.issuer)} · ${escapeHtml(c.date)} ${c.isPlaceholder ? "(Sample)" : ""}</span>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-del-cert="${idx}">Remove</button>
              </div>
            `
            )
            .join("")}
        </div>
      `;

      document.getElementById("editor-add-cert-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("cert-title-in").value.trim();
        const issuer = document.getElementById("cert-issuer-in").value.trim();
        const date = document.getElementById("cert-date-in").value.trim();
        if (!title || !issuer || !date) return;

        state.certificates.unshift({
          id: `cert-${Date.now()}`,
          title,
          issuer,
          date,
          status: "Earned",
          category: document.getElementById("cert-cat-in").value.trim() || "Cybersecurity",
          credentialId: document.getElementById("cert-id-in").value.trim() || "Verified",
          verifyUrl: document.getElementById("cert-url-in").value.trim(),
          notes: document.getElementById("cert-notes-in").value.trim(),
          isPlaceholder: false,
        });
        saveState();
        renderAll();
        renderEditorBody();
        showToast("Certificate added.");
      });

      body.querySelectorAll("[data-del-cert]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-del-cert"), 10);
          state.certificates.splice(idx, 1);
          saveState();
          renderAll();
          renderEditorBody();
          showToast("Certificate removed.");
        });
      });
    } else if (activeEditorTab === "skills") {
      const skills = state.skills || [];
      const perf = state.performance || { isPlaceholder: true, timeline: [] };
      const timelineStr = (perf.timeline || [])
        .map((pt) => `${pt.period}:${pt.labs}:${pt.hours}`)
        .join(", ");

      body.innerHTML = `
        <p class="modal-note">Adjust your skill domain focus levels, update skill tags, or modify monthly lab/study hours. Both graphs update immediately when saved.</p>
        <form id="editor-skills-form">
          <div class="editor-item-list">
            ${skills
              .map(
                (s, idx) => `
                <div class="glass-panel" style="padding: 14px 16px;">
                  <div class="form-row-2" style="align-items: center;">
                    <div class="form-field" style="margin-bottom: 8px;">
                      <label for="sk-cat-${idx}">Domain Title</label>
                      <input type="text" id="sk-cat-${idx}" value="${escapeHtml(s.category)}">
                    </div>
                    <div class="form-field" style="margin-bottom: 8px;">
                      <label for="sk-lvl-${idx}">Focus / Practice Level (<span id="sk-lvl-val-${idx}">${Number(s.focusLevel) || 60}</span>%)</label>
                      <input type="range" id="sk-lvl-${idx}" min="10" max="100" value="${Number(s.focusLevel) || 60}">
                    </div>
                  </div>
                  <div class="form-field" style="margin-bottom: 0;">
                    <label for="sk-items-${idx}">Skills (comma separated)</label>
                    <input type="text" id="sk-items-${idx}" value="${escapeHtml((s.items || []).join(", "))}">
                  </div>
                </div>
              `
              )
              .join("")}
          </div>
          <hr class="editor-divider">
          <div class="form-field">
            <label for="perf-timeline-in">Performance Timeline (format: <code>Month:Labs:Hours</code>, comma separated)</label>
            <input type="text" id="perf-timeline-in" value="${escapeHtml(timelineStr)}">
          </div>
          <label style="display:flex; align-items:center; gap:8px; margin-bottom:14px; font-size:13.5px;">
            <input type="checkbox" id="perf-placeholder-in" ${perf.isPlaceholder ? "checked" : ""}>
            Mark performance metrics as Editable Sample Data
          </label>
          <button type="submit" class="btn btn-primary btn-sm">Update Skills &amp; Graphs</button>
        </form>
      `;

      skills.forEach((_, idx) => {
        const range = document.getElementById(`sk-lvl-${idx}`);
        const readout = document.getElementById(`sk-lvl-val-${idx}`);
        if (range && readout) {
          range.addEventListener("input", () => {
            readout.textContent = range.value;
          });
        }
      });

      document.getElementById("editor-skills-form").addEventListener("submit", (e) => {
        e.preventDefault();
        state.skills = skills.map((s, idx) => ({
          ...s,
          category: document.getElementById(`sk-cat-${idx}`).value.trim() || s.category,
          focusLevel: parseInt(document.getElementById(`sk-lvl-${idx}`).value, 10) || 50,
          items: document
            .getElementById(`sk-items-${idx}`)
            .value.split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }));

        const parsedTimeline = document
          .getElementById("perf-timeline-in")
          .value.split(",")
          .map((chunk) => chunk.trim())
          .filter(Boolean)
          .map((chunk) => {
            const [period, labs, hours] = chunk.split(":").map((x) => x.trim());
            return {
              period: period || "Pt",
              labs: Math.max(0, parseInt(labs, 10) || 0),
              hours: Math.max(0, parseInt(hours, 10) || 0),
            };
          });

        state.performance = {
          ...perf,
          isPlaceholder: document.getElementById("perf-placeholder-in").checked,
          timeline: parsedTimeline.length ? parsedTimeline : perf.timeline,
        };

        saveState();
        renderAll();
        showToast("Skills and graphs updated.");
      });
    } else if (activeEditorTab === "profile") {
      const p = state.profile;
      const c = state.contact;
      body.innerHTML = `
        <form id="editor-profile-form">
          <div class="form-row-2">
            <div class="form-field">
              <label for="ed-name">Full Name</label>
              <input type="text" id="ed-name" value="${escapeHtml(p.name)}">
            </div>
            <div class="form-field">
              <label for="ed-monogram">Monogram (2 chars)</label>
              <input type="text" id="ed-monogram" maxlength="3" value="${escapeHtml(state.meta.monogram)}">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="ed-uni">University</label>
              <input type="text" id="ed-uni" value="${escapeHtml(p.university)}">
            </div>
            <div class="form-field">
              <label for="ed-deg">Degree / Program</label>
              <input type="text" id="ed-deg" value="${escapeHtml(p.degree)}">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="ed-loc">Location</label>
              <input type="text" id="ed-loc" value="${escapeHtml(p.location)}">
            </div>
            <div class="form-field">
              <label for="ed-email">Contact Email</label>
              <input type="email" id="ed-email" value="${escapeHtml(c.email)}">
            </div>
          </div>
          <div class="form-field">
            <label for="ed-headline">Hero Headline</label>
            <input type="text" id="ed-headline" value="${escapeHtml(p.headline)}">
          </div>
          <div class="form-field">
            <label for="ed-bio">Bio (separate paragraphs with a blank line)</label>
            <textarea id="ed-bio" rows="4">${escapeHtml((p.bio || []).join("\n\n"))}</textarea>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="ed-resume">Resume URL / File Path</label>
              <input type="text" id="ed-resume" value="${escapeHtml(state.actions.resumeUrl)}">
            </div>
            <div class="form-field">
              <label for="ed-booking">Booking Link (Cal.com / Calendly, optional)</label>
              <input type="text" id="ed-booking" value="${escapeHtml(state.actions.bookingUrl || "")}">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="ed-photo-file">Profile Photo (upload)</label>
              <input type="file" id="ed-photo-file" accept="image/*">
            </div>
            <div class="form-field">
              <label for="ed-photo-url">Or Photo Path / URL</label>
              <input type="text" id="ed-photo-url" placeholder="./assets/portrait.jpg" value="${escapeHtml(String(p.portraitUrl || "").startsWith("data:") ? "" : p.portraitUrl || "")}">
            </div>
          </div>
          ${p.portraitUrl ? `<button type="button" class="btn btn-ghost btn-sm" id="ed-photo-remove" style="margin-bottom:14px;">Remove Current Photo</button>` : ""}
          <button type="submit" class="btn btn-primary btn-sm">Save Profile Changes</button>
        </form>
      `;

      const photoFileIn = document.getElementById("ed-photo-file");
      if (photoFileIn) {
        photoFileIn.addEventListener("change", () => {
          const file = photoFileIn.files && photoFileIn.files[0];
          if (!file || !file.type.startsWith("image/")) return;
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              // Downscale to a square 360px JPEG so it fits in browser storage
              const size = 360;
              const canvas = document.createElement("canvas");
              canvas.width = size;
              canvas.height = size;
              const ctx = canvas.getContext("2d");
              const side = Math.min(img.width, img.height);
              const sx = (img.width - side) / 2;
              const sy = (img.height - side) / 2;
              ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
              state.profile.portraitUrl = canvas.toDataURL("image/jpeg", 0.86);
              saveState();
              renderAll();
              showToast("Photo updated.");
            };
            img.src = reader.result;
          };
          reader.readAsDataURL(file);
        });
      }

      const photoRemoveBtn = document.getElementById("ed-photo-remove");
      if (photoRemoveBtn) {
        photoRemoveBtn.addEventListener("click", () => {
          state.profile.portraitUrl = "";
          saveState();
          renderAll();
          renderEditorBody();
          showToast("Photo removed.");
        });
      }

      document.getElementById("editor-profile-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const photoUrlVal = document.getElementById("ed-photo-url").value.trim();
        if (photoUrlVal) state.profile.portraitUrl = photoUrlVal;
        state.profile.portraitAlt = `Portrait of ${document.getElementById("ed-name").value.trim() || "portfolio owner"}`;
        state.profile.name = document.getElementById("ed-name").value.trim() || "[YOUR NAME]";
        state.meta.monogram = document.getElementById("ed-monogram").value.trim() || "YN";
        state.meta.siteTitle = `${state.profile.name} — Cybersecurity Engineering Portfolio`;
        state.profile.university = document.getElementById("ed-uni").value.trim();
        state.profile.degree = document.getElementById("ed-deg").value.trim();
        state.profile.location = document.getElementById("ed-loc").value.trim();
        state.contact.email = document.getElementById("ed-email").value.trim();
        state.profile.headline = document.getElementById("ed-headline").value.trim();
        state.profile.bio = document
          .getElementById("ed-bio")
          .value.split(/\n\s*\n/)
          .map((s) => s.trim())
          .filter(Boolean);
        state.actions.resumeUrl = document.getElementById("ed-resume").value.trim();
        state.actions.bookingUrl = document.getElementById("ed-booking").value.trim();
        saveState();
        renderAll();
        showToast("Profile updated.");
      });
    } else if (activeEditorTab === "experience") {
      const exp = state.experience[0] || {
        role: "",
        organization: "",
        dates: "",
        location: "",
        summary: "",
        responsibilities: [],
        tags: [],
        isPlaceholder: true,
      };
      body.innerHTML = `
        <form id="editor-exp-form">
          <div class="form-row-2">
            <div class="form-field">
              <label for="exp-role-in">Role Title</label>
              <input type="text" id="exp-role-in" value="${escapeHtml(exp.role)}">
            </div>
            <div class="form-field">
              <label for="exp-org-in">Organization</label>
              <input type="text" id="exp-org-in" value="${escapeHtml(exp.organization)}">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="exp-dates-in">Dates</label>
              <input type="text" id="exp-dates-in" value="${escapeHtml(exp.dates)}">
            </div>
            <div class="form-field">
              <label for="exp-loc-in">Location</label>
              <input type="text" id="exp-loc-in" value="${escapeHtml(exp.location)}">
            </div>
          </div>
          <div class="form-field">
            <label for="exp-sum-in">Summary</label>
            <textarea id="exp-sum-in" rows="2">${escapeHtml(exp.summary)}</textarea>
          </div>
          <div class="form-field">
            <label for="exp-bullets-in">Responsibilities (one per line)</label>
            <textarea id="exp-bullets-in" rows="4">${escapeHtml((exp.responsibilities || []).join("\n"))}</textarea>
          </div>
          <label style="display:flex; align-items:center; gap:8px; margin-bottom:14px; font-size:13.5px;">
            <input type="checkbox" id="exp-placeholder-in" ${exp.isPlaceholder ? "checked" : ""}>
            Mark as Sample / Dummy Placeholder
          </label>
          <button type="submit" class="btn btn-primary btn-sm">Update Internship Card</button>
        </form>
      `;

      document.getElementById("editor-exp-form").addEventListener("submit", (e) => {
        e.preventDefault();
        state.experience[0] = {
          ...exp,
          role: document.getElementById("exp-role-in").value.trim(),
          organization: document.getElementById("exp-org-in").value.trim(),
          dates: document.getElementById("exp-dates-in").value.trim(),
          location: document.getElementById("exp-loc-in").value.trim(),
          summary: document.getElementById("exp-sum-in").value.trim(),
          responsibilities: document
            .getElementById("exp-bullets-in")
            .value.split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          isPlaceholder: document.getElementById("exp-placeholder-in").checked,
          type: document.getElementById("exp-placeholder-in").checked ? "Internship · Sample Data" : "Internship",
        };
        saveState();
        renderAll();
        showToast("Experience updated.");
      });
    } else if (activeEditorTab === "projects") {
      body.innerHTML = `
        <p class="modal-note">Add a new project to your portfolio grid or remove sample items.</p>
        <form id="editor-add-proj-form">
          <div class="form-row-2">
            <div class="form-field">
              <label for="proj-title-in">Project Title</label>
              <input type="text" id="proj-title-in" required placeholder="e.g. Packet Capture Anomaly Script">
            </div>
            <div class="form-field">
              <label for="proj-cat-in">Category</label>
              <input type="text" id="proj-cat-in" required placeholder="e.g. Network Defense">
            </div>
          </div>
          <div class="form-field">
            <label for="proj-sum-in">Short Description</label>
            <textarea id="proj-sum-in" rows="2" required placeholder="Concise summary of what you built and learned"></textarea>
          </div>
          <div class="form-row-2">
            <div class="form-field">
              <label for="proj-tags-in">Tags (comma separated)</label>
              <input type="text" id="proj-tags-in" placeholder="Python, Scapy, Wireshark">
            </div>
            <div class="form-field">
              <label for="proj-repo-in">Repository URL</label>
              <input type="url" id="proj-repo-in" placeholder="https://github.com/...">
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Add Project</button>
        </form>
        <hr class="editor-divider">
        <div class="editor-item-list">
          ${state.projects
            .map(
              (proj, idx) => `
              <div class="editor-item-row">
                <div class="editor-item-info">
                  <strong>${escapeHtml(proj.title)}</strong>
                  <span>${escapeHtml(proj.category)} ${proj.isPlaceholder ? "(Sample)" : ""}</span>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-del-proj="${idx}">Remove</button>
              </div>
            `
            )
            .join("")}
        </div>
      `;

      document.getElementById("editor-add-proj-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("proj-title-in").value.trim();
        const category = document.getElementById("proj-cat-in").value.trim();
        const summary = document.getElementById("proj-sum-in").value.trim();
        if (!title || !category || !summary) return;
        const tags = document
          .getElementById("proj-tags-in")
          .value.split(",")
          .map((t) => t.trim())
          .filter(Boolean);

        state.projects.unshift({
          id: `proj-${Date.now()}`,
          category,
          title,
          summary,
          tags,
          demoUrl: "",
          repoUrl: document.getElementById("proj-repo-in").value.trim(),
          caseStudy: { overview: summary, approach: [], outcome: "" },
          isPlaceholder: false,
        });
        saveState();
        renderAll();
        renderEditorBody();
        showToast("Project added.");
      });

      body.querySelectorAll("[data-del-proj]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-del-proj"), 10);
          state.projects.splice(idx, 1);
          saveState();
          renderAll();
          renderEditorBody();
          showToast("Project removed.");
        });
      });
    } else if (activeEditorTab === "export") {
      body.innerHTML = `
        <p class="modal-note">
          Browser edits are saved locally in <code>localStorage</code> for instant preview. To make your edits permanent across deployments, export and replace <code>data/portfolio-data.js</code> in your project folder.
        </p>
        <div class="modal-actions-row">
          <button type="button" class="btn btn-primary" id="export-data-js-btn">Download Updated portfolio-data.js</button>
          <button type="button" class="btn btn-secondary" id="reset-data-btn">Reset to File Defaults</button>
        </div>
      `;

      document.getElementById("export-data-js-btn").addEventListener("click", () => {
        const content = `/**\n * Updated Portfolio Configuration\n */\nwindow.PORTFOLIO_DATA = ${JSON.stringify(state, null, 2)};\n`;
        const blob = new Blob([content], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "portfolio-data.js";
        a.click();
        URL.revokeObjectURL(url);
        showToast("Exported portfolio-data.js");
      });

      document.getElementById("reset-data-btn").addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        state = deepClone(window.PORTFOLIO_DATA || {});
        renderAll();
        showToast("Reset to defaults from data/portfolio-data.js");
      });
    }
  }

  function initEditor() {
    const openBtn = document.getElementById("open-editor-btn");
    const addCertBtn = document.getElementById("add-certificate-btn");
    const editSkillsBtn = document.getElementById("edit-skills-btn");

    if (openBtn) openBtn.addEventListener("click", () => openEditorModal("certificates"));
    if (addCertBtn) addCertBtn.addEventListener("click", () => openEditorModal("certificates"));
    if (editSkillsBtn) editSkillsBtn.addEventListener("click", () => openEditorModal("skills"));

    document.querySelectorAll(".editor-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeEditorTab = tab.dataset.editorTab;
        renderEditorTabs();
        renderEditorBody();
      });
    });

    // Certificate Filter Pills
    document.querySelectorAll("[data-cert-filter]").forEach((pill) => {
      pill.addEventListener("click", () => {
        certFilter = pill.getAttribute("data-cert-filter");
        document.querySelectorAll("[data-cert-filter]").forEach((p) => {
          p.classList.toggle("is-active", p === pill);
        });
        renderCertificates();
        bindTiltCards();
        observeReveals();
      });
    });
  }

  // ==========================================================================
  // CONTACT FORM & COPY EMAIL
  // ==========================================================================

  function initContactForm() {
    const copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyText(state.contact.email, "Email"));
    }

    const form = document.getElementById("contact-form");
    const statusEl = document.getElementById("contact-form-status");
    if (!form || !statusEl) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const topic = document.getElementById("contact-topic").value;
      const message = document.getElementById("contact-message").value.trim();

      if (!name || !email || !message) {
        statusEl.textContent = "Please fill in your name, email, and message.";
        return;
      }

      const actionUrl = sanitizeUrl(state.contact.formAction);
      if (actionUrl) {
        statusEl.textContent = "Sending...";
        try {
          const res = await fetch(actionUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, email, topic, message }),
          });
          if (res.ok) {
            statusEl.textContent = "Message sent. Thank you for reaching out!";
            form.reset();
            return;
          }
        } catch (_) {
          // Fall through to mailto fallback
        }
      }

      const subject = encodeURIComponent(`[Portfolio] ${topic} — ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\nTopic: ${topic}\n\n${message}`);
      window.location.href = `mailto:${state.contact.email}?subject=${subject}&body=${body}`;
      statusEl.textContent = `Opening your mail client to send to ${state.contact.email}.`;
    });
  }

  // ==========================================================================
  // BOOTSTRAP
  // ==========================================================================

  function initGlobalBackground() {
    const layer = document.getElementById("global-bg-3d-layer");
    const img = document.getElementById("global-bg-3d-img");
    const progressBar = document.getElementById("scroll-progress");
    if (!layer || !img) return;

    img.addEventListener("error", () => {
      layer.classList.add("is-missing");
    });

    let ticking = false;
    function update() {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (progressBar) {
        progressBar.style.width = `${(p * 100).toFixed(2)}%`;
      }

      if (reducedMotion) {
        img.style.transform = "";
        return;
      }
      // Slow 3D drift tied to whole-page scroll: gentle push-in and tilt
      const scale = (1.08 + p * 0.1).toFixed(4);
      const ty = (-p * 4).toFixed(2);
      const rotX = (1.5 - p * 3).toFixed(2);
      const rotY = (-2 + p * 4).toFixed(2);
      img.style.transform = `translate3d(0, ${ty}%, 0) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
    update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderAll();
    initGlobalBackground();
    initNavigation();
    initCyberGuideControls();
    initHeroSequence();
    initModals();
    initEditor();
    initContactForm();
  });
})();

