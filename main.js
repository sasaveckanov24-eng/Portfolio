/**
 * Главный скрипт сайта-портфолио
 * - Интерактивный виджет вкладок («Telegram-бот» / «Веб-сайт») с живым сценарием переписки
 * - Рендеринг кейсов из projects.js
 * - Плавная фильтрация и уважение prefers-reduced-motion
 */

document.addEventListener("DOMContentLoaded", () => {
  initHeroDemo();
  initProjects();
  initFilter();
  initScrollAnimations();
});

// 1. Интерактивный виджет первого экрана (вкладки + живой диалог бота)
const DEMO_SCENARIOS = {
  "qnutri-food": {
    botName: "@QNutriAIbot",
    initials: "QN",
    footerNote: "Python · aiogram 3 · ~3–5 сек",
    launchHref: "https://t.me/QNutriAIbot",
    launchLabel: "Запустить @QNutriAIbot",
    turns: [
      {
        user: "2 яйца и тост с авокадо",
        userTime: "19:42",
        replyTitle: "Готово · ~340 ккал",
        replyText: "Б: 18 г · Ж: 21 г · У: 19 г — добавлено в дневник питания.",
        botTime: "19:42"
      },
      {
        user: "Добавь кофе с молоком 200 мл",
        userTime: "19:43",
        replyTitle: "Записано · +65 ккал",
        replyText: "За приём пищи: 405 ккал. Дневная норма выполнена на 42%.",
        botTime: "19:43"
      }
    ]
  },
  "qnutri-water": {
    botName: "@QNutriAIbot",
    initials: "QN",
    footerNote: "Расчёт нормы BMR/TDEE · SQLite",
    launchHref: "https://t.me/QNutriAIbot",
    launchLabel: "Запустить @QNutriAIbot",
    turns: [
      {
        user: "Выпил 500 мл воды после зала",
        userTime: "20:15",
        replyTitle: "Вода учтена · +500 мл",
        replyText: "Сегодня выпито 1.8 л из 2.2 л. Осталось 400 мл до цели.",
        botTime: "20:15"
      },
      {
        user: "Сколько ккал осталось на ужин?",
        userTime: "20:16",
        replyTitle: "Остаток: 580 ккал",
        replyText: "Рекомендую ~40 г белка и сложные углеводы.",
        botTime: "20:16"
      }
    ]
  },
  taskqueue: {
    botName: "TaskQueue Bot",
    initials: "TQ",
    footerNote: "aiogram 3 · FSM · очередь без потерь",
    launchHref: "https://t.me/dalhiHadjar",
    launchLabel: "Обсудить TaskQueue в Telegram",
    turns: [
      {
        user: "Нужен сайт для клиники, запуск в этом месяце",
        userTime: "14:10",
        replyTitle: "Заявка #42 принята",
        replyText: "Категория: Веб-сайт · Ответственный уведомлён в Telegram.",
        botTime: "14:10"
      },
      {
        user: "Как отследить статус задачи?",
        userTime: "14:11",
        replyTitle: "Статус приходит прямо в чат",
        replyText: "Все этапы и материалы по заявке #42 сохраняются в SQLite.",
        botTime: "14:11"
      }
    ]
  }
};

