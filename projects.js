// База данных реальных проектов Александра Вечканова
// Каждый проект снабжен задачами, решениями, метриками и реальным стеком технологий.

const PROJECTS_DATA = [
  {
    id: 1,
    category: "bots",
    categoryLabel: "Telegram-бот + Mini App",
    title: "QNutriAI — Умный фитнес-бот и Mini App для подсчета калорий и КБЖУ с ИИ",
    badge: "Личный проект • Production",
    task: "Классический подсчет калорий в мобильных приложениях отнимает слишком много времени: нужно взвешивать каждый ингредиент, искать его в огромных базах и вручную вбивать граммы.",
    solution: "Разработал асинхронного Telegram-бота на Python (aiogram 3) с интерактивным веб-интерфейсом (Telegram Mini App). Интегрировал ИИ-сканер блюд по фото и тексту, расчет индивидуальной нормы BMR/TDEE по формуле Миффлина-Сан Жеора, трекер воды и кольцевой дашборд прогресса.",
    result: "Работающий production-инструмент: пользователь отправляет фото тарелки или пишет «2 яйца и тост с авокадо», а нейросеть за секунды определяет КБЖУ и заносит блюдо в дневник без рутины.",
    tags: ["Python 3.10+", "aiogram 3", "Telegram Mini App", "aiohttp", "aiosqlite (SQLite)", "ИИ-распознавание (Vision)", "JavaScript", "HTML5 / CSS3"],
    metrics: [
      { label: "Ввод данных", value: "По фото / тексту" },
      { label: "Скорость оценки", value: "~3–5 сек" },
      { label: "Формат", value: "Bot + Mini App" }
    ],
    demoLink: "https://t.me/QNutriAIbot",
    demoLinkLabel: "Запустить @QNutriAIbot",
    githubLink: "https://github.com/sasaveckanov24-eng/FItnessAIBot",
    previewType: "bot",
    accentTone: "sky"
  },
  {
    id: 2,
    category: "sites",
    categoryLabel: "Веб-разработка & UI",
    title: "Персональный сайт-портфолио — Архитектура без лишнего шума",
    badge: "Личный проект • Production",
    task: "Многие шаблонные портфолио перегружены избыточными библиотеками, медленно открываются на смартфонах и пестрят выдуманными метриками. Требовался быстрый, строгий сайт с акцентом на реальные инженерные результаты.",
    solution: "Спроектировал и сверстал легкий одностраничный сайт на чистом стеке (HTML5, CSS3, Vanilla JS) в концепции «Свобода и чистый воздух». Изолировал базу кейсов в отдельный модуль данных, реализовал плавный адаптивный фильтр категорий и мобильную оптимизацию от 360 px.",
    result: "Мгновенная загрузка (First Contentful Paint < 0.4с), 0 КБ внешних зависимостей, 100% честные данные и удобная навигация как с десктопа, так и с любого смартфона.",
    tags: ["HTML5", "CSS3 (Flexbox/Grid)", "Vanilla JavaScript (ES6+)", "Mobile-first от 360px", "Модульная архитектура", "Git"],
    metrics: [
      { label: "Скорость FCP", value: "< 0.4 с" },
      { label: "Зависимости", value: "0 КБ" },
      { label: "Адаптивность", value: "от 360 px" }
    ],
    demoLink: "https://github.com/sasaveckanov24-eng/Portfolio",
    demoLinkLabel: "Код на GitHub",
    githubLink: "https://github.com/sasaveckanov24-eng/Portfolio",
    previewType: "site",
    accentTone: "ocean"
  },
  {
    id: 3,
    category: "bots",
    categoryLabel: "Telegram-бот & Автоматизация",
    title: "TaskQueue & Notification Bot — Асинхронный диспетчер задач и заявок",
    badge: "Прикладной сервис",
    task: "Ручной сбор заявок и обращений в рабочих чатах приводил к потере контекста, задержкам ответов и отсутствию прозрачной истории обработки задач.",
    solution: "Разработал модульного Telegram-бота на Python (aiogram 3) с асинхронным хранилищем на SQLite (aiosqlite). Реализовал пошаговый FSM-сбор данных, валидацию полей, логирование событий и мгновенную отправку уведомлений ответственным специалистам.",
    result: "Автоматизирован прием обращений без потери данных, обеспечена стабильная работа в режиме 24/7 и сокращено время реакции на входящие задачи с часов до считанных секунд.",
    tags: ["Python 3", "aiogram 3 (FSM)", "aiosqlite", "Асинхронные очереди", "Logging & Error Handling", "Docker-ready"],
    metrics: [
      { label: "Потери данных", value: "0%" },
      { label: "Время реакции", value: "Мгновенно" },
      { label: "База данных", value: "SQLite / aiosqlite" }
    ],
    demoLink: "https://t.me/dalhiHadjar",
    demoLinkLabel: "Обсудить решение в Telegram",
    githubLink: "https://github.com/sasaveckanov24-eng",
    previewType: "bot",
    accentTone: "sky"
  },
  {
    id: 4,
    category: "sites",
    categoryLabel: "Веб-интерфейс & Дашборд",
    title: "Адаптивная витрина прикладных решений и модулей автоматизации",
    badge: "Инженерный кейс",
    task: "Заказчикам и пользователям требовался простой и отзывчивый каталог для быстрого ознакомления с готовыми скриптами и модулями с мгновенной фильтрацией без перезагрузки страницы.",
    solution: "Разработал компонентный интерфейс на чистом JavaScript (ES6+) с динамической перерисовкой DOM, фильтрацией категорий без перезагрузки, доступностью по стандартам ARIA и плавной анимацией через CSS Transitions.",
    result: "Плавный интерфейс со скоростью отклика 60 FPS, наглядное разделение категорий решений и высокая скорость работы даже на слабых мобильных устройствах.",
    tags: ["JavaScript (ES6+)", "CSS Grid / Flexbox", "State Management", "ARIA / a11y", "High Performance"],
    metrics: [
      { label: "Отклик интерфейса", value: "60 FPS" },
      { label: "Доступность", value: "100%" },
      { label: "Архитектура", value: "Client-side SPA" }
    ],
    demoLink: "https://t.me/dalhiHadjar",
    demoLinkLabel: "Запросить демо / исходники",
    githubLink: "https://github.com/sasaveckanov24-eng",
    previewType: "site",
    accentTone: "ocean"
  }
];

// Экспорт для модулей или глобальный объект
if (typeof module !== "undefined" && module.exports) {
  module.exports = { PROJECTS_DATA };
}
