const output = document.querySelector("#terminalOutput");
const form = document.querySelector("#terminalForm");
const input = document.querySelector("#commandInput");
const clock = document.querySelector("#clock");
const bootScreen = document.querySelector("#bootScreen");
const bootState = document.querySelector("#bootState");
const bootProgressBar = document.querySelector("#bootProgressBar");
const bootPercent = document.querySelector("#bootPercent");
const bootStatus = document.querySelector("#bootStatus");
const bootLog = document.querySelector("#bootLog");
const osFrame = document.querySelector("#osFrame");
const terminalPane = document.querySelector(".terminal-pane");

const READY_STATES = new Set(["ready", "error"]);
const LOCKED_STATES = new Set(["booting", "executing", "transitioning"]);
const EXIT_TRANSITION_MS = 140;
const ENTER_TRANSITION_MS = 150;

const shell = {
  bootState: "idle",
  shellState: "booting",
  activeCommand: null,
  previousCommand: null,
  commandHistory: [],
  historyIndex: 0,
  sessionStartedAt: new Date(),
};

const commandRegistry = new Map();
const AVAILABLE_COMMANDS = [
  "help",
  "team",
  "oleksandr",
  "golyaka",
  "kovalskyi",
  "pavlyk",
  "yaroslavna",
  "maranda",
  "denis",
  "yevhen",
  "clear",
];
const COMPLETION_HINTS = {
  gol: "golyaka",
  kov: "kovalskyi",
  pav: "pavlyk",
  yar: "yaroslavna",
  mar: "maranda",
  den: "denis",
  yev: "yevhen",
};
const WELCOME_OUTPUT = {
  command: "welcome",
  status: "success",
  title: "Командний термінал.",
  sections: [
    section(
      "paragraph",
      "сесія",
      "Тут зібрані короткі профілі нашої команди Neoversity: кібербезпека та AI.\n\nУ кожного учасника є своя сторінка, яка відкривається окремою командою.\n\nПочніть з команди \"team\".",
    ),
    section("footer", "далі", {
      command: "team",
      hint: "TAB -> автодоповнення\n↑↓ -> історія команд",
    }),
  ],
};

const bootSteps = [
  { state: "запуск", percent: 12, message: "піднімаємо team.kernel", delay: 220 },
  { state: "запуск", percent: 18, message: "відкриваємо локальну сесію", delay: 210 },
  { state: "модулі", percent: 34, message: "готуємо інтерфейс терміналу", delay: 260 },
  { state: "модулі", percent: 48, message: "підключаємо реєстр команд", delay: 240 },
  { state: "модулі", percent: 58, message: "завантажуємо профілі учасників", delay: 220 },
  { state: "перевірка", percent: 72, message: "перевіряємо контекст перегляду", delay: 260 },
  { state: "перевірка", percent: 82, message: "вмикаємо режим лише для читання", delay: 240 },
  { state: "готовність", percent: 92, message: "синхронізуємо стан shell", delay: 220 },
  {
    state: "готово",
    percent: 100,
    message: "Командний термінал Neoversity готовий",
    edition: "Кібербезпека та AI",
    delay: 300,
  },
];

function createCommand(definition) {
  return {
    category: "core",
    ...definition,
  };
}

function registerCommand(command) {
  if (!AVAILABLE_COMMANDS.includes(command.id)) {
    return;
  }

  commandRegistry.set(command.id, command);
}

function registerCommands(commands) {
  commands.forEach(registerCommand);
}

function createContext() {
  return {
    activeCommand: shell.activeCommand,
    previousCommand: shell.previousCommand,
    sessionStartedAt: shell.sessionStartedAt,
    commandHistory: [...shell.commandHistory],
    registry: commandRegistry,
  };
}

function section(type, label, content) {
  return { type, label, content };
}