function initHeroDemo() {
  const widget = document.querySelector(".demo-widget");
  if (!widget) return;

  const tabs = [...widget.querySelectorAll('[role="tab"]')];
  const panels = [...widget.querySelectorAll('[role="tabpanel"]')];
  const feedEl = document.getElementById("tg-chat-feed");
  const botNameEl = document.getElementById("tg-bot-name");
  const botInitialsEl = document.getElementById("tg-bot-initials");
  const statusWrapEl = document.getElementById("tg-bot-status");
  const statusTextEl = document.getElementById("tg-bot-status-text");
  const footerNoteEl = document.getElementById("tg-footer-note");
  const launchLinkEl = document.getElementById("tg-launch-link");
  const launchLabelEl = document.getElementById("tg-launch-label");
  const playbackBtn = document.getElementById("tg-playback-btn");
  const playbackLabel = document.getElementById("tg-playback-label");
  const pauseIcon = document.getElementById("tg-icon-pause");
  const playIcon = document.getElementById("tg-icon-play");
  const promptBtns = [...widget.querySelectorAll(".tg-prompt-btn")];

  const scenarioKeys = Object.keys(DEMO_SCENARIOS);
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let currentScenarioKey = "qnutri-food";
  let isPaused = reducedMotionQuery.matches;
  let activeTabName = "bot";
  let timerIds = [];

  function clearTimers() {
    timerIds.forEach(id => clearTimeout(id));
    timerIds = [];
  }

  function schedule(fn, delay) {
    const id = setTimeout(fn, delay);
    timerIds.push(id);
    return id;
  }

  function setStatus(typing) {
    if (!statusWrapEl || !statusTextEl) return;
    statusWrapEl.classList.toggle("is-typing", typing);
    statusTextEl.textContent = typing ? "печатает…" : "онлайн";
  }

  function scrollFeedToBottom() {
    if (!feedEl) return;
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  function createOutgoingBubble(text, time) {
    const wrap = document.createElement("div");
    wrap.className = "tg-msg tg-msg-out";

    const bubble = document.createElement("div");
    bubble.className = "tg-bubble";

    const p = document.createElement("p");
    p.textContent = text;

    const meta = document.createElement("span");
    meta.className = "tg-msg-meta";
    meta.textContent = `${time} `;

    const checks = document.createElement("span");
    checks.className = "tg-checks";
    checks.setAttribute("aria-hidden", "true");
    checks.textContent = "✓✓";
    meta.appendChild(checks);

    bubble.append(p, meta);
    wrap.appendChild(bubble);
    return wrap;
  }

  function createIncomingBubble(title, details, time) {
    const wrap = document.createElement("div");
    wrap.className = "tg-msg tg-msg-in";

    const bubble = document.createElement("div");
    bubble.className = "tg-bubble";

    const titleEl = document.createElement("p");
    titleEl.className = "tg-reply-title";
    titleEl.textContent = title;

    const detailsEl = document.createElement("p");
    detailsEl.className = "tg-reply-details";
    detailsEl.textContent = details;

    const meta = document.createElement("span");
    meta.className = "tg-msg-meta";
    meta.textContent = time;

    bubble.append(titleEl, detailsEl, meta);
    wrap.appendChild(bubble);
    return wrap;
  }

  function createTypingBubble() {
    const wrap = document.createElement("div");
    wrap.className = "tg-msg tg-msg-in tg-typing";
    wrap.setAttribute("aria-hidden", "true");

    const bubble = document.createElement("div");
    bubble.className = "tg-bubble";

    const dots = document.createElement("div");
    dots.className = "tg-typing-dots";
    dots.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));

    bubble.appendChild(dots);
    wrap.appendChild(bubble);
    return wrap;
  }

  function applyScenarioHeader(scenario) {
    if (botNameEl) botNameEl.textContent = scenario.botName;
    if (botInitialsEl) botInitialsEl.textContent = scenario.initials;
    if (footerNoteEl) footerNoteEl.textContent = scenario.footerNote;
    if (launchLinkEl) launchLinkEl.href = scenario.launchHref;
    if (launchLabelEl) launchLabelEl.textContent = scenario.launchLabel;

    promptBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.scenario === currentScenarioKey);
    });
  }

  function renderScenarioStatic(key) {
    const scenario = DEMO_SCENARIOS[key];
    if (!scenario || !feedEl) return;

    clearTimers();
    currentScenarioKey = key;
    applyScenarioHeader(scenario);
    setStatus(false);

    feedEl.replaceChildren();
    scenario.turns.forEach(turn => {
      feedEl.appendChild(createOutgoingBubble(turn.user, turn.userTime));
      feedEl.appendChild(createIncomingBubble(turn.replyTitle, turn.replyText, turn.botTime));
    });
    scrollFeedToBottom();
  }

  function playScenario(key, autoAdvance) {
    const scenario = DEMO_SCENARIOS[key];
    if (!scenario || !feedEl) return;

    if (reducedMotionQuery.matches) {
      renderScenarioStatic(key);
      return;
    }

    clearTimers();
    currentScenarioKey = key;
    applyScenarioHeader(scenario);
    setStatus(false);
    feedEl.replaceChildren();

    let offset = 180;

    scenario.turns.forEach((turn, idx) => {
      schedule(() => {
        feedEl.appendChild(createOutgoingBubble(turn.user, turn.userTime));
        scrollFeedToBottom();
      }, offset);

      offset += 650;

      let typingNode = null;
      schedule(() => {
        setStatus(true);
        typingNode = createTypingBubble();
        feedEl.appendChild(typingNode);
        scrollFeedToBottom();
      }, offset);

      offset += 950;

      schedule(() => {
        if (typingNode && typingNode.parentNode) {
          typingNode.remove();
        }
        setStatus(false);
        feedEl.appendChild(createIncomingBubble(turn.replyTitle, turn.replyText, turn.botTime));
        scrollFeedToBottom();
      }, offset);

      if (idx < scenario.turns.length - 1) {
        offset += 1400;
      }
    });

    if (autoAdvance && !isPaused && activeTabName === "bot") {
      schedule(() => {
        if (isPaused || activeTabName !== "bot") return;
        const nextIndex = (scenarioKeys.indexOf(currentScenarioKey) + 1) % scenarioKeys.length;
        playScenario(scenarioKeys[nextIndex], true);
      }, offset + 3800);
    }
  }

  function syncPlaybackButton() {
    if (!playbackBtn || !playbackLabel) return;
    playbackLabel.textContent = isPaused ? "Запустить" : "Пауза";
    playbackBtn.setAttribute(
      "aria-label",
      isPaused ? "Запустить автопоказ диалога" : "Пауза автопоказа диалога"
    );
    if (pauseIcon) pauseIcon.hidden = isPaused;
    if (playIcon) playIcon.hidden = !isPaused;
  }

  function selectTab(targetTab, moveFocus) {
    const targetName = targetTab.dataset.demoTab || "bot";
    activeTabName = targetName;

    tabs.forEach(tab => {
      const selected = tab === targetTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panels.forEach(panel => {
      const matches = panel.getAttribute("aria-labelledby") === targetTab.id;
      if (matches) {
        panel.removeAttribute("hidden");
      } else {
        panel.hidden = "until-found";
      }
    });

    if (moveFocus) {
      targetTab.focus();
    }

    if (targetName === "site") {
      clearTimers();
      setStatus(false);
    } else if (!isPaused) {
      playScenario(currentScenarioKey, true);
    } else {
      renderScenarioStatic(currentScenarioKey);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab, false));

    tab.addEventListener("keydown", event => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        selectTab(tabs[nextIndex], true);
      }
    });
  });

  // Поддержка нативного поиска по странице (Ctrl+F) для скрытой вкладки
  panels.forEach(panel => {
    panel.addEventListener("beforematch", () => {
      const tabId = panel.getAttribute("aria-labelledby");
      const matchingTab = tabs.find(t => t.id === tabId);
      if (matchingTab) selectTab(matchingTab, false);
    });
  });

  promptBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.scenario;
      if (!key || !DEMO_SCENARIOS[key]) return;
      playScenario(key, !isPaused);
    });
  });

  if (playbackBtn) {
    playbackBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      syncPlaybackButton();
      if (isPaused) {
        renderScenarioStatic(currentScenarioKey);
      } else if (activeTabName === "bot") {
        playScenario(currentScenarioKey, true);
      }
    });
  }

  syncPlaybackButton();
  if (isPaused) {
    renderScenarioStatic(currentScenarioKey);
  } else {
    playScenario(currentScenarioKey, true);
  }
}

