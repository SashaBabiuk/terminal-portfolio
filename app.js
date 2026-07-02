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
  "whoami",
  "experience",
  "neoversity",
  "mission",
  "superpower",
  "support",
  "future",
  "clear",
];
const COMPLETION_HINTS = {
  neu: "neoversity",
  sup: "support",
};
const WELCOME_OUTPUT = {
  command: "welcome",
  status: "success",
  title: "Welcome.",
  sections: [
    section(
      "paragraph",
      "session",
      "This terminal provides an interactive overview of my professional profile.\n\nInstead of navigating through a traditional portfolio, you can explore different aspects of my journey using terminal commands.\n\nType \"help\" to get started.",
    ),
    section("footer", "next", {
      command: "whoami",
      hint: "TAB -> autocomplete\nUp/Down -> command history",
    }),
  ],
};

const bootSteps = [
  { state: "initializing", percent: 12, message: "initializing portfolio.kernel", delay: 220 },
  { state: "initializing", percent: 18, message: "mounting local session", delay: 210 },
  { state: "loading_modules", percent: 34, message: "loading terminal interface", delay: 260 },
  { state: "loading_modules", percent: 48, message: "loading command registry", delay: 240 },
  { state: "loading_modules", percent: 58, message: "loading ai workbench", delay: 220 },
  { state: "authenticating", percent: 72, message: "validating operator context", delay: 260 },
  { state: "authenticating", percent: 82, message: "applying least-privilege session policy", delay: 240 },
  { state: "finalizing", percent: 92, message: "syncing shell state", delay: 220 },
  {
    state: "ready",
    percent: 100,
    message: "Welcome to Oleksandr Babiuk Portfolio",
    edition: "Neoversity Edition",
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

const commandModules = [
  createCommand({
    id: "whoami",
    description: "Show identity, role, and engineering mindset.",
    category: "identity",
    execute() {
      return {
        command: "whoami",
        status: "success",
        title: "Oleksandr Babiuk",
        sections: [
          section("profile", "profile", {
            image: "ava.jpg",
            initials: "OB",
            name: "Oleksandr Babiuk",
            role: "Cybersecurity & AI | Software Engineer",
            paragraphs: [
              "Engineer, researcher, and backend developer with a strong interest in building reliable systems and understanding how they work under the hood.",
              "I enjoy solving complex technical problems, exploring modern technologies, and connecting software engineering with cybersecurity and AI.",
              "My curiosity usually pushes me beyond writing code - I want to understand the complete lifecycle of a system, from architecture and infrastructure to deployment and security.",
            ],
          }),
          section(
            "footer",
            "next",
            {
              command: "experience",
              hint: "TAB -> autocomplete\nUp/Down -> command history",
            },
          ),
        ],
      };
    },
  }),
  createCommand({
    id: "experience",
    description: "Show a timeline-based engineering summary.",
    category: "career",
    execute() {
      return {
        command: "experience",
        status: "success",
        title: "Professional Experience",
        sections: [
          section("timeline", "timeline", [
            {
              period: "2025",
              role: "Backend Developer",
              organization: "WinWinTravel",
              summary: "Developing backend services and working on scalable application logic.",
            },
            {
              period: "2025",
              role: "System Administrator",
              organization: "Fin Plus Plus",
              summary:
                "Maintaining infrastructure, solving production issues, improving system stability, and supporting business operations.",
            },
            {
              period: "2024-2025",
              role: "Java Backend Developer",
              organization: "OCEIS",
              summary:
                "Worked with Java and modern backend technologies while gaining practical experience in software engineering and distributed systems.",
            },
          ]),
          section(
            "note",
            "direction",
            "Throughout my journey, I've become increasingly interested in the intersection of backend engineering, infrastructure, cybersecurity, and AI.",
          ),
          section("footer", "next", {
            command: "neoversity",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "neoversity",
    description: "Explain motivation for joining Neoversity.",
    category: "product",
    execute() {
      return {
        command: "neoversity",
        status: "success",
        title: "Why Neoversity?",
        sections: [
          section(
            "paragraph",
            "motivation",
            "I joined Neoversity because I wanted something beyond traditional education.\n\nMy goal wasn't just to watch lectures - it was to work alongside motivated people, exchange ideas, build practical engineering skills, and explore technologies that are shaping the future.\n\nFor me, Neoversity is an opportunity to grow through collaboration, real projects, and continuous learning.",
          ),
          section("footer", "next", {
            command: "mission",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "mission",
    description: "Show long-term engineering goals.",
    category: "identity",
    execute() {
      return {
        command: "mission",
        status: "success",
        title: "Current Mission",
        sections: [
          section(
            "paragraph",
            "focus",
            "Strengthen my engineering mindset and develop a deeper understanding of modern software systems.",
          ),
          section("list", "current goals", [
            "Build secure and scalable software.",
            "Expand my knowledge in cybersecurity.",
            "Master the complete engineering lifecycle: Architecture -> Development -> Deployment -> Security.",
            "Create my own AI assistant powered by RAG and modern LLMs that understands my knowledge and communicates in my personal style.",
          ]),
          section(
            "note",
            "long term",
            "Long-term, I want to become an engineer capable of designing and delivering complete production-ready systems.",
          ),
          section("footer", "next", {
            command: "superpower",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "superpower",
    description: "List personal strengths as engineering traits.",
    category: "identity",
    execute() {
      return {
        command: "superpower",
        status: "success",
        title: "Superpower",
        sections: [
          section("paragraph", "core", "Curiosity."),
          section("paragraph", "description", [
            "If something catches my attention, I don't stop at learning how to use it - I want to understand how it works internally.",
            "I enjoy discussing ideas, helping people solve technical problems, and exploring completely different areas of technology.",
            "I'm energetic, approachable, and always open for a conversation.",
            "Many of my best ideas begin as crazy experiments that eventually turn into practical solutions.",
          ]),
          section("footer", "next", {
            command: "support",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "support",
    description: "Show abstract engineering capabilities.",
    category: "network",
    execute() {
      return {
        command: "support",
        status: "success",
        title: "How I Can Help",
        sections: [
          section("list", "Software Engineering", [
            "Backend development",
            "Engineering best practices",
            "System architecture discussions",
          ]),
          section("list", "DevOps & Infrastructure", [
            "Deployment workflows",
            "Infrastructure thinking",
            "Production mindset",
          ]),
          section("list", "Cybersecurity", [
            "Security-first thinking",
            "System hardening concepts",
            "Understanding attack surfaces",
          ]),
          section("list", "Artificial Intelligence", [
            "AI integration ideas",
            "RAG system discussions",
            "LLM application concepts",
          ]),
          section("list", "Collaboration", [
            "Technical discussions",
            "Code reviews",
            "Brainstorming ideas",
            "Sharing engineering experience",
          ]),
          section(
            "note",
            "open channel",
            "If you're working on an interesting idea, I'm always happy to discuss it.",
          ),
          section("footer", "next", {
            command: "future",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "future",
    description: "Show career growth vision.",
    category: "strategy",
    execute() {
      return {
        command: "future",
        status: "success",
        title: "Future Vision",
        sections: [
          section(
            "paragraph",
            "vision",
            "I see myself as a software engineer who combines technical leadership with a deep understanding of complex systems.\n\nI want to design scalable products, lead engineering teams, and build software where reliability, security, and intelligent automation work together.\n\nMy goal is not simply to write code, but to create systems that solve real-world problems and continue improving over time.",
          ),
          section(
            "footer",
            "end",
            {
              command: null,
              text:
                "You've reached the end of my portfolio.\n\nFeel free to explore any section again.\n\nType any command to continue\nor type \"help\" to see all available commands.\n\nThank you for visiting.",
            },
          ),
        ],
      };
    },
  }),
  createCommand({
    id: "help",
    description: "List available commands from the registry.",
    category: "system",
    execute() {
      return {
        command: "help",
        status: "success",
        title: "Available Commands",
        sections: [
          section(
            "table",
            "available",
            [
              ["whoami", "Display profile information"],
              ["experience", "Professional background"],
              ["neoversity", "Why I joined Neoversity"],
              ["mission", "Current goals"],
              ["superpower", "Personal strengths"],
              ["support", "How I can help others"],
              ["future", "Career vision"],
              ["clear", "Clear terminal"],
            ],
          ),
          section("footer", "next", {
            command: "whoami",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
          }),
        ],
      };
    },
  }),
  createCommand({
    id: "clear",
    description: "Reset terminal state.",
    category: "system",
    execute() {
      return {
        command: "clear",
        status: "empty",
        action: "clear_output",
        title: "clear",
        sections: [
          section("paragraph", "state", "output cleared\nshell ready"),
          section("facts", "runtime", [
            ["state", "ready"],
            ["mode", "single output"],
            ["history", "recall retained"],
            ["cursor", "active"],
          ]),
          section("footer", "next", {
            command: "whoami",
            hint: "TAB -> autocomplete\nUp/Down -> command history",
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
    title: "Command not found.",
    sections: [
      section(
        "paragraph",
        "input",
        "Press TAB to autocomplete commands\nor type \"help\" to view available commands.",
      ),
    ],
  };
}

function createCompletionsOutput(matches) {
  return {
    command: "autocomplete",
    status: "success",
    title: "Possible completions:",
    sections: [
      section("list", "matches", matches),
    ],
  };
}

function createRenderErrorOutput() {
  return {
    command: "render",
    status: "error",
    title: "render error",
    sections: [
      section("paragraph", "fallback", "output renderer recovered\nshell ready"),
    ],
  };
}

function normalizeCommandOutput(commandName, commandOutput) {
  if (!commandOutput || !Array.isArray(commandOutput.sections)) {
    return {
      command: commandName,
      status: "error",
      title: "command error",
      sections: [
        section("paragraph", "invalid output", `command returned invalid output: ${commandName}`),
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
      title: "command error",
      sections: [
        section("paragraph", "execution failed", `command failed: ${parsedInput.command}\nshell recovered`),
      ],
    };
  }

  return {
    id: resolved.id,
    output: normalizeCommandOutput(parsedInput.command, commandOutput),
  };
}

function renderSection(sectionData) {
  const label = `<div class="section-label">${escapeHtml(sectionData.label || "output")}</div>`;

  if (sectionData.type === "profile" && sectionData.content) {
    const content = sectionData.content;
    const paragraphs = Array.isArray(content.paragraphs) ? content.paragraphs : [];

    return `
      <section class="output-section profile-section">
        <div class="profile-photo" aria-label="Profile photo">
          <img src="${escapeHtml(content.image)}" alt="Oleksandr Babiuk profile photo" onerror="this.hidden=true" />
          <span>${escapeHtml(content.initials || "OB")}</span>
        </div>
        <div class="profile-copy">
          <strong>${escapeHtml(content.name || "Oleksandr Babiuk")}</strong>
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
      || `Next\n\n> ${content.command}\n\n${content.hint || "TAB -> autocomplete\nUp/Down -> command history"}`;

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
      <div class="prompt-line"><strong>portfolio</strong> / ${escapeHtml(command)}</div>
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
          <div class="prompt-line"><strong>portfolio</strong> / render</div>
          <div class="output-block is-error">
            <h2>render error</h2>
            <section class="output-section">
              <div class="section-label">fallback</div>
              <div class="output-body">output renderer recovered\nshell ready</div>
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
    state: "idle",
    percent: 0,
    message: "powering secure runtime",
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