const TEAM_MEMBERS = [
  {
    command: "oleksandr",
    name: "Олександр Бабʼюк",
    role: "Операційний інженер",
    media: { type: "image", path: "avatars/oleksandr.png", label: "Фото профілю" },
    summary:
      "Я працюю на перетині backend-розробки, інфраструктури, деплойменту, моніторингу й безпеки систем.",
    facts: [
      ["фокус", "backend та інфраструктура"],
      ["сильна сторона", "допитливість і комунікація"],
      ["для команди", "технічний аналіз, системне мислення, DevOps-задачі"],
    ],
    sections: [
      {
        label: "Чому Neoversity",
        lines: [
          "Я хотів не просто слухати лекції, а бути в середовищі, де можна працювати з людьми, пробувати ідеї й рости через практику.",
        ],
      },
      {
        label: "Ціль",
        lines: [
          "Хочу навчитися проєктувати й доводити системи до готового для продакшну стану: від архітектури й розробки до деплойменту та підтримки.",
        ],
      },
      {
        label: "Для команди",
        lines: [
          "Я можу брати на себе технічний аналіз, backend/DevOps-напрям і допомагати перетворювати експерименти на практичні рішення.",
        ],
      },
    ],
  },
  {
    command: "golyaka",
    name: "Олександр Голяка",
    role: "Кібербезпека у банківській сфері",
    media: { type: "image", path: "avatars/golyaka.png", label: "Фото профілю" },
    summary:
      "Я маю багаторічний практичний досвід у кібербезпеці банківської системи України.",
    facts: [
      ["напрям", "банківська кібербезпека"],
      ["сильна сторона", "багатозадачність і наполегливість"],
      ["для команди", "практичний досвід захисту систем"],
    ],
    sections: [
      {
        label: "Чому Neoversity",
        lines: ["Я прийшов, щоб оновлювати знання, тримати руку на пульсі технологій і рухатися разом із сильним навчальним середовищем."],
      },
      {
        label: "Ціль",
        lines: ["Хочу продовжити розвиток у сфері інформаційної безпеки та перейти на вищий рівень професійної відповідальності."],
      },
      {
        label: "Для команди",
        lines: ["Я можу показати, як виглядає захист критичних фінансових систем не в теорії, а зсередини."],
      },
    ],
  },
  {
    command: "kovalskyi",
    name: "Юрій Ковальський",
    role: "Інвестиційний банкінг · PhD",
    media: { type: "image", path: "avatars/kovalskyi.png", label: "Фото профілю" },
    summary:
      "Я поєдную досвід інвестиційного банкінгу, M&A, корпоративного управління та стратегічного розвитку.",
    facts: [
      ["напрям", "фінанси та управління"],
      ["сильна сторона", "стратегічне мислення"],
      ["для команди", "ризики, продукт, глобальний ринок"],
    ],
    sections: [
      {
        label: "Досвід",
        lines: [
          "Мій досвід — інвестиційний банкінг і приватний капітал, структуризація угод та керівні ролі в різних галузях.",
        ],
      },
      {
        label: "Ціль",
        lines: [
          "Хочу створювати AI-продукти й рішення з кібербезпеки, які можуть працювати на глобальному ринку.",
          "Мій карʼєрний вектор: CISO / CDO / керівна роль у tech-продукті.",
        ],
      },
      {
        label: "Для команди",
        lines: ["Я можу принести команді інвест-аналіз, ризик-менеджмент, продуктовий підхід і розуміння міжнародних ринків."],
      },
    ],
  },
  {
    command: "pavlyk",
    name: "Олексій Павлик",
    role: "Архітектор ІТ-безпеки · OTP Bank",
    media: { type: "image", path: "avatars/pavlyk.png", label: "Фото профілю" },
    summary:
      "Я архітектор ІТ-безпеки з понад 20 роками досвіду у проєктуванні та впровадженні архітектур кібербезпеки.",
    facts: [
      ["напрям", "архітектура безпеки"],
      ["сильна сторона", "практик і архітектор"],
      ["для команди", "NGFW, cloud security, SIEM, лідерство в ІБ"],
    ],
    sections: [
      {
        label: "Сфера",
        lines: ["Моя сфера — Palo Alto Networks NGFW, AWS/Azure, EDR/XDR, anti-DDoS, cloud migrations та управління ІБ."],
      },
      {
        label: "Чому Neoversity",
        lines: ["Я прийшов, щоб поглибити знання в Cybersecurity та AI і застосовувати їх для захисту сучасних систем."],
      },
      {
        label: "Ціль",
        lines: ["Хочу розвиватися до ролі CISO або Global Security Leader з фокусом на AI-керовані архітектури кібербезпеки."],
      },
    ],
  },
  {
    command: "yaroslavna",
    name: "Ярославна Яхонтова",
    role: "Математика · OSINT",
    media: { type: "image", path: "avatars/yaroslavna.png", label: "Фото профілю" },
    summary:
      "Я репетиторка з математики, дослідниця OSINT і людина з чітким інтересом до наступальної безпеки.",
    facts: [
      ["напрям", "математика та OSINT"],
      ["сильна сторона", "допитливість і системність"],
      ["для команди", "дослідження, пояснення, структура"],
    ],
    sections: [
      {
        label: "Досвід",
        lines: [
          "Я працюю з учнями за польською шкільною програмою та люблю пояснювати складні теми простими словами.",
        ],
      },
      {
        label: "Чому Neoversity",
        lines: ["Мене привабила сильна спільнота, реальні проєкти й можливість поєднати освіту, технології та кібербезпеку."],
      },
      {
        label: "Ціль",
        lines: ["Хочу розвиватися в наступальній безпеці, зокрема Red Team, і водночас продовжувати освітні ініціативи."],
      },
    ],
  },
  {
    command: "maranda",
    name: "Олексій Маранда",
    role: "Старший дата-інженер · EPAM",
    media: { type: "image", path: "avatars/maranda.png", label: "Фото профілю" },
    summary:
      "Я понад 30 років в IT: дата-платформи, DWH, ETL/ELT, Business Intelligence, gaming та gambling домени.",
    facts: [
      ["напрям", "data engineering"],
      ["сильна сторона", "аналітика як основа рішень"],
      ["для команди", "DWH, Data Lakes, BI, реальні бізнес-кейси"],
    ],
    sections: [
      {
        label: "Сфера",
        lines: ["Моя сфера — бази даних і сховища, ETL/ELT-пайплайни, трансформація даних і BI для рівня керівництва."],
      },
      {
        label: "Чому Neoversity",
        lines: ["Для мене це логічний наступний крок: від data-платформ до захисту та AI-систем."],
      },
      {
        label: "Для команди",
        lines: ["Я можу ділитися підходами до трансформації даних, архітектури DWH/Data Lakes і BI як інструменту рішень."],
      },
    ],
  },
  {
    command: "denis",
    name: "Denis",
    role: "Інженер-електрик",
    media: { type: "image", path: "avatars/denis.png", label: "Фото профілю" },
    summary:
      "Я інженер-електрик, який прийшов у кібербезпеку з чітким фокусом на міжнародну карʼєру.",
    facts: [
      ["напрям", "електроінженерія"],
      ["сильна сторона", "вміння йти до цілі"],
      ["для команди", "підтримка та інженерний погляд"],
    ],
    sections: [
      {
        label: "Чому Neoversity",
        lines: ["Я прийшов, щоб отримати нормальну базу: і теорію, і практичні навички з кібербезпеки та AI."],
      },
      {
        label: "Ціль",
        lines: ["Хочу працювати в Mandiant або Palantir Technologies."],
      },
      {
        label: "Для команди",
        lines: ["Я можу дати команді підтримку, прямолінійний інженерний погляд і вміння рухатися до конкретного результату."],
      },
    ],
  },
  {
    command: "yevhen",
    name: "Євген",
    role: "Веб-розробник",
    media: { type: "image", path: "avatars/yevhen.png", label: "Фото профілю" },
    summary:
      "Я поєдную фінансовий досвід, веб-розробку, інтерес до кіберзахисту й стратегічний погляд на задачі.",
    facts: [
      ["напрям", "фінанси та веб-розробка"],
      ["сильна сторона", "стратегічність і витримка"],
      ["для команди", "фокус, доведення до результату, практичний напрям"],
    ],
    sections: [
      {
        label: "Сфера",
        lines: ["Мій досвід — 20 років у фінансах, 5 років у веб-розробці та задачі, дотичні до інформаційної безпеки."],
      },
      {
        label: "Чому Neoversity",
        lines: ["Я обрав системний шлях до потрібних знань замість хаотичного самонавчання."],
      },
      {
        label: "Ціль",
        lines: [
          "Хочу закрити прогалини з кіберзахисту, вирости в практичній ефективності та працювати над змістовними проєктами.",
        ],
      },
    ],
  },
];

