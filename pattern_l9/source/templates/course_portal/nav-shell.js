(function initCtsTopHeaderAndDrawer() {
  const path = window.location.pathname.toLowerCase();
  const inSubfolder = /\/lesson_[2-7]\//.test(path);
  const base = inSubfolder ? "../" : "";

  const lessonMatch = path.match(/lesson0?(\d+)\.html/);
  const activeLesson = lessonMatch ? `l${lessonMatch[1]}` : null;
  const activeLessonNum = lessonMatch ? Number(lessonMatch[1]) : null;

  const style = document.createElement("style");
  style.textContent = `
    header.site-header, aside.sidebar { display: none !important; }
    body { display: block !important; margin: 0; }

    .cts-topbar {
      position: sticky;
      top: 0;
      z-index: 900;
      width: 100%;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(12px);
      border-bottom: 2.5px solid #DCE7FF;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    .cts-topbar-inner {
      max-width: 1380px;
      margin: 0 auto;
      padding: 0.65rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .cts-left-group {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .cts-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      text-decoration: none;
      color: #1F2A5A;
      font-weight: 800;
      font-size: 1.05rem;
      font-family: 'Fredoka', system-ui, sans-serif;
    }
    .cts-brand-star {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, #FF5C93, #FFB300);
      color: #FFFFFF;
      display: inline-grid;
      place-items: center;
      font-size: 1rem;
      flex-shrink: 0;
      box-shadow: 0 3px 8px rgba(255, 92, 147, 0.25);
    }
    .cts-menu-btn {
      border: 2px solid #DCE7FF;
      background: #F4F8FF;
      color: #1F2A5A;
      font-weight: 800;
      font-size: 0.85rem;
      padding: 0.4rem 0.85rem;
      border-radius: 999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-family: inherit;
      transition: all 0.15s ease;
    }
    .cts-menu-btn:hover {
      background: #3D7BFF;
      border-color: #3D7BFF;
      color: #FFFFFF;
    }
    .cts-center-nav {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
    .cts-pill-main {
      text-decoration: none;
      background: #E2F8EE;
      border: 2px solid #6EE7B7;
      color: #1F2A5A;
      font-weight: 800;
      font-size: 0.84rem;
      padding: 0.4rem 0.9rem;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    .cts-pill-toc {
      text-decoration: none;
      background: #FFF6D6;
      border: 2px solid #FCD34D;
      color: #1F2A5A;
      font-weight: 800;
      font-size: 0.84rem;
      padding: 0.4rem 0.9rem;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
    }
    .cts-pill-main:hover, .cts-pill-toc:hover { transform: translateY(-1px); }
    .cts-l-link {
      text-decoration: none;
      color: #4A5989;
      font-weight: 800;
      font-size: 0.86rem;
      padding: 0.4rem 0.72rem;
      border-radius: 999px;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .cts-l-link:hover { background: #EEF4FF; color: #1F2A5A; }
    .cts-l-link.active {
      background: #E6EEFF;
      color: #1F2A5A;
      box-shadow: inset 0 0 0 1.5px #BFDBFE;
    }
    .cts-right-controls {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .cts-lang-pill {
      display: inline-flex;
      background: #EEF3FF;
      padding: 3px;
      border-radius: 999px;
      border: 1.5px solid #DCE7FF;
    }
    .cts-lang-pill button {
      border: 0;
      background: transparent;
      padding: 0.32rem 0.72rem;
      border-radius: 999px;
      font-weight: 800;
      font-size: 0.82rem;
      color: #5C6B9C;
      cursor: pointer;
      font-family: inherit;
    }
    .cts-lang-pill button.active {
      background: #FFFFFF;
      color: #1F2A5A;
      box-shadow: 0 2px 6px rgba(31, 42, 90, 0.12);
    }
    .cts-drawer-mask {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.36);
      backdrop-filter: blur(2px);
      z-index: 990;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }
    .cts-drawer-mask.open { opacity: 1; pointer-events: auto; }
    .cts-drawer-panel {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 315px;
      max-width: 88vw;
      background: #FFFFFF;
      border-right: 3px solid #DCE7FF;
      box-shadow: 12px 0 32px rgba(31, 42, 90, 0.15);
      z-index: 1000;
      transform: translateX(-102%);
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      overflow-y: auto;
      padding: 1.25rem 1.1rem 2.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    .cts-drawer-panel.open { transform: translateX(0); }
    .cts-drawer-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 0.55rem;
      border-bottom: 2px solid #EEF3FF;
      margin-bottom: 0.15rem;
    }
    .cts-drawer-title {
      font-family: 'Fredoka', system-ui, sans-serif;
      font-size: 1rem;
      font-weight: 700;
      color: #1F2A5A;
    }
    .cts-drawer-x {
      border: 0;
      background: #EEF4FF;
      color: #1F2A5A;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      font-weight: 800;
      cursor: pointer;
    }
    .cts-sec-label {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #5C6B9C;
      margin-top: 0.45rem;
    }
    .cts-nav-card {
      text-decoration: none;
      color: #1F2A5A;
      padding: 0.6rem 0.8rem;
      border-radius: 14px;
      border: 2px solid transparent;
      display: flex;
      flex-direction: column;
      gap: 0.12rem;
      transition: all 0.15s ease;
    }
    .cts-nav-card:hover { background: #F4F8FF; border-color: #DCE7FF; }
    .cts-nav-card.active { background: #EEF4FF; border-color: #3D7BFF; }
    .cts-nav-card-top { font-weight: 800; font-size: 0.88rem; color: #3D7BFF; }
    .cts-nav-card-sub { font-weight: 600; font-size: 0.78rem; color: #5C6B9C; }
    .cts-sub-group {
      padding-left: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      border-left: 2.5px solid #DCE7FF;
      margin-left: 0.55rem;
    }
    .cts-sub-group a {
      text-decoration: none;
      font-size: 0.78rem;
      font-weight: 700;
      color: #5C6B9C;
      padding: 0.25rem 0.5rem;
      border-radius: 8px;
    }
    .cts-sub-group a:hover { color: #1F2A5A; background: #F4F8FF; }
  `;
  document.head.appendChild(style);

  const meta = window.COURSE_META || {
    brandEn: "EDA Course Suite",
    brandZh: "EDA 课程套件",
    lessons: []
  };

  const lessonPillsHtml = (meta.lessons || []).map(l =>
    `<a class="cts-l-link ${activeLesson === "l" + l.num ? "active" : ""}" href="${base}${l.href}">L${l.num}</a>`
  ).join("");

  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <header class="cts-topbar">
      <div class="cts-topbar-inner">
        <div class="cts-left-group">
          <a class="cts-brand" href="${base}index.html">
            <span class="cts-brand-star">★</span>
            <span id="cts-top-brand">${meta.brandEn}</span>
          </a>

          <button type="button" class="cts-menu-btn" id="cts-open-menu" aria-label="Toggle Navigation Menu">
            <span style="font-size:1.05rem;line-height:1">☰</span>
            <span id="cts-menu-lbl">Menu</span>
          </button>

          <nav class="cts-center-nav" aria-label="Primary Navigation">
            <a class="cts-pill-main" href="${base}index.html" id="cts-top-main">🏠 Main Suite (index)</a>
            <a class="cts-pill-toc" href="${base}toc.html" id="cts-top-toc">📚 Table of Contents</a>
            ${lessonPillsHtml}
          </nav>
        </div>

        <div class="cts-right-controls">
          <div class="cts-lang-pill" role="tablist" aria-label="Language Switch">
            <button type="button" data-cts-lang="en" class="active">EN</button>
            <button type="button" data-cts-lang="zh">中文</button>
          </div>
        </div>
      </div>
    </header>

    <div class="cts-drawer-mask" id="cts-drawer-mask"></div>
    <aside class="cts-drawer-panel" id="cts-drawer-panel" aria-label="Sidebar Navigation">
      <div class="cts-drawer-hdr">
        <span class="cts-drawer-title" id="cts-drawer-heading">Course Navigation</span>
        <button type="button" class="cts-drawer-x" id="cts-close-menu" aria-label="Close Menu">✕</button>
      </div>
      <div id="cts-drawer-body"></div>
    </aside>
  `;
  document.body.prepend(wrapper);

  function renderDrawerContent(lang) {
    const isZh = lang === "zh";
    const bodyEl = document.getElementById("cts-drawer-body");
    const headingEl = document.getElementById("cts-drawer-heading");

    document.getElementById("cts-top-brand").textContent = isZh ? (meta.brandZh || meta.brandEn) : meta.brandEn;
    document.getElementById("cts-top-main").textContent = isZh ? "🏠 课程主页 (index)" : "🏠 Main Suite (index)";
    document.getElementById("cts-top-toc").textContent = isZh ? "📚 课程总目录" : "📚 Table of Contents";
    document.getElementById("cts-menu-lbl").textContent = isZh ? "菜单" : "Menu";

    if (activeLessonNum) {
      headingEl.textContent = isZh ? `第 ${activeLessonNum} 课导航菜单` : `Lesson ${activeLessonNum} Menu`;
      const allLessonsLinks = (meta.lessons || []).map(l =>
        `<a href="${base}${l.href}">Lesson ${l.num} · ${isZh ? (l.shortZh || l.shortEn) : l.shortEn}</a>`
      ).join("");
      bodyEl.innerHTML = `
        <div class="cts-sec-label">${isZh ? `第 ${activeLessonNum} 课页面导航` : `LESSON ${activeLessonNum} SECTIONS`}</div>
        <a class="cts-nav-card active" href="#lesson-video">
          <span class="cts-nav-card-top">${isZh ? "🎬 教学视频与检查点" : "🎬 Video & Checkpoints"}</span>
          <span class="cts-nav-card-sub">${isZh ? "自动暂停互动问答视频" : "Narrated Video & Auto-Pause Quiz"}</span>
        </a>
        <a class="cts-nav-card" href="#compiled-lab">
          <span class="cts-nav-card-top">${isZh ? "🧭 交互拖拽实验" : "🧭 Interactive Grid Lab"}</span>
          <span class="cts-nav-card-sub">${isZh ? "实时参数调节与可视化" : "Interactive Routing & Skew Lab"}</span>
        </a>
        <a class="cts-nav-card" href="#lesson-quiz-card">
          <span class="cts-nav-card-top">${isZh ? "📝 随堂知识测验 (quiz.json)" : "📝 Lesson Practice Quiz"}</span>
          <span class="cts-nav-card-sub">${isZh ? "外部题库驱动的即时测验" : "External JSON Quiz & Instant Scoring"}</span>
        </a>
        <div class="cts-sec-label">${isZh ? "切换课程页面" : "ALL LESSONS"}</div>
        <div class="cts-sub-group">
          <a href="${base}index.html">${isZh ? "🏠 返回课程总览主页" : "🏠 Back to Course Overview"}</a>
          ${allLessonsLinks}
        </div>
      `;
    } else {
      headingEl.textContent = isZh ? "课程总览与目录" : "Course Overview";
      const cardsHtml = (meta.lessons || []).map(l => `
        <a class="cts-nav-card" href="${base}index.html#${l.id}">
          <span class="cts-nav-card-top">${isZh ? `第 ${l.num} 课` : `Lesson ${l.num}`}</span>
          <span class="cts-nav-card-sub">${isZh ? (l.shortZh || l.shortEn) : l.shortEn}</span>
        </a>
        <div class="cts-sub-group">
          <a href="${base}index.html#${l.id}-media">${isZh ? "交互式课程演练" : "Interactive Walkthrough"}</a>
          <a href="${base}index.html#${l.id}-lab">${isZh ? "交互拖拽实验" : "Interactive Grid Lab"}</a>
          <a href="${base}index.html#${l.id}-quiz">${isZh ? "随堂测验 (quiz.json)" : "Practice Quiz (quiz.json)"}</a>
        </div>
      `).join("");

      bodyEl.innerHTML = `
        <div class="cts-sec-label">${isZh ? "课程总览" : "COURSE OVERVIEW"}</div>
        <a class="cts-nav-card active" href="${base}index.html#course-intro">
          <span class="cts-nav-card-top">${isZh ? "Introduction · 课程导论" : "Introduction · Overview"}</span>
          <span class="cts-nav-card-sub">${isZh ? "核心概念与时序目标" : "Core Concepts & Timing Goals"}</span>
        </a>
        <a class="cts-nav-card" href="${base}index.html#compiled-overview-video">
          <span class="cts-nav-card-top">${isZh ? "Compiled Overview Video" : "Compiled Overview Video"}</span>
          <span class="cts-nav-card-sub">${isZh ? "视频检查点与全章串联" : "Video Checkpoints & Synthesis"}</span>
        </a>
        <div class="cts-sec-label">${isZh ? "课程章节" : "COURSE LESSONS"}</div>
        ${cardsHtml}
      `;
    }

    bodyEl.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => toggleDrawer(false));
    });
  }

  const panel = document.getElementById("cts-drawer-panel");
  const mask = document.getElementById("cts-drawer-mask");

  function toggleDrawer(open) {
    panel.classList.toggle("open", open);
    mask.classList.toggle("open", open);
  }

  document.getElementById("cts-open-menu").addEventListener("click", () => {
    toggleDrawer(!panel.classList.contains("open"));
  });
  document.getElementById("cts-close-menu").addEventListener("click", () => toggleDrawer(false));
  mask.addEventListener("click", () => toggleDrawer(false));

  function setLanguage(lang) {
    window.currentLang = lang;
    document.querySelectorAll("[data-cts-lang]").forEach(b => {
      b.classList.toggle("active", b.dataset.ctsLang === lang);
    });
    renderDrawerContent(lang);
    if (typeof window.applyLanguage === "function") {
      window.applyLanguage(lang);
    }
  }

  document.querySelectorAll("[data-cts-lang]").forEach(btn => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.ctsLang));
  });

  renderDrawerContent(window.currentLang || "en");
})();
