(function initCoursePortal() {
  window.currentLang = "en";
  let currentLang = "en";
  let QUIZ_BANK = null;

  const UI = {
    en: {
      docTitle: "EDA CTS Capstone · Lessons 2–7 Interactive Suite",
      btnFullRepo: "📚 Full GitHub Repo → toc.html",
      openStandalone: "Open lesson page & quiz →",
      introEyebrow: "EDA Physical Design · Clock Tree Synthesis (CTS)",
      introTitle1: "Why ",
      introTitleGrad: "Clock Tree Synthesis",
      introTitle2: " Matters",
      introLead: "In modern synchronous digital chips, millions of flip-flops rely on a single periodic clock edge to capture and launch data in lockstep. Sitting directly between <strong>Cell Placement</strong> and <strong>Signal Routing</strong>, <strong>Clock Tree Synthesis (CTS)</strong> constructs a balanced distribution network from the clock root <code>CLK (6, 4)</code> to every sequential sink so the clock signal arrives simultaneously across the silicon die.",
      p1Title: "1. Synchronous Heartbeat",
      p1Desc: "Delivers the clock edge from a single root source to thousands of register clock pins across the chip.",
      p2Title: "2. Setup & Hold Timing Safety",
      p2Desc: "Excessive clock skew causes setup violations (missed cycle deadlines) or catastrophic hold violations (data race-through).",
      p3Title: "3. Zero-Skew Tree Topologies",
      p3Desc: "Uses Steiner hubs, recursive H-trees, MMM bipartitioning, and zero-skew merging to equalize arrival times.",
      p4Title: "4. Wirelength & Buffer Discipline",
      p4Desc: "Balances insertion delay and branch degree without wasting metal routing tracks or excessive dynamic power.",
      ovVidEyebrow: "Master Course Video · lesson/cts_overview_narrated.mp4",
      ovVidTitle: "Compiled CTS Overview Video (Lessons 2–7 Synthesis)",
      ovVidDesc: "Watch the narrated synthesis video connecting all six CTS stages—from initial sink placement and Steiner hub balancing to recursive H-trees, MMM partitioning, zero-skew merging, and branch-point extraction.",
      ovVidPlay: "▶ Play / Pause",
      ovVidFs: "⛶ Fullscreen",
      ovJumpLbl: "Video Checkpoints:",
      vidWalkLabel: "Interactive Lesson Walkthrough",
      vidPlayBtn: "▶ Play Walkthrough",
      vidPauseBtn: "⏸ Pause",
      vidRestartBtn: "↺ Restart",
      labEyebrow: "Interactive 12×8 Manhattan Routing Lab",
      labHint: "Drag the yellow Steiner hub / merge tap or any blue sink (A–F) directly on the 12×8 grid.",
      lblMax: "Max Latency",
      lblMin: "Min Latency",
      lblSkew: "Global Skew",
      lblSpec: "Lesson Metric",
      btnHubUp: "Hub Y +0.5 ↑",
      btnHubDown: "Hub Y −0.5 ↓",
      btnHubLeft: "Hub X −0.5 ←",
      btnHubRight: "Hub X +0.5 →",
      btnResetGrid: "↺ Reset Grid",
      legClk: "CLK Root (6,4)",
      legHub: "Steiner Hub / Merge Tap",
      legSink: "Register Sinks (A–F)",
      legSel: "Selected / Branch Node",
      inspHeading: "Live Node & Path Inspector",
      sinkTagsHeading: "All Sinks (Click to Highlight)",
      capHeader: "LIVE WALKTHROUGH CAPTIONS",
      quizBadge: "External quiz.json · Practice Check",
      quizLoading: "Loading questions from quiz.json…",
      quizFallback: "Serve via HTTP (e.g. python3 serve.py) to load external quiz.json automatically."
    },
    zh: {
      docTitle: "EDA 时钟树综合 (CTS) · 第 2–7 课交互式实验套件",
      btnFullRepo: "📚 完整 GitHub 仓库目录 → toc.html",
      openStandalone: "打开独立课程与测验页 →",
      introEyebrow: "EDA 物理设计 · 时钟树综合 (CTS)",
      introTitle1: "为什么",
      introTitleGrad: "时钟树综合 (CTS)",
      introTitle2: "至关重要？",
      introLead: "在现代同步数字芯片中，数百万个触发器依赖同一个周期性时钟边沿同步锁存和发送数据。<strong>时钟树综合（CTS）</strong>位于<strong>单元布局（Placement）</strong>与<strong>信号布线（Routing）</strong>之间，负责从时钟根节点 <code>CLK (6, 4)</code> 构建平衡的时钟分配网络，确保时钟边沿几乎同时到达芯片上的每一个寄存器接收端。",
      p1Title: "1. 芯片的同步心跳",
      p1Desc: "将时钟信号从单一时钟源可靠地分配至全芯片成千上万个寄存器时钟引脚。",
      p2Title: "2. 建立与保持时序安全",
      p2Desc: "过大的时钟偏斜（Skew）会导致建立时间违例（周期超时）或致命的保持时间违例（数据竞争穿透）。",
      p3Title: "3. 零偏斜树拓扑结构",
      p3Desc: "利用斯坦纳枢纽、递归 H 树、均值中位数法（MMM）和零偏斜合并来均衡各分支到达时间。",
      p4Title: "4. 线长与缓冲器控制",
      p4Desc: "在最小化偏斜的同时控制插入延迟与分支度数，避免浪费金属布线资源和动态功耗。",
      ovVidEyebrow: "课程总览解说视频 · lesson/cts_overview_narrated.mp4",
      ovVidTitle: "CTS 课程总览合成视频（第 2–7 课知识串联）",
      ovVidDesc: "观看全流程解说视频，串联从寄存器布局与斯坦纳枢纽平衡，到递归 H 树、MMM 二分法、零偏斜成对合并以及分支点提取的完整物理设计流程。",
      ovVidPlay: "▶ 播放 / 暂停",
      ovVidFs: "⛶ 全屏播放",
      ovJumpLbl: "视频时间检查点：",
      vidWalkLabel: "交互式课程动画演练",
      vidPlayBtn: "▶ 播放演练",
      vidPauseBtn: "⏸ 暂停",
      vidRestartBtn: "↺ 重新开始",
      labEyebrow: "交互式 12×8 曼哈顿布线网格实验",
      labHint: "直接在 12×8 网格上拖动黄色斯坦纳枢纽 / 合并抽头，或拖动任意蓝色寄存器接收端（A–F）。",
      lblMax: "最大延迟",
      lblMin: "最小延迟",
      lblSkew: "全局时钟偏斜",
      lblSpec: "本课核心指标",
      btnHubUp: "枢纽 Y +0.5 ↑",
      btnHubDown: "枢纽 Y −0.5 ↓",
      btnHubLeft: "枢纽 X −0.5 ←",
      btnHubRight: "枢纽 X +0.5 →",
      btnResetGrid: "↺ 重置网格坐标",
      legClk: "时钟源 CLK (6,4)",
      legHub: "斯坦纳枢纽 / 合并点",
      legSink: "寄存器接收端 (A–F)",
      legSel: "当前选中 / 分支节点",
      inspHeading: "实时节点与路径检查器",
      sinkTagsHeading: "全部接收端（点击高亮路径）",
      capHeader: "实时演练同步字幕",
      quizBadge: "外部 quiz.json 题库 · 随堂测验",
      quizLoading: "正在从 quiz.json 加载题目…",
      quizFallback: "请通过本地服务器（如 python3 serve.py）访问以加载外部 quiz.json 题库。"
    }
  };

  const LESSONS = window.COURSE_LESSONS || [];
  const LAB_STATES = {};
  LESSONS.forEach(L => {
    LAB_STATES[L.id] = {
      clk: { x: 6, y: 4 },
      hub: L.mode === "l6" ? { x: 4, y: 4 } : { x: 3, y: 4 },
      sinks: {
        A: { x: 1, y: 1, viaHub: true },
        B: { x: 8, y: 1, viaHub: false },
        C: { x: 1, y: 5, viaHub: true },
        D: { x: 8, y: 5, viaHub: false },
        E: { x: 5, y: 3, viaHub: false },
        F: { x: 6, y: 3, viaHub: false }
      },
      selected: "A",
      cueIdx: 0,
      playing: false,
      timer: null
    };
  });

  const PAD_L = 42, PAD_T = 26, CW = 46, CH = 46;
  const manhattan = (p, q) => Math.abs(p.x - q.x) + Math.abs(p.y - q.y);

  function computeLessonStats(L) {
    const st = LAB_STATES[L.id];
    const lat = {};
    Object.entries(st.sinks).forEach(([k, s]) => {
      if (L.mode === "l2") {
        lat[k] = manhattan(st.clk, s);
      } else if (L.mode === "l4") {
        const lx = s.x >= 6 ? 9 : 3;
        const ly = s.y >= 4 ? 6 : 2;
        lat[k] = +(5.0 + Math.abs(s.x - lx) + Math.abs(s.y - ly)).toFixed(1);
      } else if (L.mode === "l6") {
        const dInternal = s.viaHub ? 2.0 : 0.0;
        lat[k] = +(manhattan(st.hub, s) + dInternal).toFixed(1);
      } else {
        lat[k] = s.viaHub ? +(manhattan(st.clk, st.hub) + manhattan(st.hub, s)).toFixed(1) : +manhattan(st.clk, s).toFixed(1);
      }
    });
    const vals = Object.values(lat);
    const maxL = Math.max(...vals);
    const minL = Math.min(...vals);
    const skew = +(maxL - minL).toFixed(1);
    let specVal = Math.abs(lat.A - lat.C).toFixed(1);
    if (L.mode === "l4") specVal = "5.0";
    if (L.mode === "l5") specVal = "(4.8, 3.0)";
    if (L.mode === "l6") specVal = `(${st.hub.x}, ${st.hub.y})`;
    if (L.mode === "l7") specVal = "deg ≥ 3";
    return { lat, maxL, minL, skew, specVal };
  }

  function renderLessonSVG(L) {
    const svg = document.getElementById(`svg-${L.id}`);
    if (!svg) return;
    const st = LAB_STATES[L.id];
    const stats = computeLessonStats(L);
    const gx = x => PAD_L + x * CW;
    const gy = y => PAD_T + (8 - y) * CH;

    let out = "";
    for (let c = 0; c <= 12; c++) {
      out += `<line x1="${gx(c)}" y1="${gy(8)}" x2="${gx(c)}" y2="${gy(0)}" stroke="#E2E8F0" stroke-width="1.2"/>`;
      if (c % 2 === 0) out += `<text x="${gx(c)}" y="${gy(0) + 18}" text-anchor="middle" font-size="11" fill="#64748B" font-family="JetBrains Mono">${c}</text>`;
    }
    for (let r = 0; r <= 8; r++) {
      out += `<line x1="${gx(0)}" y1="${gy(r)}" x2="${gx(12)}" y2="${gy(r)}" stroke="#E2E8F0" stroke-width="1.2"/>`;
      if (r % 2 === 0) out += `<text x="${gx(0) - 12}" y="${gy(r) + 4}" text-anchor="end" font-size="11" fill="#64748B" font-family="JetBrains Mono">${r}</text>`;
    }

    if (L.mode === "l4") {
      out += `<line x1="${gx(3)}" y1="${gy(4)}" x2="${gx(9)}" y2="${gy(4)}" stroke="#2BBF7E" stroke-width="4.5"/>`;
      out += `<line x1="${gx(3)}" y1="${gy(2)}" x2="${gx(3)}" y2="${gy(6)}" stroke="#2BBF7E" stroke-width="4.5"/>`;
      out += `<line x1="${gx(9)}" y1="${gy(2)}" x2="${gx(9)}" y2="${gy(6)}" stroke="#2BBF7E" stroke-width="4.5"/>`;
    } else if (L.mode === "l5") {
      out += `<line x1="${gx(5.5)}" y1="${gy(8)}" x2="${gx(5.5)}" y2="${gy(0)}" stroke="#9B5DFF" stroke-width="2.5" stroke-dasharray="6,4"/>`;
    }

    if (L.mode !== "l2" && L.mode !== "l4") {
      const balanced = Math.abs(stats.lat.A - stats.lat.C) === 0;
      const wCol = balanced ? "#2BBF7E" : "#3D7BFF";
      out += `<polyline points="${gx(st.clk.x)},${gy(st.clk.y)} ${gx(st.hub.x)},${gy(st.clk.y)} ${gx(st.hub.x)},${gy(st.hub.y)}" fill="none" stroke="${wCol}" stroke-width="4" stroke-linecap="round"/>`;
    }

    Object.entries(st.sinks).forEach(([id, s]) => {
      let start = st.clk;
      if (L.mode === "l4") start = { x: s.x >= 6 ? 9 : 3, y: s.y >= 4 ? 6 : 2 };
      else if (L.mode !== "l2" && s.viaHub) start = st.hub;
      const isSel = st.selected === id;
      const col = isSel ? "#FF5C93" : (L.mode === "l4" ? "#9B5DFF" : "#3D7BFF");
      const dash = L.mode === "l2" ? `stroke-dasharray="5,4"` : "";
      out += `<polyline points="${gx(start.x)},${gy(start.y)} ${gx(start.x)},${gy(s.y)} ${gx(s.x)},${gy(s.y)}" fill="none" stroke="${col}" stroke-width="${isSel ? 4.2 : 2.8}" ${dash} stroke-linecap="round"/>`;
    });

    Object.entries(st.sinks).forEach(([id, s]) => {
      const isSel = st.selected === id;
      out += `
        <g class="drag-node" data-lesson="${L.id}" data-target="${id}" style="cursor:grab;">
          ${isSel ? `<circle cx="${gx(s.x)}" cy="${gy(s.y)}" r="18" fill="none" stroke="#FF5C93" stroke-width="2.4" stroke-dasharray="3,2"/>` : ""}
          <circle cx="${gx(s.x)}" cy="${gy(s.y)}" r="13" fill="#3D7BFF" stroke="#1E3A8A" stroke-width="2.2"/>
          <text x="${gx(s.x)}" y="${gy(s.y) + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Fredoka">${id}</text>
          <text x="${gx(s.x)}" y="${gy(s.y) - 17}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F2A5A" font-family="JetBrains Mono">${stats.lat[id].toFixed(1)}</text>
        </g>
      `;
    });

    if (L.mode !== "l2") {
      const hubLbl = L.mode === "l6" ? "TAP" : (L.mode === "l5" ? "MEAN" : "HUB");
      out += `
        <g class="drag-node" data-lesson="${L.id}" data-target="hub" style="cursor:grab;">
          <circle cx="${gx(st.hub.x)}" cy="${gy(st.hub.y)}" r="16" fill="#FACC15" stroke="#854D0E" stroke-width="2.6"/>
          <text x="${gx(st.hub.x)}" y="${gy(st.hub.y) + 4}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1F2A5A" font-family="JetBrains Mono">${hubLbl}</text>
          <text x="${gx(st.hub.x)}" y="${gy(st.hub.y) - 20}" text-anchor="middle" font-size="10" font-weight="700" fill="#854D0E" font-family="JetBrains Mono">(${st.hub.x},${st.hub.y})</text>
        </g>
      `;
    }

    const cx = gx(st.clk.x), cy = gy(st.clk.y);
    const pts = [0,1,2,3,4].map(k => {
      const a = -Math.PI/2 + k*2*Math.PI/5;
      return `${(cx + 16*Math.cos(a)).toFixed(1)},${(cy + 16*Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    out += `
      <g>
        <polygon points="${pts}" fill="#FACC15" stroke="#854D0E" stroke-width="2.4"/>
        <text x="${cx}" y="${cy - 20}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1F2A5A" font-family="JetBrains Mono">CLK (6,4)</text>
      </g>
    `;

    svg.innerHTML = out;
  }

  function updateLessonLabUI(L) {
    const st = LAB_STATES[L.id];
    const stats = computeLessonStats(L);

    const m1 = document.getElementById(`m1-${L.id}`);
    if (!m1) return;
    m1.textContent = stats.maxL.toFixed(1);
    document.getElementById(`m2-${L.id}`).textContent = stats.minL.toFixed(1);
    const skewEl = document.getElementById(`m3-${L.id}`);
    skewEl.textContent = stats.skew.toFixed(1);
    skewEl.className = "metric-val " + (stats.skew <= 2 ? "ok-txt" : (stats.skew <= 5 ? "warn-txt" : "bad-txt"));
    document.getElementById(`m4-${L.id}`).textContent = stats.specVal;

    const s = st.sinks[st.selected];
    const lat = stats.lat[st.selected];
    const insp = document.getElementById(`insp-${L.id}`);
    if (insp) {
      insp.innerHTML = currentLang === "zh"
        ? `选中接收端：<strong>${st.selected} (${s.x}, ${s.y})</strong><br>当前总延迟：<strong>${lat.toFixed(1)}</strong> 单位<br>枢纽坐标：<strong>(${st.hub.x}, ${st.hub.y})</strong> · 全局偏斜：<strong>${stats.skew.toFixed(1)}</strong>`
        : `Selected Sink: <strong>${st.selected} (${s.x}, ${s.y})</strong><br>Path Latency: <strong>${lat.toFixed(1)}</strong> units<br>Hub/Tap: <strong>(${st.hub.x}, ${st.hub.y})</strong> · Global Skew: <strong>${stats.skew.toFixed(1)}</strong>`;
    }

    const tagsEl = document.getElementById(`tags-${L.id}`);
    if (tagsEl) {
      tagsEl.innerHTML = Object.entries(stats.lat).map(([k, v]) => {
        const cls = v === stats.maxL ? "max" : (v === stats.minL ? "min" : "");
        return `<span class="sink-tag ${cls}" data-sel-lesson="${L.id}" data-sel-sink="${k}">${k}: ${v.toFixed(1)}</span>`;
      }).join("");
      tagsEl.querySelectorAll("[data-sel-sink]").forEach(el => {
        el.addEventListener("click", () => {
          LAB_STATES[L.id].selected = el.dataset.selSink;
          updateLessonLabUI(L);
        });
      });
    }

    renderLessonSVG(L);
  }

  function applyWalkthroughAction(L, action) {
    const st = LAB_STATES[L.id];
    if (action === "reset" || action === "hub34") st.hub = { x: 3, y: 4 };
    else if (action === "hub33") { st.hub = { x: 3, y: 3 }; st.selected = "A"; }
    else if (action === "selectA") st.selected = "A";
    else if (action === "selectB") st.selected = "B";
    else if (action === "selectC") st.selected = "C";
    else if (action === "selectD") st.selected = "D";
    else if (action === "selectE") st.selected = "E";
    else if (action === "selectF") st.selected = "F";
    else if (action === "zsm") st.hub = { x: 4, y: 4 };
    else if (action === "zsmBalanced") st.hub = { x: 2, y: 4 };
    updateLessonLabUI(L);
  }

  function renderCaptions(L) {
    const st = LAB_STATES[L.id];
    const loc = L[currentLang];
    const cue = loc.cues[st.cueIdx] || loc.cues[0];
    const timeEl = document.getElementById(`cap-time-${L.id}`);
    const textEl = document.getElementById(`cap-text-${L.id}`);
    const cuesEl = document.getElementById(`cap-cues-${L.id}`);
    if (timeEl) timeEl.textContent = `[${cue.t}]`;
    if (textEl) textEl.textContent = cue.text;
    if (cuesEl) {
      cuesEl.innerHTML = loc.cues.map((c, i) =>
        `<button type="button" class="cap-cue-btn ${i === st.cueIdx ? "active" : ""}" data-cue-lesson="${L.id}" data-cue-idx="${i}">${c.t}</button>`
      ).join("");
      cuesEl.querySelectorAll("[data-cue-idx]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.cueIdx);
          st.cueIdx = idx;
          applyWalkthroughAction(L, loc.cues[idx].action);
          renderCaptions(L);
        });
      });
    }
  }

  function renderLessonQuiz(L) {
    const host = document.getElementById(`quiz-host-${L.id}`);
    if (!host) return;
    const u = UI[currentLang];
    if (!QUIZ_BANK) {
      host.innerHTML = `<div style="font-size:0.86rem;color:var(--soft)">${u.quizLoading}</div>`;
      return;
    }
    const qBlock = QUIZ_BANK.lessons && QUIZ_BANK.lessons[L.id];
    if (!qBlock || !qBlock.questions || !qBlock.questions.length) {
      host.innerHTML = `<div style="font-size:0.86rem;color:var(--soft)">No questions defined for <code>${L.id}</code> in <code>quiz.json</code>.</div>`;
      return;
    }
    const title = (qBlock.title && (qBlock.title[currentLang] || qBlock.title.en)) || L.id;
    host.innerHTML = `
      <span class="eyebrow amber" style="margin-bottom:0.45rem">${u.quizBadge}</span>
      <h3 style="margin:0.15rem 0 0.75rem;font-size:1.12rem">${title}</h3>
      ${qBlock.questions.map((q, qi) => {
        const prompt = q.prompt[currentLang] || q.prompt.en;
        const opts = q.options[currentLang] || q.options.en;
        const exp = (q.explanation && (q.explanation[currentLang] || q.explanation.en)) || "";
        return `
          <div class="quiz-q-item" data-qid="${q.id}">
            <div class="quiz-q-prompt">${qi + 1}. ${prompt}</div>
            <div class="quiz-opts">
              ${opts.map((opt, oi) => `
                <button type="button" class="quiz-opt-btn" data-ans="${q.answerIndex}" data-idx="${oi}">
                  ${String.fromCharCode(65 + oi)}. ${opt}
                </button>
              `).join("")}
            </div>
            <div class="quiz-exp">${exp}</div>
          </div>
        `;
      }).join("")}
    `;

    host.querySelectorAll(".quiz-q-item").forEach(item => {
      const expEl = item.querySelector(".quiz-exp");
      item.querySelectorAll(".quiz-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.idx);
          const ans = Number(btn.dataset.ans);
          item.querySelectorAll(".quiz-opt-btn").forEach(b => b.classList.remove("correct", "wrong"));
          if (chosen === ans) {
            btn.classList.add("correct");
          } else {
            btn.classList.add("wrong");
            const rightBtn = item.querySelector(`.quiz-opt-btn[data-idx="${ans}"]`);
            if (rightBtn) rightBtn.classList.add("correct");
          }
          if (expEl) expEl.classList.add("show");
        });
      });
    });
  }

  function buildAllLessons() {
    const container = document.getElementById("lessons-container");
    if (!container) return;
    const u = UI[currentLang];

    container.innerHTML = LESSONS.map(L => {
      const loc = L[currentLang];
      return `
        <article id="${L.id}" class="lesson-block">
          <div class="lesson-header-banner">
            <span class="eyebrow blue" style="margin-bottom:0.35rem">${loc.eyebrow}</span>
            <h2 style="margin:0.25rem 0 0.65rem">
              <a class="lesson-title-link" href="${L.href}">
                <span>${loc.title}</span>
              </a>
            </h2>
            <div style="margin:0 0 0.85rem;display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap">
              <a class="btn btn-primary btn-sm" href="${L.href}">${u.openStandalone} <code>${L.href}</code></a>
            </div>
            <p class="lead" style="margin:0">${loc.desc}</p>
          </div>

          <section class="card" id="${L.id}-media">
            <div class="video-box">
              <div class="video-screen">
                <div>
                  <span class="eyebrow" style="margin-bottom:0.4rem">${u.vidWalkLabel}</span>
                  <h3 style="margin:0.2rem 0 0.45rem;color:#fff;font-size:1.15rem">${loc.vidTitle}</h3>
                  <p style="margin:0;color:#CBD5E1;font-size:0.88rem;line-height:1.5">${loc.vidSummary}</p>
                </div>
                <div style="font-family:'JetBrains Mono',monospace;font-size:0.78rem;color:#93C5FD;margin-top:0.75rem">
                  ● Synced with 12×8 Grid & Live Captions below
                </div>
              </div>
              <div class="video-controls">
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap">
                  <button type="button" class="btn btn-amber btn-sm" data-walk-play="${L.id}">${LAB_STATES[L.id].playing ? u.vidPauseBtn : u.vidPlayBtn}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-walk-reset="${L.id}">${u.vidRestartBtn}</button>
                </div>
                <span style="font-family:'JetBrains Mono',monospace;font-size:0.76rem;color:#CBD5E1">L${L.num} · 12×8 CTS</span>
              </div>
            </div>
          </section>

          <section class="card" id="${L.id}-lab">
            <span class="eyebrow green">${u.labEyebrow}</span>
            <p class="lead" style="margin:0.2rem 0 0.85rem">${u.labHint}</p>

            <div class="metrics-bar">
              <div class="metric-box"><div class="metric-lbl">${u.lblMax}</div><div class="metric-val bad-txt" id="m1-${L.id}">—</div></div>
              <div class="metric-box"><div class="metric-lbl">${u.lblMin}</div><div class="metric-val ok-txt" id="m2-${L.id}">—</div></div>
              <div class="metric-box"><div class="metric-lbl">${u.lblSkew}</div><div class="metric-val warn-txt" id="m3-${L.id}">—</div></div>
              <div class="metric-box"><div class="metric-lbl">${u.lblSpec}</div><div class="metric-val" id="m4-${L.id}">—</div></div>
            </div>

            <div class="controls">
              <button type="button" class="btn btn-ghost btn-sm" data-nudge="${L.id}" data-dy="0.5">${u.btnHubUp}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-nudge="${L.id}" data-dy="-0.5">${u.btnHubDown}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-nudge="${L.id}" data-dx="-0.5">${u.btnHubLeft}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-nudge="${L.id}" data-dx="0.5">${u.btnHubRight}</button>
              <button type="button" class="btn btn-pink btn-sm" data-reset-grid="${L.id}">${u.btnResetGrid}</button>
            </div>

            <div class="lab-split">
              <div>
                <svg class="cts-svg" id="svg-${L.id}" viewBox="0 0 640 430" aria-label="12 by 8 grid"></svg>
                <div class="legend-row">
                  <span><i class="legend-dot" style="background:#FACC15;border:1.5px solid #854D0E"></i>${u.legClk}</span>
                  <span><i class="legend-dot" style="background:#FACC15;border-radius:50%;border:1.5px solid #854D0E"></i>${u.legHub}</span>
                  <span><i class="legend-dot" style="background:#3D7BFF"></i>${u.legSink}</span>
                  <span><i class="legend-dot" style="background:#FF5C93"></i>${u.legSel}</span>
                </div>
              </div>

              <div class="inspector-box">
                <h3>${u.inspHeading}</h3>
                <div id="insp-${L.id}" style="font-family:'JetBrains Mono',monospace;font-size:0.84rem;background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:0.65rem 0.8rem;line-height:1.55"></div>
                <div style="font-size:0.8rem;font-weight:800;color:var(--soft);margin-top:0.8rem;text-transform:uppercase">${u.sinkTagsHeading}</div>
                <div class="sink-list" id="tags-${L.id}"></div>
              </div>
            </div>

            <div class="live-captions-panel">
              <div class="cap-head">
                <span class="cap-badge">${u.capHeader}</span>
                <span class="cap-time" id="cap-time-${L.id}">[0:00]</span>
              </div>
              <p class="cap-text" id="cap-text-${L.id}"></p>
              <div class="cap-cues" id="cap-cues-${L.id}"></div>
            </div>

            <div class="quiz-card" id="${L.id}-quiz">
              <div id="quiz-host-${L.id}"></div>
            </div>
          </section>
        </article>
      `;
    }).join("");

    LESSONS.forEach(L => {
      updateLessonLabUI(L);
      renderCaptions(L);
      renderLessonQuiz(L);
      bindSVGDrag(L);
    });

    bindLessonControls();
  }

  function bindSVGDrag(L) {
    const svg = document.getElementById(`svg-${L.id}`);
    if (!svg) return;
    let dragging = null;

    svg.addEventListener("pointerdown", e => {
      const hit = e.target.closest(".drag-node");
      if (!hit) return;
      e.preventDefault();
      dragging = hit.dataset.target;
      if (dragging !== "hub") {
        LAB_STATES[L.id].selected = dragging;
        updateLessonLabUI(L);
      }
      svg.setPointerCapture(e.pointerId);
    });

    svg.addEventListener("pointermove", e => {
      if (!dragging) return;
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      const sx = (e.clientX - rect.left) * (vb.width / rect.width);
      const sy = (e.clientY - rect.top) * (vb.height / rect.height);
      const gx = Math.max(0, Math.min(12, Math.round(((sx - PAD_L) / CW) * 2) / 2));
      const gy = Math.max(0, Math.min(8, Math.round((8 - (sy - PAD_T) / CH) * 2) / 2));
      const st = LAB_STATES[L.id];
      if (dragging === "hub") { st.hub.x = gx; st.hub.y = gy; }
      else if (st.sinks[dragging]) { st.sinks[dragging].x = gx; st.sinks[dragging].y = gy; }
      updateLessonLabUI(L);
    });

    const end = e => {
      if (!dragging) return;
      dragging = null;
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
  }

  function bindLessonControls() {
    document.querySelectorAll("[data-nudge]").forEach(btn => {
      btn.addEventListener("click", () => {
        const L = LESSONS.find(x => x.id === btn.dataset.nudge);
        const st = LAB_STATES[L.id];
        if (btn.dataset.dx) st.hub.x = Math.max(0, Math.min(12, +(st.hub.x + Number(btn.dataset.dx)).toFixed(1)));
        if (btn.dataset.dy) st.hub.y = Math.max(0, Math.min(8, +(st.hub.y + Number(btn.dataset.dy)).toFixed(1)));
        updateLessonLabUI(L);
      });
    });

    document.querySelectorAll("[data-reset-grid]").forEach(btn => {
      btn.addEventListener("click", () => {
        const L = LESSONS.find(x => x.id === btn.dataset.resetGrid);
        const st = LAB_STATES[L.id];
        st.hub = L.mode === "l6" ? { x: 4, y: 4 } : { x: 3, y: 4 };
        st.sinks = {
          A: { x: 1, y: 1, viaHub: true },
          B: { x: 8, y: 1, viaHub: false },
          C: { x: 1, y: 5, viaHub: true },
          D: { x: 8, y: 5, viaHub: false },
          E: { x: 5, y: 3, viaHub: false },
          F: { x: 6, y: 3, viaHub: false }
        };
        updateLessonLabUI(L);
      });
    });

    document.querySelectorAll("[data-walk-play]").forEach(btn => {
      btn.addEventListener("click", () => {
        const L = LESSONS.find(x => x.id === btn.dataset.walkPlay);
        const st = LAB_STATES[L.id];
        const u = UI[currentLang];
        if (st.playing) {
          st.playing = false;
          clearInterval(st.timer);
          btn.textContent = u.vidPlayBtn;
        } else {
          st.playing = true;
          btn.textContent = u.vidPauseBtn;
          applyWalkthroughAction(L, L[currentLang].cues[st.cueIdx].action);
          st.timer = setInterval(() => {
            const cues = L[currentLang].cues;
            st.cueIdx = (st.cueIdx + 1) % cues.length;
            applyWalkthroughAction(L, cues[st.cueIdx].action);
            renderCaptions(L);
          }, 2600);
        }
      });
    });

    document.querySelectorAll("[data-walk-reset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const L = LESSONS.find(x => x.id === btn.dataset.walkReset);
        const st = LAB_STATES[L.id];
        st.cueIdx = 0;
        applyWalkthroughAction(L, L[currentLang].cues[0].action);
        renderCaptions(L);
      });
    });
  }

  (function setupCompiledOverviewVideo() {
    const ovVid = document.getElementById("compiled-overview-player");
    const btnPlay = document.getElementById("btn-ov-play");
    const btnFs = document.getElementById("btn-ov-fs");
    const stage = document.getElementById("ov-vid-stage");
    const statusEl = document.getElementById("ov-vid-status");
    const seekBtns = Array.from(document.querySelectorAll("[data-ov-seek]"));

    if (!ovVid) return;

    const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

    function seekAndPlay(targetSec) {
      const doSeek = () => {
        const maxDur = Number.isFinite(ovVid.duration) ? ovVid.duration : targetSec;
        ovVid.currentTime = Math.min(targetSec, Math.max(0, maxDur - 0.1));
        const p = ovVid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      };
      if (ovVid.readyState >= 1) doSeek();
      else {
        ovVid.addEventListener("loadedmetadata", doSeek, { once: true });
        ovVid.load();
      }
    }

    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        if (ovVid.paused) {
          const p = ovVid.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } else ovVid.pause();
      });
    }

    if (btnFs && stage) {
      btnFs.addEventListener("click", () => {
        if (stage.requestFullscreen) stage.requestFullscreen();
      });
    }

    seekBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const sec = Number(btn.dataset.ovSeek);
        seekBtns.forEach(b => {
          b.classList.toggle("btn-primary", b === btn);
          b.classList.toggle("btn-ghost", b !== btn);
        });
        seekAndPlay(sec);
      });
    });

    ovVid.addEventListener("timeupdate", () => {
      const t = ovVid.currentTime || 0;
      if (statusEl) statusEl.textContent = fmt(t);
      let activeBtn = seekBtns[0];
      for (const b of seekBtns) {
        if (t >= Number(b.dataset.ovSeek)) activeBtn = b;
      }
      seekBtns.forEach(b => {
        b.classList.toggle("btn-primary", b === activeBtn);
        b.classList.toggle("btn-ghost", b !== activeBtn);
      });
    });
  })();

  window.applyLanguage = function applyLanguage(lang) {
    window.currentLang = lang;
    currentLang = lang;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    const u = UI[lang];
    document.title = u.docTitle;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const k = el.getAttribute("data-i18n");
      if (u[k]) el.textContent = u[k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      const k = el.getAttribute("data-i18n-html");
      if (u[k]) el.innerHTML = u[k];
    });

    const ovVid = document.getElementById("compiled-overview-player");
    if (ovVid && ovVid.textTracks && ovVid.textTracks.length >= 2) {
      const isZh = lang === "zh";
      ovVid.textTracks[0].mode = isZh ? "disabled" : "showing";
      ovVid.textTracks[1].mode = isZh ? "showing" : "disabled";
    }

    buildAllLessons();
  };

  async function loadExternalQuizJson() {
    const url = window.QUIZ_JSON_URL || "quiz.json";
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      QUIZ_BANK = await res.json();
      LESSONS.forEach(L => renderLessonQuiz(L));
    } catch (err) {
      const u = UI[currentLang];
      LESSONS.forEach(L => {
        const host = document.getElementById(`quiz-host-${L.id}`);
        if (host) {
          host.innerHTML = `<div style="font-size:0.86rem;color:#9E1B4B;font-weight:700">⚠ ${u.quizFallback} (<code>${url}</code>: ${err.message})</div>`;
        }
      });
    }
  }

  buildAllLessons();
  loadExternalQuizJson();
})();