// 2. Безопасные DOM-утилиты (исключают innerHTML / DOM-XSS)
function safeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  try {
    const parsed = new URL(rawUrl, window.location.href);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function createSvgElement(width, height, extraAttrs, shapes) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  Object.entries(extraAttrs).forEach(([key, val]) => svg.setAttribute(key, val));

  shapes.forEach(([tag, attrs]) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    svg.appendChild(el);
  });
  return svg;
}

function createCategoryIcon(isBot) {
  const strokeAttrs = {
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  };

  if (isBot) {
    return createSvgElement(13, 13, strokeAttrs, [
      ["rect", { x: 3, y: 11, width: 18, height: 10, rx: 2 }],
      ["circle", { cx: 12, cy: 5, r: 2 }],
      ["path", { d: "M12 7v4" }],
      ["line", { x1: 8, y1: 16, x2: 8, y2: 16 }],
      ["line", { x1: 16, y1: 16, x2: 16, y2: 16 }]
    ]);
  }

  return createSvgElement(13, 13, strokeAttrs, [
    ["circle", { cx: 12, cy: 12, r: 10 }],
    ["line", { x1: 2, y1: 12, x2: 22, y2: 12 }],
    ["path", { d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" }]
  ]);
}

function createGithubIcon() {
  return createSvgElement(13, 13, { fill: "currentColor" }, [
    ["path", {
      d: "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
    }]
  ]);
}

function createArrowUpRightIcon() {
  return createSvgElement(14, 14, {
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2.5",
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  }, [
    ["line", { x1: 7, y1: 17, x2: 17, y2: 7 }],
    ["polyline", { points: "7 7 17 7 17 17" }]
  ]);
}

function createStoryItem(label, text, isResult) {
  const row = document.createElement("div");
  row.className = isResult ? "story-item result" : "story-item";

  const labelEl = document.createElement("span");
  labelEl.className = "story-label";
  labelEl.textContent = label;

  const textEl = document.createElement("p");
  textEl.className = "story-text";
  textEl.textContent = text;

  row.append(labelEl, textEl);
  return row;
}

// 3. Инициализация и безопасный рендер проектов
function initProjects() {
  const container = document.getElementById("projects-container");
  if (!container || typeof PROJECTS_DATA === "undefined") return;

  renderProjects(PROJECTS_DATA);
  updateFilterCounts();
}

function renderProjects(projects) {
  const container = document.getElementById("projects-container");
  if (!container) return;

  container.classList.toggle("single-item", projects.length === 1);

  if (projects.length === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "projects-empty";

    const emptyTitle = document.createElement("p");
    emptyTitle.className = "projects-empty-title";
    emptyTitle.textContent = "Проекты в этой категории скоро появятся";

    const emptyDesc = document.createElement("p");
    emptyDesc.className = "projects-empty-desc";
    emptyDesc.textContent =
      "Сейчас в портфолио опубликован личный флагманский проект — AI-бот QNutriAI. Веб-проекты готовятся к публикации.";

    emptyBox.append(emptyTitle, emptyDesc);
    container.replaceChildren(emptyBox);
    return;
  }

  const fragment = document.createDocumentFragment();

  projects.forEach(item => {
    const isBot = item.category === "bots";

    const card = document.createElement("article");
    card.className = "project-card";
    card.dataset.category = String(item.category || "");

    const header = document.createElement("div");
    header.className = "card-header";

    const topMeta = document.createElement("div");
    topMeta.className = "card-top-meta";

    const categoryTag = document.createElement("span");
    categoryTag.className = `category-tag ${isBot ? "tag-bot" : "tag-site"}`;
    const catLabel = document.createElement("span");
    catLabel.textContent = String(item.categoryLabel || "");
    categoryTag.append(createCategoryIcon(isBot), catLabel);

    const badge = document.createElement("span");
    badge.className = "card-badge";
    badge.textContent = String(item.badge || "");

    topMeta.append(categoryTag, badge);

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = String(item.title || "");

    header.append(topMeta, title);

    const story = document.createElement("div");
    story.className = "case-story";
    story.append(
      createStoryItem("Задача", String(item.task || ""), false),
      createStoryItem("Решение", String(item.solution || ""), false),
      createStoryItem("Результат", String(item.result || ""), true)
    );

    const metricsRow = document.createElement("div");
    metricsRow.className = "metrics-row";
    (item.metrics || []).forEach(m => {
      const mItem = document.createElement("div");
      mItem.className = "metric-item";

      const mVal = document.createElement("span");
      mVal.className = "metric-value";
      mVal.textContent = String(m.value || "");

      const mLabel = document.createElement("span");
      mLabel.className = "metric-label";
      mLabel.textContent = String(m.label || "");

      mItem.append(mVal, mLabel);
      metricsRow.appendChild(mItem);
    });

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const tagsWrap = document.createElement("div");
    tagsWrap.className = "tags-wrap";
    (item.tags || []).forEach(tag => {
      const tagEl = document.createElement("span");
      tagEl.className = "tech-tag";
      tagEl.textContent = String(tag);
      tagsWrap.appendChild(tagEl);
    });

    const actionsGroup = document.createElement("div");
    actionsGroup.className = "card-actions-group";

    const safeGithub = safeHttpUrl(item.githubLink);
    const safeDemo = safeHttpUrl(item.demoLink);

    if (safeGithub && safeGithub !== safeDemo) {
      const ghBtn = document.createElement("a");
      ghBtn.href = safeGithub;
      ghBtn.target = "_blank";
      ghBtn.rel = "noopener noreferrer";
      ghBtn.className = "card-action-btn btn-ghost-code";
      ghBtn.setAttribute("aria-label", `GitHub репозиторий ${String(item.title || "")}`);

      const ghText = document.createElement("span");
      ghText.textContent = "GitHub";
      ghBtn.append(ghText, createGithubIcon());
      actionsGroup.appendChild(ghBtn);
    }

    if (safeDemo) {
      const demoBtn = document.createElement("a");
      demoBtn.href = safeDemo;
      demoBtn.target = "_blank";
      demoBtn.rel = "noopener noreferrer";
      demoBtn.className = "card-action-btn";

      const demoText = document.createElement("span");
      demoText.textContent = String(item.demoLinkLabel || "");
      demoBtn.append(demoText, createArrowUpRightIcon());
      actionsGroup.appendChild(demoBtn);
    }

    footer.append(tagsWrap, actionsGroup);
    card.append(header, story, metricsRow, footer);
    fragment.appendChild(card);
  });

  container.replaceChildren(fragment);
}

// 4. Подсчет количества проектов по категориям
function updateFilterCounts() {
  if (typeof PROJECTS_DATA === "undefined") return;

  const countAll = PROJECTS_DATA.length;
  const countBots = PROJECTS_DATA.filter(p => p.category === "bots").length;
  const countSites = PROJECTS_DATA.filter(p => p.category === "sites").length;

  const elAll = document.getElementById("count-all");
  const elBots = document.getElementById("count-bots");
  const elSites = document.getElementById("count-sites");

  if (elAll) elAll.textContent = countAll;
  if (elBots) elBots.textContent = countBots;
  if (elSites) elSites.textContent = countSites;
}

// 5. Интерактивная плавная фильтрация
function initFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  if (!buttons.length || typeof PROJECTS_DATA === "undefined") return;

  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      const filterValue = btn.getAttribute("data-filter");
      const container = document.getElementById("projects-container");
      if (container) {
        container.style.opacity = "0.4";
        container.style.transform = "translateY(6px)";
        container.style.transition = "opacity 0.18s ease, transform 0.18s ease";

        setTimeout(() => {
          if (filterValue === "all") {
            renderProjects(PROJECTS_DATA);
          } else {
            const filtered = PROJECTS_DATA.filter(p => p.category === filterValue);
            renderProjects(filtered);
          }
          container.style.opacity = "1";
          container.style.transform = "translateY(0)";
        }, 180);
      }
    });
  });
}

// 6. Мягкие появления секций при скролле (Observer)
function initScrollAnimations() {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const animatedElements = document.querySelectorAll(".principle-card, .contact-box, .section-head");

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
  });

  animatedElements.forEach(el => {
    el.style.opacity = "0";
    el.style.transform = "translateY(16px)";
    el.style.transition = "opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)";
    observer.observe(el);
  });
}