function getNextMemberCommand(command) {
  const index = TEAM_MEMBERS.findIndex((member) => member.command === command);
  return TEAM_MEMBERS[index + 1]?.command || "team";
}

function createMemberOutput(member) {
  return {
    command: member.command,
    status: "success",
    title: member.name,
    sections: [
      section("member", "profile", member),
      section("footer", "далі", {
        command: getNextMemberCommand(member.command),
        hint: "TAB -> автодоповнення\n↑↓ -> історія команд",
      }),
    ],
  };
}

const memberCommands = TEAM_MEMBERS.map((member) =>
  createCommand({
    id: member.command,
    description: `Сторінка учасника: ${member.name}.`,
    category: "member",
    execute() {
      return createMemberOutput(member);
    },
  }),
);

const commandModules = [
  createCommand({
    id: "team",
    description: "Показати команду та список сторінок учасників.",
    category: "team",
    execute() {
      return {
        command: "team",
        status: "success",
        title: "Команда Neoversity: кібербезпека та AI",
        sections: [
          section(
            "paragraph",
            "огляд",
            "У нас різний досвід, але спільний напрям: кібербезпека, AI, інженерна практика й робота в команді.",
          ),
          section("team", "учасники", TEAM_MEMBERS),
          section("list", "що покриваємо разом", [
            "Стратегія, ризики й продуктовий погляд",
            "Банківська кібербезпека та практика захисту",
            "Архітектура безпеки й захист хмарних систем",
            "OSINT, математика та напрям наступальної безпеки",
            "Data engineering, DWH, ETL/ELT і BI",
            "Операційна інженерія, backend, інфраструктура та web-розробка",
          ]),
          section("footer", "далі", {
            command: "oleksandr",
            hint: "TAB -> автодоповнення\n↑↓ -> історія команд",
          }),
        ],
      };
    },
  }),
  ...memberCommands,
  createCommand({
    id: "help",
    description: "Показати доступні команди.",
    category: "system",
    execute() {
      return {
        command: "help",
        status: "success",
        title: "Доступні команди",
        sections: [
          section(
            "table",
            "список",
            [
              ["team", "Огляд команди та список сторінок"],
              ["oleksandr", "Олександр Бабʼюк"],
              ["golyaka", "Олександр Голяка"],
              ["kovalskyi", "Юрій Ковальський"],
              ["pavlyk", "Олексій Павлик"],
              ["yaroslavna", "Ярославна Яхонтова"],
              ["maranda", "Олексій Маранда"],
              ["denis", "Denis"],
              ["yevhen", "Євген"],
              ["clear", "Очистити термінал"],
            ],
          ),
          section("footer", "далі", {
            command: "team",
            hint: "TAB -> автодоповнення\n↑↓ -> історія команд",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "clear",
    description: "Очистити поточний вивід.",
    category: "system",
    execute() {
      return {
        command: "clear",
        status: "empty",
        action: "clear_output",
        title: "Очищено",
        sections: [
          section("paragraph", "стан", "Вивід очищено.\nТермінал готовий до наступної команди."),
          section("facts", "сесія", [
            ["стан", "готовий"],
            ["режим", "один активний вивід"],
            ["історія", "збережена"],
            ["курсор", "активний"],
          ]),
          section("footer", "далі", {
            command: "team",
            hint: "TAB -> автодоповнення\n↑↓ -> історія команд",
          }),
        ],
      };
    },
  }),
];

registerCommands(commandModules);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[char];
  });
}

function setShellState(state) {
  shell.shellState = state;
  document.body.classList.toggle("shell-busy", state === "executing" || state === "transitioning");
  osFrame.dataset.state = state;
  osFrame.setAttribute("aria-busy", LOCKED_STATES.has(state) ? "true" : "false");
}

function setInputLocked(isLocked) {
  input.disabled = isLocked;
}

function canAcceptCommand() {
  return READY_STATES.has(shell.shellState);
}

function updateInputWidth() {
  input.style.width = `${Math.max(input.value.length, input.placeholder.length, 1)}ch`;
}

function focusInput() {
  if (canAcceptCommand()) {
    input.focus({ preventScroll: true });
  }
}

function parseInput(rawInput) {
  const tokens = rawInput.trim().split(/\s+/).filter(Boolean);
  const command = tokens.shift() || "";
  const args = [];
  const flags = {};

  tokens.forEach((token) => {
    if (token.startsWith("--")) {
      const [key, value = true] = token.slice(2).split("=");
      flags[key] = value;
      return;
    }

    args.push(token);
  });

  return {
    raw: rawInput,
    command: command.toLowerCase(),
    args,
    flags,
  };
}

function resolveCommand(commandName) {
  return {
    id: commandName,
    command: commandRegistry.get(commandName),
  };
}

function getCompletions(value) {
  const query = value.trim().toLowerCase();

  if (!query) {
    return AVAILABLE_COMMANDS;
  }

  if (COMPLETION_HINTS[query]) {
    return [COMPLETION_HINTS[query]];
  }

  return AVAILABLE_COMMANDS.filter((command) => command.startsWith(query));
}

function handleAutocomplete() {
  if (!canAcceptCommand()) {
    return;
  }

  const matches = getCompletions(input.value);

  if (matches.length === 1) {
    input.value = matches[0];
    updateInputWidth();
    return;
  }

  if (matches.length > 1) {
    replaceOutput("autocomplete", createCompletionsOutput(matches));
  }
}

function createErrorOutput(commandName) {
  return {
    command: commandName,
    status: "error",
    title: "Команду не знайдено.",
    sections: [
      section(
        "paragraph",
        "підказка",
        "Натисніть TAB, щоб доповнити команду,\nабо введіть \"help\", щоб побачити список команд.",
      ),
    ],
  };
}

function createCompletionsOutput(matches) {
  return {
    command: "autocomplete",
    status: "success",
    title: "Можливі варіанти:",
    sections: [
      section("list", "збіги", matches),
    ],
  };
}

function createRenderErrorOutput() {
  return {
    command: "render",
    status: "error",
    title: "Помилка відображення",
    sections: [
      section("paragraph", "відновлення", "Вивід відновлено.\nТермінал готовий."),
    ],
  };
}

function normalizeCommandOutput(commandName, commandOutput) {
  if (!commandOutput || !Array.isArray(commandOutput.sections)) {
    return {
      command: commandName,
      status: "error",
      title: "Помилка команди",
      sections: [
        section("paragraph", "вивід", `Команда повернула некоректний вивід: ${commandName}`),
      ],
    };
  }

  return {
    command: commandName,
    status: commandOutput.status || "success",
    title: commandOutput.title || commandName,
    sections: commandOutput.sections,
  };
}

function executeCommand(parsedInput) {
  const resolved = resolveCommand(parsedInput.command);

  if (!resolved.command) {
    return {
      id: parsedInput.command,
      output: createErrorOutput(parsedInput.command),
    };
  }

  const context = createContext();
  let commandOutput;

  try {
    commandOutput = resolved.command.execute(context, parsedInput.args, parsedInput.flags);
  } catch (error) {
    commandOutput = {
      command: parsedInput.command,
      status: "error",
      title: "Помилка команди",
      sections: [
        section("paragraph", "виконання", `Команда не виконалась: ${parsedInput.command}\nТермінал відновлено.`),
      ],
    };
  }

  return {
    id: resolved.id,
    output: normalizeCommandOutput(parsedInput.command, commandOutput),
  };
}

function renderSection(sectionData) {
  const label = `<div class="section-label">${escapeHtml(sectionData.label || "вивід")}</div>`;

  if (sectionData.type === "team" && Array.isArray(sectionData.content)) {
    return `
      <section class="output-section">
        ${label}
        <div class="team-grid">${sectionData.content
          .map(
            (member) => `
              <div class="team-card">
                ${
                  member.media?.type === "image"
                    ? `<img src="${escapeHtml(member.media.path)}" alt="Фото: ${escapeHtml(member.name)}" loading="lazy" onerror="this.hidden=true" />`
                    : `<span class="team-avatar-fallback">${escapeHtml(member.name.slice(0, 2))}</span>`
                }
                <div>
                  <strong>${escapeHtml(member.command)}</strong>
                  <span>${escapeHtml(member.name)}</span>
                  <p>${escapeHtml(member.role)}</p>
                </div>
              </div>
            `,
          )
          .join("")}</div>
      </section>
    `;
  }

  if (sectionData.type === "member" && sectionData.content) {
    const member = sectionData.content;
    const sections = Array.isArray(member.sections) ? member.sections : [];
    const facts = Array.isArray(member.facts) ? member.facts : [];
    const media = member.media;
    const mediaMarkup = media
      ? media.type === "image"
        ? `
          <div class="member-media">
            <img src="${escapeHtml(media.path)}" alt="Матеріал профілю: ${escapeHtml(member.name)}" loading="lazy" onerror="this.hidden=true" />
          </div>
        `
        : `
          <div class="member-media member-document">
            <span>${escapeHtml(media.label || "Документ")}</span>
            <strong>${escapeHtml(media.path)}</strong>
            <a href="${escapeHtml(media.path)}" target="_blank" rel="noopener">відкрити файл</a>
          </div>
        `
      : `
        <div class="member-media member-initials" aria-label="${escapeHtml(member.name)} initials">
          <span>${escapeHtml(member.name.slice(0, 2))}</span>
        </div>
      `;

    return `
      <section class="output-section member-section">
        ${mediaMarkup}
        <div class="member-copy">
          <strong>${escapeHtml(member.name)}</strong>
          <span>${escapeHtml(member.role)}</span>
          <p>${escapeHtml(member.summary)}</p>
          <div class="member-facts">${facts
            .map(
              ([key, value]) =>
                `<div><span>${escapeHtml(key)}</span><strong>${escapeHtml(value)}</strong></div>`,
            )
            .join("")}</div>
          ${sections
            .map(
              (item) => `
                <div class="member-subsection">
                  <div class="section-label">${escapeHtml(item.label)}</div>
                  ${(item.lines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
                </div>
              `,
            )
            .join("")}
        </div>
      </section>
    `;
  }

  if (sectionData.type === "profile" && sectionData.content) {
    const content = sectionData.content;
    const paragraphs = Array.isArray(content.paragraphs) ? content.paragraphs : [];

    return `
      <section class="output-section profile-section">
        <div class="profile-photo" aria-label="Profile photo">
          <img src="${escapeHtml(content.image)}" alt="Профільне зображення" onerror="this.hidden=true" />
          <span>${escapeHtml(content.initials || "OB")}</span>
        </div>
        <div class="profile-copy">
          <strong>${escapeHtml(content.name || "Профіль")}</strong>
          <span>${escapeHtml(content.role)}</span>
          ${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
        </div>
      </section>
    `;
  }

  if (sectionData.type === "timeline" && Array.isArray(sectionData.content)) {
    return `
      <section class="output-section">
        ${label}
        <div class="timeline-list">${sectionData.content
          .map(
            (item) => `
              <div class="timeline-item">
                <div class="timeline-period">${escapeHtml(item.period)}</div>
                <div>
                  <strong>${escapeHtml(item.role)}</strong>
                  <span>${escapeHtml(item.organization)}</span>
                  <p>${escapeHtml(item.summary)}</p>
                </div>
              </div>
            `,
          )
          .join("")}</div>
      </section>
    `;
  }

  if (sectionData.type === "list" && Array.isArray(sectionData.content)) {
    return `
      <section class="output-section">
        ${label}
        <ul class="section-list">${sectionData.content
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("")}</ul>
      </section>
    `;
  }

  if (sectionData.type === "facts" && Array.isArray(sectionData.content)) {
    return `
      <section class="output-section">
        ${label}
        <div class="output-grid">${sectionData.content
          .map(
            ([key, value]) =>
              `<div class="output-chip"><span>${escapeHtml(key)}</span><strong>${escapeHtml(value)}</strong></div>`,
          )
          .join("")}</div>
      </section>
    `;
  }

  if (sectionData.type === "table" && Array.isArray(sectionData.content)) {
    return `
      <section class="output-section">
        ${label}
        <div class="section-table">${sectionData.content
          .map(
            ([key, value]) =>
              `<div><strong>${escapeHtml(key)}</strong><span>${escapeHtml(value)}</span></div>`,
          )
          .join("")}</div>
      </section>
    `;
  }

  if (sectionData.type === "note") {
    return `
      <section class="output-section">
        ${label}
        <div class="section-note">${escapeHtml(sectionData.content)}</div>
      </section>
    `;
  }

  if (sectionData.type === "footer") {
    const content = sectionData.content || {};
    const body = content.text
      || `Далі\n\n> ${content.command}\n\n${content.hint || "TAB -> автодоповнення\n↑↓ -> історія команд"}`;

    return `
      <section class="output-section footer-section">
        <div>${escapeHtml(body)}</div>
      </section>
    `;
  }

  const content = Array.isArray(sectionData.content)
    ? sectionData.content.join("\n")
    : sectionData.content;

  return `
    <section class="output-section">
      ${label}
      <div class="output-body">${escapeHtml(content)}</div>
    </section>
  `;
}

function buildOutput(command, commandOutput) {
  const normalizedOutput = normalizeCommandOutput(command, commandOutput);
  const isError = normalizedOutput.status === "error";
  const sections = normalizedOutput.sections.map(renderSection).join("");

  return `
    <article class="entry command-${escapeHtml(command)} is-entering">
      <div class="prompt-line"><strong>team</strong> / ${escapeHtml(command)}</div>
      <div class="output-block${isError ? " is-error" : ""}">
        <h2>${escapeHtml(normalizedOutput.title)}</h2>
        ${sections}
      </div>
    </article>
  `;
}

function replaceOutput(command, commandOutput) {
  const current = output.querySelector(".entry");

  setShellState("transitioning");
  setInputLocked(true);

  if (current) {
    current.classList.add("is-exiting");
  }

  window.setTimeout(() => {
    try {
      output.innerHTML = buildOutput(command, commandOutput);
    } catch (error) {
      commandOutput = createRenderErrorOutput();
      output.innerHTML = `
        <article class="entry">
          <div class="prompt-line"><strong>team</strong> / render</div>
          <div class="output-block is-error">
            <h2>Помилка відображення</h2>
            <section class="output-section">
              <div class="section-label">відновлення</div>
              <div class="output-body">Вивід відновлено.\nТермінал готовий.</div>
            </section>
          </div>
        </article>
      `;
    }

    const next = output.querySelector(".entry");
    output.scrollTo({ top: 0, behavior: "smooth" });

    window.requestAnimationFrame(() => {
      if (next) {
        next.classList.remove("is-entering");
      }
    });

    window.setTimeout(() => {
      setInputLocked(false);
      setShellState(commandOutput.status === "error" ? "error" : "ready");
      focusInput();
    }, ENTER_TRANSITION_MS);
  }, current ? EXIT_TRANSITION_MS : 0);
}

function routeCommand(rawCommand, shouldStore = true) {
  if (!canAcceptCommand()) {
    return false;
  }

  const parsedInput = parseInput(rawCommand);

  if (!parsedInput.command) {
    return false;
  }

  setShellState("executing");

  if (shouldStore) {
    shell.commandHistory.push(rawCommand.trim());
    shell.historyIndex = shell.commandHistory.length;
  }

  const result = executeCommand(parsedInput);
  shell.previousCommand = shell.activeCommand;
  shell.activeCommand = result.id;
  replaceOutput(parsedInput.command, result.output);
  return true;
}

function setBootStep(step) {
  shell.bootState = step.state;
  bootScreen.dataset.state = step.state;
  bootState.textContent = step.edition || step.state;
  bootPercent.textContent = `${step.percent}%`;
  bootStatus.textContent = step.message;
  bootProgressBar.style.width = `${step.percent}%`;

  const item = document.createElement("li");
  item.innerHTML = `<span>ok</span><strong>${escapeHtml(step.message)}</strong>`;
  bootLog.append(item);
}

function completeBoot() {
  shell.bootState = "handoff";
  bootScreen.dataset.state = "handoff";
  bootScreen.classList.add("is-handoff");
  bootScreen.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-booting");
  document.body.classList.add("is-ready");
  osFrame.removeAttribute("aria-hidden");

  window.setTimeout(() => {
    setShellState("ready");
    shell.activeCommand = "welcome";
    replaceOutput("welcome", WELCOME_OUTPUT);
  }, 260);
}

function startBootSequence() {
  setInputLocked(true);
  setBootStep({
    state: "очікування",
    percent: 0,
    message: "запускаємо середовище",
  });

  let elapsed = 180;
  bootSteps.forEach((step, index) => {
    elapsed += step.delay;
    window.setTimeout(() => {
      setBootStep(step);

      if (index === bootSteps.length - 1) {
        window.setTimeout(() => {
          setInputLocked(false);
          completeBoot();
        }, 420);
      }
    }, elapsed);
  });
}

function updateClock() {
  clock.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const didAcceptCommand = routeCommand(input.value);

  if (didAcceptCommand) {
    input.value = "";
    updateInputWidth();
  }
});

input.addEventListener("input", updateInputWidth);

terminalPane.addEventListener("click", () => {
  focusInput();
});

document.addEventListener("keydown", (event) => {
  if (event.altKey && event.key.toLowerCase() === "k") {
    event.preventDefault();
    focusInput();
  }

  if (event.ctrlKey && event.key.toLowerCase() === "l") {
    event.preventDefault();
    routeCommand("clear");
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    input.value = "";
    updateInputWidth();
    focusInput();
    return;
  }

  if (document.activeElement !== input) {
    return;
  }

  if (event.key === "Tab") {
    event.preventDefault();
    handleAutocomplete();
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    shell.historyIndex = Math.max(0, shell.historyIndex - 1);
    input.value = shell.commandHistory[shell.historyIndex] || "";
    updateInputWidth();
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    shell.historyIndex = Math.min(shell.commandHistory.length, shell.historyIndex + 1);
    input.value = shell.commandHistory[shell.historyIndex] || "";
    updateInputWidth();
  }
});

updateClock();
updateInputWidth();
setInterval(updateClock, 15000);
startBootSequence();
