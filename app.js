// Interactive Azure Databricks Workspace Portfolio Controller — Mukesh Saren Ramu

(() => {
  const {
    profile,
    kpis,
    pipelineNodes,
    projects,
    skills,
    experience,
    certifications,
    education,
  } = PORTFOLIO_DATA;

  const repoStats = new Map();
  let searchQuery = "";

  // 1. Theme Toggle (Light DuBois UI default)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("msr-theme-v2");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  } else {
    root.setAttribute("data-theme", "light");
  }

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("msr-theme-v2", next);
  });

  // 2. Responsive Sidebar Drawer + Active Nav Highlight
  const sidebar = document.getElementById("sidebar");
  document.getElementById("sidebarToggle")?.addEventListener("click", () => {
    sidebar?.classList.add("open");
  });
  document.getElementById("sidebarClose")?.addEventListener("click", () => {
    sidebar?.classList.remove("open");
  });

  const navItems = Array.from(document.querySelectorAll(".sidebar-nav .nav-item"));
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      navItems.forEach((n) => n.classList.toggle("active", n === item));
      sidebar?.classList.remove("open");
    });
  });

  // 3. Workspace Live Search (filters projects & skills, supports "/" shortcut)
  const searchInput = document.getElementById("workspaceSearch");
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      searchInput?.focus();
    }
  });

  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderProjects();
    renderSkills();
    if (searchQuery) {
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  // 4. Interactive Medallion Workflows DAG
  const dagFlow = document.getElementById("dagFlow");
  const dagInspector = document.getElementById("dagInspector");
  let activeNodeId = pipelineNodes[0].id;

  function renderDag() {
    if (!dagFlow || !dagInspector) return;
    dagFlow.innerHTML = pipelineNodes
      .map(
        (node) => `
      <button
        class="dag-node ${node.id === activeNodeId ? "active" : ""}"
        role="tab"
        aria-selected="${node.id === activeNodeId}"
        data-node="${node.id}"
      >
        <div class="dag-node-left">
          <span class="dag-indicator ${node.color}" aria-hidden="true"></span>
          <div>
            <span class="dag-stage mono">${node.stage}</span>
            <span class="dag-name">${node.title}</span>
          </div>
        </div>
        <span class="dag-metric mono">${node.metric}</span>
      </button>
    `
      )
      .join("");

    const active = pipelineNodes.find((n) => n.id === activeNodeId) || pipelineNodes[0];
    dagInspector.innerHTML = `
      <div class="dag-inspector-tools mono">${active.tools}</div>
      <p>${active.detail}</p>
    `;

    dagFlow.querySelectorAll(".dag-node").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeNodeId = btn.dataset.node;
        renderDag();
      });
    });
  }

  // 5. KPI Strip
  function renderKpis() {
    const grid = document.getElementById("kpiGrid");
    if (!grid) return;
    grid.innerHTML = kpis
      .map(
        (kpi) => `
      <article class="kpi-card" data-accent="${kpi.accent}">
        <div class="kpi-value">${kpi.value}</div>
        <div class="kpi-label">${kpi.label}</div>
        <div class="kpi-detail">${kpi.detail}</div>
      </article>
    `
      )
      .join("");
  }

  // 6. Repos & Projects Grid
  let activeProjectFilter = "all";

  function renderProjects() {
    const grid = document.getElementById("projectsGrid");
    if (!grid) return;

    const filtered = projects.filter((p) => {
      const catOk = activeProjectFilter === "all" || p.category === activeProjectFilter;
      if (!catOk) return false;
      if (!searchQuery) return true;
      const hay = `${p.title} ${p.repo} ${p.summary} ${p.categoryLabel} ${p.stack.join(" ")}`.toLowerCase();
      return hay.includes(searchQuery);
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="exp-card" style="grid-column:1/-1">No matching repositories for "<strong>${searchQuery}</strong>". Clear search to view all 9 repositories.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((project) => {
        const live = repoStats.get(project.repo.toLowerCase());
        const liveBadge = live
          ? `<span class="repo-meta mono">★ ${live.stars} · ${live.language || "Python"}</span>`
          : `<span class="repo-meta mono">Repos/${project.repo}</span>`;

        return `
        <article class="project-card">
          <div class="project-top">
            <span class="cat-badge mono">${project.categoryLabel}</span>
            ${liveBadge}
          </div>
          <h3 class="project-title">${project.title}</h3>
          <div class="project-highlight mono">${project.highlight}</div>
          <p class="project-summary">${project.summary}</p>
          <div class="chip-list">
            ${project.stack.map((tech) => `<span class="chip">${tech}</span>`).join("")}
          </div>
          <div class="project-actions">
            <button class="btn btn-sm btn-secondary inspect-btn" data-project="${project.id}">
              Inspect DAG
            </button>
            <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">
              GitHub ↗
            </a>
          </div>
        </article>
      `;
      })
      .join("");

    grid.querySelectorAll(".inspect-btn").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
    });
  }

  document.getElementById("projectFilters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeProjectFilter = btn.dataset.filter;
    document
      .querySelectorAll("#projectFilters .filter-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderProjects();
  });

  // 7. Architecture Modal
  const modal = document.getElementById("projectModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalGithubLink = document.getElementById("modalGithubLink");

  function openProjectModal(projectId) {
    const project = projects.find((p) => p.id === projectId);
    if (!project || !modal) return;

    modalCategory.textContent = `Repos / ${profile.githubUsername} / ${project.repo}`;
    modalTitle.textContent = project.title;
    modalGithubLink.href = project.url;

    modalBody.innerHTML = `
      <div>
        <h4 class="modal-section-label mono">SYSTEM ARCHITECTURE FLOW</h4>
        <div class="arch-flow">
          ${project.architecture
            .map(
              (s, i) => `
            <div class="arch-step">
              <span class="arch-step-num mono">0${i + 1} · ${s.step}</span>
              <div class="arch-step-title">${s.label}</div>
              <div class="arch-step-sub">${s.sub}</div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>

      <div>
        <h4 class="modal-section-label mono">BENCHMARKS &amp; DESIGN HIGHLIGHTS</h4>
        <div class="metrics-table">
          ${project.metrics
            .map(
              (m) => `
            <div class="metric-box">
              <span class="metric-box-label mono">${m.label}</span>
              <span class="metric-box-val">${m.value}</span>
            </div>
          `
            )
            .join("")}
        </div>
      </div>

      <div>
        <h4 class="modal-section-label mono">KEY ENGINEERING DELIVERABLES</h4>
        <ul class="modal-list">
          ${project.highlights.map((h) => `<li>${h}</li>`).join("")}
        </ul>
      </div>

      <div>
        <h4 class="modal-section-label mono">TECH STACK</h4>
        <div class="chip-list" style="margin-bottom:0">
          ${project.stack.map((t) => `<span class="chip">${t}</span>`).join("")}
        </div>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("closeModalBtn")?.addEventListener("click", closeProjectModal);
  document.getElementById("closeModalBtnFooter")?.addEventListener("click", closeProjectModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeProjectModal();
  });

  // 8. Experience
  function renderExperience() {
    const container = document.getElementById("experienceTimeline");
    if (!container) return;

    container.innerHTML = experience
      .map(
        (exp) => `
      <article class="exp-card">
        <div class="exp-header">
          <div>
            <h3 class="exp-role">${exp.role}</h3>
            <div class="exp-company">${exp.company}</div>
          </div>
          <div class="exp-meta mono">
            <div>${exp.dates}</div>
            <div>${exp.location}</div>
          </div>
        </div>
        <p class="exp-summary">${exp.summary}</p>
        <ul class="exp-bullets">
          ${exp.bullets
            .map(
              (b) => `
            <li class="exp-bullet">
              <span class="exp-metric">${b.metric}</span>
              <span class="exp-text">${b.text}</span>
            </li>
          `
            )
            .join("")}
        </ul>
        ${
          exp.awards.length
            ? `<div class="awards-row">
                ${exp.awards.map((a) => `<span class="award-badge">★ ${a}</span>`).join("")}
              </div>`
            : ""
        }
      </article>
    `
      )
      .join("");
  }

  // 9. Catalog / Skills Matrix
  function renderSkills() {
    const grid = document.getElementById("skillsGrid");
    if (!grid) return;

    const filtered = skills.filter((group) => {
      if (!searchQuery) return true;
      const hay = `${group.category} ${group.items.join(" ")}`.toLowerCase();
      return hay.includes(searchQuery);
    });

    grid.innerHTML = filtered
      .map(
        (group) => `
      <article class="skill-card">
        <h3 class="skill-cat">${group.category}</h3>
        ${group.note ? `<p class="skill-note mono">${group.note}</p>` : ""}
        <div class="chip-list" style="margin-bottom:0">
          ${group.items.map((item) => `<span class="chip">${item}</span>`).join("")}
        </div>
      </article>
    `
      )
      .join("");
  }

  // 10. Certifications
  let activeIssuer = "all";

  function renderCertifications() {
    const grid = document.getElementById("certsGrid");
    if (!grid) return;

    const list =
      activeIssuer === "all"
        ? certifications
        : certifications.filter((c) => c.issuer === activeIssuer);

    grid.innerHTML = list
      .map(
        (cert) => `
      <article class="cert-card">
        <div>
          <div class="cert-top">
            <span class="issuer-pill ${cert.issuer.toLowerCase()}">${cert.issuer}</span>
            <span class="tier-pill">${cert.tier}</span>
          </div>
          <h3 class="cert-title">${cert.title}</h3>
        </div>
        <div class="cert-footer mono">
          <span class="cert-valid">${cert.valid}</span>
          <a href="${cert.url}" target="_blank" rel="noopener noreferrer" class="cert-verify">
            Verify ↗
          </a>
        </div>
      </article>
    `
      )
      .join("");
  }

  document.getElementById("certFilters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeIssuer = btn.dataset.issuer;
    document
      .querySelectorAll("#certFilters .filter-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderCertifications();
  });

  // 11. Education
  function renderEducation() {
    const grid = document.getElementById("educationGrid");
    if (!grid) return;

    grid.innerHTML = education
      .map(
        (edu) => `
      <article class="edu-card">
        <div class="edu-dates mono">${edu.dates} · ${edu.location}</div>
        <h3 class="edu-degree">${edu.degree}</h3>
        <p class="edu-inst">${edu.institution}</p>
        ${
          edu.modules.length
            ? `<div class="chip-list" style="margin-bottom:0">
                ${edu.modules.map((m) => `<span class="chip">${m}</span>`).join("")}
              </div>`
            : ""
        }
      </article>
    `
      )
      .join("");
  }

  // 12. Interactive Databricks SQL Editor Run Button + Copy Buttons
  const runSqlBtn = document.getElementById("runSqlBtn");
  const sqlRuntime = document.getElementById("sqlRuntime");
  runSqlBtn?.addEventListener("click", () => {
    if (!sqlRuntime) return;
    runSqlBtn.disabled = true;
    sqlRuntime.textContent = "Running on Dublin Serverless...";
    setTimeout(() => {
      const ms = (0.08 + Math.random() * 0.08).toFixed(2);
      sqlRuntime.textContent = `${ms}s · Refreshed just now`;
      runSqlBtn.disabled = false;
    }, 350);
  });

  function attachCopy(button, text) {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        const orig = button.textContent;
        button.textContent = "Copied!";
        setTimeout(() => {
          button.textContent = orig;
        }, 1500);
      } catch {
        button.textContent = "Copy failed";
      }
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    attachCopy(btn, btn.dataset.copy);
  });

  const copySqlBtn = document.getElementById("copySqlBtn");
  const sqlCode = document.getElementById("sqlCode");
  if (copySqlBtn && sqlCode) {
    attachCopy(copySqlBtn, sqlCode.textContent.trim());
  }

  // 13. Footer Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 14. Live GitHub Enrichment
  async function enrichFromGitHub() {
    try {
      const res = await fetch(
        `https://api.github.com/users/${profile.githubUsername}/repos?per_page=100`,
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (!res.ok) return;
      const repos = await res.json();
      if (!Array.isArray(repos)) return;
      repos.forEach((r) => {
        repoStats.set(String(r.name).toLowerCase(), {
          stars: r.stargazers_count ?? 0,
          forks: r.forks_count ?? 0,
          language: r.language || "Python",
        });
      });
      renderProjects();
    } catch {
      // Offline fallback cleanly preserved
    }
  }

  renderDag();
  renderKpis();
  renderProjects();
  renderExperience();
  renderSkills();
  renderCertifications();
  renderEducation();
  enrichFromGitHub();
})();
